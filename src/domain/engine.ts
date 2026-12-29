import { commandSchema } from './commands.ts';
import type { Command } from './commands.ts';
import type {
  Change,
  Episode,
  Incident,
  Observation,
  Run,
  ScenarioEvent,
  WorkOrder,
} from './events.ts';
import { project } from './events.ts';
import { fixtureSchema } from './fixture.ts';
import type { Fixture, ScenarioId } from './fixture.ts';
import { decideCommercial } from './commercial.ts';
import { lifecycleVersion } from './lifecycle-contract.ts';
import type { ServiceUpdate } from './lifecycle-contract.ts';
import manifest from '../data/scenario-manifest.v1.json' with { type: 'json' };

const minute = 60_000;
const blocked = (reason: string): Change[] => [{ type: 'blocked', reason }];
const millis = Date.parse;
const fresh = (observation: Observation | undefined, at: string) =>
  observation &&
  observation.observedAt <= at &&
  millis(at) - millis(observation.observedAt) <=
    manifest.policy.freshnessMinutes * minute;

export function startRun(
  fixture: Fixture,
  scenarioId: ScenarioId,
  runId: string,
  variant?: typeof lifecycleVersion,
): Run {
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(runId))
    throw new Error('Invalid simulation run ID');
  const parsed = fixtureSchema.parse(fixture);
  return {
    id: runId,
    fixture: parsed,
    scenarioId,
    ...(variant ? { variant } : {}),
    at: parsed.origin,
    events: [],
  };
}

function confirm(
  run: Run,
  incident: Incident,
  at: string,
  episodes: Map<string, Episode>,
): Change[] {
  const changes: Change[] = [
    {
      type: 'incident',
      incident: { ...incident, status: 'confirmed', confirmedAt: at },
    },
  ];
  for (const service of run.fixture.services) {
    if (
      service.nodeId !== incident.node ||
      service.activeFrom > at ||
      service.mappingValidFrom > at
    )
      continue;
    const local = run.variant
      ? [...episodes.values()].findLast(
          (row) =>
            row.serviceId === service.serviceId &&
            !row.incidentId &&
            !row.closedAt,
        )
      : episodes.get(`EP-${service.serviceId}`);
    const episode =
      local && !local.incidentId && !local.closedAt
        ? local
        : {
            id: `EP-${service.serviceId}-${incident.id}`,
            serviceId: service.serviceId,
            openedAt: at,
            recovery: 'pending' as const,
            contradiction: false,
          };
    changes.push({
      type: 'episode',
      episode: { ...episode, incidentId: incident.id },
    });
  }
  return changes;
}

