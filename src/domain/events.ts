import type { Command, Health } from './commands.ts';
import type { Fixture, ScenarioId } from './fixture.ts';

import type {
  ChatIntent,
  CommercialChange,
  LocalOrigin,
  NetworkOrigin,
  ServiceUpdate,
  lifecycleVersion,
} from './lifecycle-contract.ts';

export type NodeId = Fixture['nodes'][number]['nodeId'];
export type Recovery = 'pending' | 'verified' | 'residual' | 'unknown';

export type Episode = {
  id: string;
  serviceId: string;
  incidentId?: string;
  openedAt: string;
  reportAt?: string;
  origin?: LocalOrigin;
  contradictionAt?: string;
  recovery: Recovery;
  verifiedAt?: string;
  evidenceAt?: string;
  customerConfirmedAt?: string;
  contradiction: boolean;
  closedAt?: string;
};

export type Incident = {
  id: string;
  node: NodeId;
  scopeVersion: 1;
  origin?: NetworkOrigin;
  status: 'candidate' | 'confirmed' | 'rejected' | 'restored';
  evidenceServices?: string[];
  confirmedAt?: string;
  restoredAt?: string;
  reviewReason?: 'verified-scope' | 'insufficient-evidence';
};

export type Observation = {
  observedAt: string;
  health: Health;
  node: NodeId;
  serviceId?: string;
};
export type ArrivalWindow = {
  start: string;
  end: string;
  approvedAt: string;
  reason: 'initial' | 'schedule-change';
};
export type WorkOrder = {
  id: string;
  episodeId: string;
  reason: 'residual' | 'diagnostic';
  status: 'requested' | 'assigned' | 'arrived' | 'checked';
  windows: ArrivalWindow[];
  arrivalAt?: string;
  outcome?: Health;
  checkedAt?: string;
};
export type Notification = {
  episodeId: string;
  serviceId: string;
  state: 'delivered' | 'suppressed';
  usefulStatus?: true;
  eligibility: 'eligible' | 'missing-opt-in' | 'revoked';
  at: string;
};

type Preference = Pick<
  Extract<Command, { type: 'customer-preferences' }>,
  'presentation' | 'usage'
>;
export type Handoff = {
  episodeId: string;
  serviceId: string;
  reason: 'requested' | 'residual';
  at: string;
  claimedAt?: string;
  examiningAt?: string;
  updateAt?: string;
};

export type Change =
  | { type: 'clock' }
  | { type: 'commercial'; serviceId: string; commercial: CommercialChange }
  | {
      type: 'chat-intent';
      serviceId: string;
      intent: ChatIntent;
      phase: 'request' | 'reply';
    }
  | {
      type: 'service-update';
      serviceId: string;
      episodeId: string;
      update: ServiceUpdate;
      eligibility: Notification['eligibility'];
    }
  | { type: 'blocked'; reason: string }
  | { type: 'incident'; incident: Incident }
  | { type: 'episode'; episode: Episode }
  | { type: 'observation'; observation: Observation }
  | { type: 'report'; serviceId: string; node: NodeId }
  | { type: 'notification'; notification: Notification }
  | { type: 'work-order'; order: WorkOrder }
  | { type: 'consent-revoked'; serviceId: string }
  | { type: 'consent-enabled'; serviceId: string }
  | { type: 'preferences'; serviceId: string; preference: Preference }
  | {
      type: 'handoff';
      handoff: Handoff;
      action?: 'claim' | 'send-update' | 'continue-check';
    }
  | {
      type: 'support-update-suppressed';
      episodeId: string;
      reason: 'missing-opt-in' | 'revoked';
    };

export type ScenarioEvent = Change & {
  eventId: string;
  runId: string;
  scenarioId: ScenarioId;
  fixtureVersion: Fixture['fixtureVersion'];
  variant?: typeof lifecycleVersion;
  sourceKind: 'SYNTHETIC_SIMULATION';
  at: string;
  key: string;
  sequence: number;
  target?: { episodeId?: string; incidentId?: string; serviceId?: string };
  actor:
    | 'NOC simulator'
    | 'Customer simulator'
    | 'Support simulator'
    | 'Technician simulator'
    | 'Scenario simulator';
};

export type Run = {
  id: string;
  scenarioId: ScenarioId;
  at: string;
  fixture: Fixture;
  variant?: typeof lifecycleVersion;
  events: readonly ScenarioEvent[];
};

export function project(events: readonly ScenarioEvent[]) {
  const episodes = new Map<string, Episode>();
  const incidents = new Map<string, Incident>();
  const observations = new Map<string, Observation>();
  const notifications = new Map<string, Notification>();
  const orders = new Map<string, WorkOrder>();
  const revoked = new Set<string>();
  const enabled = new Set<string>();
  const preferences = new Map<string, Preference>();
  const handoffs = new Map<string, Handoff>();
  for (const event of events) {
    switch (event.type) {
      case 'episode':
        episodes.set(event.episode.id, event.episode);
        break;
      case 'incident':
        incidents.set(event.incident.id, event.incident);
        break;
      case 'notification':
        notifications.set(event.notification.episodeId, event.notification);
        break;
      case 'observation':
        observations.set(
          event.observation.serviceId ?? event.observation.node,
          event.observation,
        );
        break;
      case 'work-order':
        orders.set(event.order.id, event.order);
        break;
      case 'consent-revoked':
        enabled.delete(event.serviceId);
        revoked.add(event.serviceId);
        break;
      case 'consent-enabled':
        revoked.delete(event.serviceId);
        enabled.add(event.serviceId);
        break;
      case 'preferences':
        preferences.set(event.serviceId, event.preference);
        break;
      case 'handoff':
        handoffs.set(event.handoff.episodeId, event.handoff);
        break;
    }
  }
  return {
    episodes,
    incidents,
    observations,
    notifications,
    orders,
    revoked,
    enabled,
    preferences,
    handoffs,
  };
}