function decide(run: Run, cmd: Command): Change[] {
  const state = project(run.events);
  const line =
    'serviceId' in cmd
      ? run.fixture.services.find(
          (service) => service.serviceId === cmd.serviceId,
        )
      : undefined;
  const incident =
    'incidentId' in cmd ? state.incidents.get(cmd.incidentId) : undefined;
  const episode =
    'episodeId' in cmd ? state.episodes.get(cmd.episodeId) : undefined;
  const order = 'orderId' in cmd ? state.orders.get(cmd.orderId) : undefined;
  const { at } = cmd;

  switch (cmd.type) {
    case 'advance':
      return [{ type: 'clock' }];
    case 'billing-reminder':
    case 'billing-action':
    case 'present-offer':
    case 'offer-action':
    case 'marketing-opt-out':
      return decideCommercial(
        run,
        cmd,
        notificationEligibility(run, state, cmd.serviceId, at) === 'eligible',
      );
    case 'chat-intent':
      return run.variant && line && cmd.verified
        ? [
            {
              type: 'chat-intent',
              serviceId: line.serviceId,
              intent: cmd.intent,
              phase: cmd.phase,
            },
          ]
        : blocked('identity-unverified');
    case 'diagnose-local': {
      const local = [...state.episodes.values()].findLast(
        (item) =>
          item.serviceId === cmd.serviceId &&
          !item.closedAt &&
          !item.incidentId,
      );
      if (!run.variant || !local || local.origin === cmd.origin)
        return blocked('new-local-diagnosis-required');
      return [{ type: 'episode', episode: { ...local, origin: cmd.origin } }];
    }
    case 'request-order': {
      if (
        !run.variant ||
        !episode ||
        episode.closedAt ||
        episode.recovery === 'verified'
      )
        return blocked('unresolved-episode-required');
      if (
        [...state.orders.values()].some(
          (item) => item.episodeId === episode.id && item.status !== 'checked',
        )
      )
        return blocked('duplicate-work-order');
      return changeOrder({
        id: `WO-${state.orders.size + 1}`,
        episodeId: episode.id,
        reason: episode.recovery === 'residual' ? 'residual' : 'diagnostic',
        status: 'requested',
        windows: [],
      });
    }
    case 'confirm-area': {
      const origin = cmd.origin;
      if (origin && !run.variant) return blocked('variant-required');
      const id = origin
        ? (
            {
              core: 'INC-N01',
              aggregation: 'INC-N02',
              optical: 'INC-N03',
              performance: 'INC-N04',
              maintenance: 'INC-N05',
            } as const
          )[origin]
        : 'INC-42';
      if (
        run.scenarioId === 'S2' ||
        [...state.incidents.values()].some(
          (item) =>
            item.id === id ||
            (item.node === cmd.node && item.status === 'confirmed'),
        )
      )
        return blocked('confirmed-scope-exists-or-review-required');
      return confirm(
        run,
        {
          id,
          node: cmd.node,
          scopeVersion: 1,
          status: 'confirmed',
          ...(origin ? { origin } : {}),
        },
        at,
        state.episodes,
      );
    }
    case 'observe': {
      const previous = state.observations.get(cmd.serviceId ?? cmd.node);
      if (
        cmd.observedAt > at ||
        (previous && previous.observedAt >= cmd.observedAt) ||
        (cmd.serviceId && line?.nodeId !== cmd.node)
      )
        return blocked('invalid-evidence-time-or-scope');
      return [
        {
          type: 'observation',
          observation: {
            node: cmd.node,
            serviceId: cmd.serviceId,
            health: cmd.health,
            observedAt: cmd.observedAt,
          },
        },
      ];
    }
    case 'report': {
      if (!line || !cmd.verified) return blocked('identity-unverified');
      const from = millis(at) - manifest.policy.correlationMinutes * minute;
      const services = new Set(
        run.events.flatMap((event) =>
          event.type === 'report' &&
          event.node === line.nodeId &&
          millis(event.at) >= from
            ? [event.serviceId]
            : [],
        ),
      );
      if (services.has(line.serviceId)) return blocked('duplicate-report');
      const changes: Change[] = [
        { type: 'report', serviceId: line.serviceId, node: line.nodeId },
      ];
      const current = [...state.episodes.values()].find(
        (item) => item.serviceId === line.serviceId && !item.closedAt,
      );
      const localCount = run.variant
        ? [...state.episodes.keys()].filter((id) =>
            id.startsWith(`EP-${line.serviceId}-L`),
          ).length
        : 0;
      const caseId =
        current?.id ??
        (run.variant
          ? `EP-${line.serviceId}-L${localCount + 1}`
          : `EP-${line.serviceId}`);
      if (!current)
        changes.push({
          type: 'episode',
          episode: {
            id: caseId,
            serviceId: line.serviceId,
            openedAt: at,
            reportAt: at,
            ...(run.variant ? { origin: cmd.origin ?? 'unclassified' } : {}),
            recovery: 'pending',
            contradiction: false,
          },
        });
      else if (run.variant && !current.reportAt)
        changes.push({
          type: 'episode',
          episode: { ...current, reportAt: at },
        });
      if (cmd.requestHandoff && !state.handoffs.has(caseId))
        changes.push({
          type: 'handoff',
          handoff: {
            episodeId: caseId,
            serviceId: line.serviceId,
            reason: 'requested',
            at,
          },
        });
      services.add(line.serviceId);
      const observation = state.observations.get(line.nodeId);
      const existing = [...state.incidents.values()].some(
        (item) => item.node === line.nodeId,
      );
      if (
        !existing &&
        observation?.health === 'DEGRADED' &&
        fresh(observation, at) &&
        services.size >= manifest.policy.correlationServices
      ) {
        changes.push({
          type: 'incident',
          incident: {
            id: `INC-CAND-${line.nodeId.slice(-1)}`,
            node: line.nodeId,
            scopeVersion: 1,
            status: 'candidate',
            evidenceServices: [...services],
          },
        });
      }
      return changes;
    }
    case 'review': {
      if (
        incident?.status !== 'candidate' ||
        (cmd.decision === 'approve') !== (cmd.reason === 'verified-scope')
      )
        return blocked('invalid-review');
      const reviewed = { ...incident, reviewReason: cmd.reason };
      return cmd.decision === 'approve'
        ? confirm(run, reviewed, at, state.episodes)
        : [{ type: 'incident', incident: { ...reviewed, status: 'rejected' } }];
    }
    case 'notify': {
      if (!episode || episode.serviceId !== cmd.intendedService)
        return blocked('wrong-account');
      if (
        !episode.incidentId ||
        state.incidents.get(episode.incidentId)?.status !== 'confirmed'
      )
        return blocked('confirmed-incident-required');
      if (state.notifications.has(episode.id))
        return blocked('duplicate-notification');
      const eligibility = notificationEligibility(
        run,
        state,
        episode.serviceId,
        at,
      );
      return [
        {
          type: 'notification',
          notification: {
            episodeId: episode.id,
            serviceId: episode.serviceId,
            state: eligibility === 'eligible' ? 'delivered' : 'suppressed',
            ...(cmd.usefulStatus ? { usefulStatus: true as const } : {}),
            eligibility,
            at,
          },
        },
      ];
    }
    case 'restore-area':
      return incident?.status === 'confirmed'
        ? [
            {
              type: 'incident',
              incident: { ...incident, status: 'restored', restoredAt: at },
            },
          ]
        : blocked('confirmed-incident-required');
    case 'verify-recovery': {
      if (!episode) return blocked('restoration-required');
      const restoredAt = episode.incidentId
        ? state.incidents.get(episode.incidentId)?.restoredAt
        : undefined;
      const inspection = [...state.orders.values()].findLast(
        (item) => item.episodeId === episode.id && item.status === 'checked',
      );
      const inspectedHealthy = Boolean(
        run.variant &&
        inspection?.outcome === 'HEALTHY' &&
        inspection.checkedAt,
      );
      const baseline =
        restoredAt ??
        (!episode.incidentId && inspectedHealthy
          ? episode.openedAt
          : undefined);
      if (!baseline) return blocked('restoration-required');
      const evidence = state.observations.get(episode.serviceId);
      const qualifies =
        evidence &&
        evidence.observedAt > baseline &&
        fresh(evidence, at) &&
        (episode.incidentId ||
          (inspection?.checkedAt &&
            evidence.observedAt >= inspection.checkedAt));
      const contradiction =
        episode.contradiction &&
        !(
          inspectedHealthy &&
          episode.contradictionAt &&
          inspection?.checkedAt &&
          inspection.checkedAt > episode.contradictionAt &&
          qualifies &&
          evidence.health === 'HEALTHY' &&
          evidence.observedAt >= inspection.checkedAt
        );
      const recovery =
        contradiction || (qualifies && evidence.health === 'DEGRADED')
          ? 'residual'
          : qualifies && evidence.health === 'HEALTHY'
            ? 'verified'
            : 'unknown';
      return [
        {
          type: 'episode',
          episode: {
            ...episode,
            recovery,
            contradiction,
            evidenceAt: evidence?.observedAt,
            verifiedAt: recovery === 'verified' ? at : undefined,
            closedAt: recovery === 'verified' ? episode.closedAt : undefined,
          },
        },
      ];
    }
    case 'respond': {
      if (!episode || !cmd.verified || episode.serviceId !== cmd.serviceId)
        return blocked('wrong-or-unverified-account');
      if (cmd.response === 'recovered') {
        if (episode.customerConfirmedAt) return blocked('already-confirmed');
        return [
          { type: 'episode', episode: { ...episode, customerConfirmedAt: at } },
        ];
      }
      const activeOrder = [...state.orders.values()].find(
        (item) => item.episodeId === episode.id && item.status !== 'checked',
      );
      if (episode.contradiction && activeOrder)
        return blocked('duplicate-residual-report');
      const changes: Change[] = [
        {
          type: 'episode',
          episode: {
            ...episode,
            contradiction: true,
            ...(run.variant ? { contradictionAt: at } : {}),
            recovery: 'residual',
            closedAt: undefined,
            verifiedAt: undefined,
            customerConfirmedAt: undefined,
          },
        },
      ];
      if (!state.handoffs.has(episode.id))
        changes.push({
          type: 'handoff',
          handoff: {
            episodeId: episode.id,
            serviceId: episode.serviceId,
            reason: 'residual',
            at,
          },
        });
      if (!activeOrder) {
        changes.push({
          type: 'work-order',
          order: {
            id: `WO-${state.orders.size + 1}`,
            episodeId: episode.id,
            reason: 'residual',
            status: 'requested',
            windows: [],
          },
        });
      }
      return changes;
    }
    case 'request-residual-handoff':
      if (!episode || episode.closedAt || episode.recovery !== 'residual')
        return blocked('residual-required');
      if (state.handoffs.has(episode.id)) return blocked('duplicate-handoff');
      return [
        {
          type: 'handoff',
          handoff: {
            episodeId: episode.id,
            serviceId: episode.serviceId,
            at,
            reason: 'residual',
          },
        },
      ];
    case 'handle-handoff': {
      const handoff = state.handoffs.get(cmd.episodeId);
      if (!handoff || !episode || episode.closedAt)
        return blocked('handoff-unavailable');
      const change = (fields: Partial<typeof handoff>): Change[] => [
        {
          type: 'handoff',
          handoff: { ...handoff, ...fields },
          action: cmd.action,
        },
      ];
      if (cmd.action === 'claim')
        return handoff.claimedAt
          ? blocked('handoff-already-claimed')
          : change({ claimedAt: at });
      if (!handoff.claimedAt) return blocked('handoff-claim-required');
      if (cmd.action === 'continue-check')
        return handoff.examiningAt
          ? blocked('handoff-already-examining')
          : change({ examiningAt: at });
      if (handoff.updateAt) return blocked('duplicate-support-update');
      const eligibility = notificationEligibility(
        run,
        state,
        episode.serviceId,
        at,
      );
      return eligibility === 'eligible'
        ? change({ updateAt: at })
        : [
            {
              type: 'support-update-suppressed',
              episodeId: episode.id,
              reason: eligibility,
            },
          ];
    }
    case 'customer-close':
      return run.variant &&
        cmd.verified &&
        episode?.serviceId === cmd.serviceId &&
        episode.customerConfirmedAt
        ? decide(run, {
            type: 'close',
            key: cmd.key,
            at,
            episodeId: episode.id,
          })
        : blocked('customer-confirmation-required');
    case 'close': {
      if (
        !episode ||
        episode.recovery !== 'verified' ||
        !episode.verifiedAt ||
        episode.contradiction ||
        episode.closedAt
      )
        return blocked('closure-gate');
      const current = state.observations.get(episode.serviceId);
      if (
        current?.health !== 'HEALTHY' ||
        !fresh(current, at) ||
        current.observedAt !== episode.evidenceAt
      )
        return blocked('fresh-verification-required');
      return [{ type: 'episode', episode: { ...episode, closedAt: at } }];
    }
    case 'assign-order':
      return order?.status === 'requested'
        ? changeOrder({ ...order, status: 'assigned' })
        : blocked('assignment-required');
    case 'approve-window':
      if (
        order?.status !== 'assigned' ||
        cmd.start < at ||
        cmd.end <= cmd.start ||
        cmd.reason !== (order.windows.length ? 'schedule-change' : 'initial')
      )
        return blocked('invalid-arrival-window');
      return changeOrder({
        ...order,
        windows: [
          ...order.windows,
          {
            start: cmd.start,
            end: cmd.end,
            approvedAt: at,
            reason: cmd.reason,
          },
        ],
      });
    case 'arrive':
      return order?.status === 'assigned'
        ? changeOrder({ ...order, status: 'arrived', arrivalAt: at })
        : blocked('assignment-required');
    case 'inspect': {
      if (order?.status !== 'arrived') return blocked('arrival-required');
      const linked = state.episodes.get(order.episodeId);
      const changes = changeOrder({
        ...order,
        status: 'checked',
        outcome: cmd.health,
        ...(run.variant ? { checkedAt: at } : {}),
      });
      if (linked && cmd.health !== 'HEALTHY')
        changes.push({
          type: 'episode',
          episode: {
            ...linked,
            recovery:
              linked.contradiction || cmd.health === 'DEGRADED'
                ? 'residual'
                : 'unknown',
            verifiedAt: undefined,
            closedAt: undefined,
          },
        });
      return changes;
    }
    case 'customer-consent':
      return line && cmd.verified
        ? [
            {
              type: cmd.optedIn ? 'consent-enabled' : 'consent-revoked',
              serviceId: line.serviceId,
            },
          ]
        : blocked('identity-unverified');
    case 'customer-preferences':
      return line && cmd.verified
        ? [
            {
              type: 'preferences',
              serviceId: line.serviceId,
              preference: { presentation: cmd.presentation, usage: cmd.usage },
            },
          ]
        : blocked('identity-unverified');
    case 'customer-handoff':
      if (!line || !cmd.verified || episode?.serviceId !== line.serviceId)
        return blocked('wrong-or-unverified-account');
      if (state.handoffs.has(episode.id)) return blocked('duplicate-handoff');
      return [
        {
          type: 'handoff',
          handoff: {
            episodeId: episode.id,
            serviceId: line.serviceId,
            reason: 'requested',
            at,
          },
        },
      ];
    case 'revoke-consent':
      return line && !state.revoked.has(line.serviceId)
        ? [{ type: 'consent-revoked', serviceId: line.serviceId }]
        : blocked('consent-unavailable');
  }
}

export function notificationEligibility(
  run: Run,
  state: ReturnType<typeof project>,
  serviceId: string,
  at = run.at,
) {
  const consent = run.fixture.consents.find(
    (row) => row.serviceId === serviceId,
  );
  if (!consent?.verifiedIdentity) return 'missing-opt-in';
  if (state.revoked.has(serviceId)) return 'revoked';
  if (state.enabled.has(serviceId)) return 'eligible';
  if (!consent.optedInAt || consent.optedInAt > at) return 'missing-opt-in';
  return consent.revokedAt && consent.revokedAt <= at ? 'revoked' : 'eligible';
}

const changeOrder = (order: WorkOrder): Change[] => [
  { type: 'work-order', order },
];
const actors: Partial<Record<Command['type'], ScenarioEvent['actor']>> = {
  'confirm-area': 'NOC simulator',
  review: 'NOC simulator',
  'restore-area': 'NOC simulator',
  report: 'Customer simulator',
  respond: 'Customer simulator',
  'customer-handoff': 'Customer simulator',
  'customer-close': 'Customer simulator',
  'chat-intent': 'Customer simulator',
  'billing-action': 'Customer simulator',
  'offer-action': 'Customer simulator',
  'marketing-opt-out': 'Customer simulator',
  'diagnose-local': 'Support simulator',
  'request-order': 'Support simulator',
  'customer-consent': 'Customer simulator',
  'customer-preferences': 'Customer simulator',
  'revoke-consent': 'Customer simulator',
  'request-residual-handoff': 'NOC simulator',
  'handle-handoff': 'Support simulator',
  'assign-order': 'Technician simulator',
  'approve-window': 'Technician simulator',
  arrive: 'Technician simulator',
  inspect: 'Technician simulator',
};

function serviceUpdates(run: Run, changes: Change[], at: string): Change[] {
  if (!run.variant) return [];
  const state = project(run.events);
  const updates: Change[] = [];
  const add = (episode: Episode, update: ServiceUpdate) => {
    updates.push({
      type: 'service-update',
      serviceId: episode.serviceId,
      episodeId: episode.id,
      update,
      eligibility: notificationEligibility(run, state, episode.serviceId, at),
    });
  };
  for (const change of changes) {
    if (change.type === 'incident' && change.incident.status === 'restored') {
      for (const episode of state.episodes.values())
        if (episode.incidentId === change.incident.id)
          add(episode, { kind: 'area-restored' });
    }
    if (change.type === 'episode') {
      const next = change.episode;
      const before = state.episodes.get(next.id);
      if (next.closedAt && !before?.closedAt) add(next, { kind: 'closed' });
      else if (
        next.recovery !== before?.recovery &&
        (next.recovery === 'verified' || next.recovery === 'residual')
      )
        add(next, { kind: next.recovery });
    }
    if (change.type === 'work-order') {
      const order = change.order;
      const episode = state.episodes.get(order.episodeId);
      if (!episode) continue;
      const previous = state.orders.get(order.id);
      const window = order.windows.at(-1);
      if (window && order.windows.length > (previous?.windows.length ?? 0))
        add(episode, {
          kind: 'arrival-window',
          start: window.start,
          end: window.end,
          revised: order.windows.length > 1,
        });
      else if (
        order.status !== previous?.status &&
        (order.status === 'assigned' || order.status === 'arrived')
      )
        add(episode, { kind: order.status });
    }
    if (change.type === 'handoff' && change.action === 'send-update') {
      const episode = state.episodes.get(change.handoff.episodeId);
      if (episode) add(episode, { kind: 'support' });
    }
  }
  return updates;
}

export function execute(run: Run, input: Command): Run {
  const parsed = commandSchema.safeParse(input);
  const command = parsed.success ? parsed.data : undefined;
  const at =
    command && millis(command.at) >= millis(run.at)
      ? new Date(millis(command.at)).toISOString()
      : run.at;
  const changes = !command
    ? blocked('invalid-command')
    : millis(command.at) < millis(run.at)
      ? blocked('clock-reversal')
      : run.events.some(
            (event) => event.key === command.key && event.type !== 'blocked',
          )
        ? blocked('duplicate-command')
        : decide(run, command);
  const events = [...changes, ...serviceUpdates(run, changes, at)].map(
    (change, index): ScenarioEvent => {
      const sequence = run.events.length + index + 1;
      return {
        ...change,
        sequence,
        eventId: `${run.id}-${sequence}`,
        runId: run.id,
        scenarioId: run.scenarioId,
        fixtureVersion: run.fixture.fixtureVersion,
        ...(run.variant ? { variant: run.variant } : {}),
        sourceKind: 'SYNTHETIC_SIMULATION',
        at,
        key: command?.key ?? 'invalid-command',
        target: command
          ? {
              episodeId: 'episodeId' in command ? command.episodeId : undefined,
              incidentId:
                'incidentId' in command ? command.incidentId : undefined,
              serviceId: 'serviceId' in command ? command.serviceId : undefined,
            }
          : undefined,
        actor: (command && actors[command.type]) ?? 'Scenario simulator',
      };
    },
  );
  let result: Run = { ...run, at, events: [...run.events, ...events] };
  if (
    run.variant &&
    command &&
    (command.type === 'confirm-area' || command.type === 'review')
  ) {
    const confirmed = changes.find(
      (change) =>
        change.type === 'incident' && change.incident.status === 'confirmed',
    );
    if (confirmed?.type === 'incident') {
      for (const change of changes)
        if (change.type === 'episode')
          result = execute(result, {
            type: 'notify',
            episodeId: change.episode.id,
            intendedService: change.episode.serviceId,
            at,
            key: `notice-${confirmed.incident.id.toLowerCase()}-${change.episode.serviceId.toLowerCase()}`,
          });
    }
  }
  return result;
}
