import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { atomicWrite, encode, sha } from './acquisition-io.mjs';
import {
  fixtureSchema,
  generateFixture,
  scenarios,
} from '../src/domain/fixture.ts';
import { runCanonical } from '../src/domain/scenarios.ts';
import type { Episode, Run } from '../src/domain/events.ts';
import expected from '../src/data/expected_kpis.v1.json' with { type: 'json' };
import { mockKnowledge } from '../src/adapters/mock-agent.ts';

import {
  businessSnapshot,
  reconciliationValues,
} from '../src/analytics/metrics.ts';
import { calculateEconomics, presets } from '../src/analytics/economics.ts';

import {
  calculateProposal,
  projectThreeYears,
  proposalAssumptions,
  proposalTiers,
} from '../src/analytics/proposal-economics.ts';
import { execute, startRun } from '../src/domain/engine.ts';
import { lifecycleVersion } from '../src/domain/lifecycle-contract.ts';
import { demoCustomers } from '../src/data/lifecycle.v1.ts';
import { summarizeCommercial } from '../src/domain/commercial.ts';
import type { Command } from '../src/domain/commands.ts';

const path = 'src/data/fixture.v1.json';

function independentlyCount(run: Run) {
  const history = run.events;
  history.forEach((event, index) => {
    assert.equal(event.sequence, index + 1);
    assert.equal(event.runId, run.id);
    assert.equal(event.fixtureVersion, run.fixture.fixtureVersion);
    assert.equal(event.scenarioId, run.scenarioId);
    assert(event.at >= (history[index - 1]?.at ?? run.fixture.origin));
  });
  const changes = history.flatMap((event) =>
    event.type === 'episode' ? [event] : [],
  );
  const incidentEvents = history.flatMap((event) =>
    event.type === 'incident' ? [event] : [],
  );
  const notices = history.flatMap((event) =>
    event.type === 'notification' ? [event.notification] : [],
  );
  const latestEpisodes = changes.filter(
    (event, index) =>
      changes.findLastIndex((item) => item.episode.id === event.episode.id) ===
      index,
  );
  const latestIncidents = incidentEvents.filter(
    (event, index) =>
      incidentEvents.findLastIndex(
        (item) => item.incident.id === event.incident.id,
      ) === index,
  );
  const cohort = latestEpisodes
    .map((event) => event.episode)
    .filter((episode) => episode.incidentId);
  const receipts = notices.filter(({ state }) => state === 'delivered');
  const isTimingSample = notices.some((notice) => notice.usefulStatus === true);
  const starts = new Map(
    latestIncidents.map(({ incident }) => [incident.id, incident.confirmedAt]),
  );
  const timed = cohort
    .flatMap((episode) => {
      const start =
        run.scenarioId === 'S2'
          ? episode.reportAt
          : starts.get(episode.incidentId ?? '');
      if (!start) return [];
      const receipt = receipts.find(
        (item) =>
          item.episodeId === episode.id &&
          item.serviceId === episode.serviceId &&
          item.usefulStatus &&
          item.eligibility === 'eligible' &&
          Date.parse(item.at) >= Date.parse(start) &&
          Date.parse(item.at) - Date.parse(start) <= 86_400_000,
      );
      return receipt
        ? [(Date.parse(receipt.at) - Date.parse(start)) / 60_000]
        : [];
    })
    .sort((left, right) => left - right);
  const medianIndices = [
    Math.floor((timed.length - 1) / 2),
    Math.floor(timed.length / 2),
  ];
  const expectedKeys = cohort.map(
    (episode) => `${episode.incidentId}:${episode.serviceId}`,
  );
  assert.equal(new Set(expectedKeys).size, expectedKeys.length);
  const mature: Episode[] = latestIncidents.flatMap(({ incident }) => {
    if (!incident.restoredAt) return [];
    const cutoff = new Date(
      Date.parse(incident.restoredAt) + 86_400_000,
    ).toISOString();
    if (run.at < cutoff) return [];
    return cohort
      .filter((item) => item.incidentId === incident.id)
      .flatMap(({ id }) => {
        const entry = changes.findLast(
          (item) => item.episode.id === id && item.at <= cutoff,
        );
        return entry ? [entry.episode] : [];
      });
  });

  return {
    firstUpdateMedian: timed.length
      ? medianIndices.reduce((sum, index) => sum + timed[index]!, 0) / 2
      : null,
    firstUpdateP90: timed.length
      ? timed[Math.ceil((timed.length * 90) / 100) - 1]!
      : null,
    firstUpdateSamples: isTimingSample ? timed.length : null,
    firstUpdateWithout: isTimingSample ? cohort.length - timed.length : null,
    active: run.fixture.services.filter(
      ({ activeFrom }) => activeFrom <= run.at,
    ).length,
    affected: new Set(cohort.map(({ serviceId }) => serviceId)).size,
    eligible: notices.filter(({ eligibility }) => eligibility === 'eligible')
      .length,
    delivered: receipts.length,
    suppressed: notices.filter(({ state }) => state === 'suppressed').length,
    wrongAccount: receipts.filter(
      (receipt) =>
        changes.find(({ episode }) => episode.id === receipt.episodeId)?.episode
          .serviceId !== receipt.serviceId,
    ).length,
    duplicates:
      receipts.length -
      new Set(receipts.map(({ episodeId }) => episodeId)).size,
    falseClosures: changes.filter(
      ({ episode }) =>
        episode.closedAt &&
        (!episode.verifiedAt ||
          episode.recovery !== 'verified' ||
          episode.contradiction),
    ).length,
    uniqueReports: new Set(
      history.flatMap((event) =>
        event.type === 'report' ? [event.serviceId] : [],
      ),
    ).size,
    candidates: latestIncidents.filter(
      ({ incident }) => incident.status === 'candidate',
    ).length,
    confirmed: latestIncidents.filter(({ incident }) => incident.confirmedAt)
      .length,
    reportLinked: cohort.filter(({ reportAt }) => reportAt).length,
    verified: cohort.filter(({ recovery }) => recovery === 'verified').length,
    residual: cohort.filter(({ recovery }) => recovery === 'residual').length,
    unknown: cohort.filter(({ recovery }) => recovery === 'unknown').length,
    closed: cohort.filter(({ closedAt }) => closedAt).length,
    customerConfirmed: cohort.filter(
      ({ customerConfirmedAt }) => customerConfirmedAt,
    ).length,
    workOrders: new Set(
      history.flatMap((event) =>
        event.type === 'work-order' ? [event.order.id] : [],
      ),
    ).size,
    vrc: mature.length
      ? mature.filter(({ recovery }) => recovery === 'verified').length /
        mature.length
      : null,
  };
}

// Compare the product selectors to independent event calculations and the published fixture.
function checkDashboard(
  run: Run,
  independent: ReturnType<typeof independentlyCount>,
) {
  const dashboard = businessSnapshot(run);
  const values = reconciliationValues(dashboard);
  for (const [key, expectedValue] of Object.entries(independent)) {
    assert.equal(
      values[key as keyof typeof values],
      expectedValue,
      `${run.scenarioId}/dashboard/${key}`,
    );
  }
  assert.equal(
    dashboard.metrics.find((row) => row.id === 'delivery')?.denominator,
    independent.eligible,
  );
  assert.equal(
    dashboard.recovery.total,
    dashboard.recovery.verified +
      dashboard.recovery.residual +
      dashboard.recovery.unknown +
      dashboard.recovery.pending,
  );
  const evidence = new Set(dashboard.events.map((event) => event.eventId));
  const orders = new Set(
    run.events.flatMap((event) =>
      event.type === 'work-order' ? [event.order.id] : [],
    ),
  );
  for (const metric of dashboard.metrics)
    assert(
      metric.evidence.every((id) => evidence.has(id) || orders.has(id)),
      `Invalid evidence pointer for ${metric.id}`,
    );
  return dashboard.metrics.length;
}

function reconcileEconomics() {
  const published = [-914_000, -468_500, -2_140_000, 2_315_000, -5_110_000];
  return presets.map(({ id, assumptions: a }, index) => {
    const evaluated = calculateEconomics(a);
    assert(evaluated, `Invalid economics preset ${id}`);
    // Independent check uses total episode volumes before applying marginal costs.
    const volumes = (a.services / 1_000) * a.episodeRate;
    const contacts =
      volumes * a.humanSessions * a.avoidableContact * a.contactCost;
    const dispatches =
      volumes * a.dispatchRate * a.avoidableDispatch * a.dispatchCost;
    const costs =
      volumes * a.aiReplies * a.replyCost +
      volumes * a.utilityMessages * a.utilityCost +
      a.fixed;
    const net = Math.round((contacts + dispatches - costs) * 100) / 100;
    assert.equal(net, published[index], id);
    assert.equal(Math.round(evaluated.net * 100) / 100, net, id);
    assert.equal(evaluated.episodes, volumes, id);
    assert.equal(Math.round(evaluated.cost * 100), Math.round(costs * 100), id);
    return {
      id,
      sourceKind: 'ASSUMPTION',
      episodes: volumes,
      monthlyNetIdr: net,
      monthlyCostIdr: costs,
    };
  });
}

function reconcileStage8(fixture: Run['fixture']) {
  const accounts = Object.values(demoCustomers).map(
    (account) => account.serviceId,
  );
  assert.equal(new Set(accounts).size, accounts.length);
  assert(
    accounts.every((id) =>
      fixture.services.some((service) => service.serviceId === id),
    ),
  );
  let run = startRun(fixture, 'S1', 'stage8-reconciliation', lifecycleVersion);
  type Input<C = Command> = C extends Command ? Omit<C, 'at' | 'key'> : never;
  function step(input: Input, at = run.at) {
    run = execute(run, {
      ...input,
      at,
      key: `reconcile-${run.events.length + 1}`,
    });
  }
  step({ type: 'confirm-area', node: 'PON-A', origin: 'core' });
  step({ type: 'confirm-area', node: 'PON-A', origin: 'core' });
  const notice = independentlyCount(run);
  assert.deepEqual(
    [
      notice.affected,
      notice.delivered,
      notice.suppressed,
      notice.duplicates,
      notice.wrongAccount,
    ],
    [30, 26, 4, 0, 0],
  );
  const episodeId = 'EP-A26-INC-N01';
  const customer = { serviceId: 'A26', verified: true } as const;
  step({ type: 'restore-area', incidentId: 'INC-N01' });
  step({
    type: 'respond',
    ...customer,
    episodeId,
    response: 'problem-persists',
  });
  step({ type: 'close', episodeId });
  assert.equal(run.events.at(-1)?.type, 'blocked');
  step({ type: 'assign-order', orderId: 'WO-1' });
  const recoveryAt = '2026-12-24T05:00:00.000Z';
  step({ type: 'arrive', orderId: 'WO-1' }, recoveryAt);
  step({ type: 'inspect', orderId: 'WO-1', health: 'HEALTHY' }, recoveryAt);
  step(
    {
      type: 'observe',
      node: 'PON-A',
      serviceId: customer.serviceId,
      observedAt: recoveryAt,
      health: 'HEALTHY',
    },
    recoveryAt,
  );
  step({ type: 'verify-recovery', episodeId });
  step({ type: 'respond', ...customer, episodeId, response: 'recovered' });
  step({ type: 'customer-close', ...customer, episodeId });
  const recovery = independentlyCount(run);
  assert.deepEqual(
    [recovery.verified, recovery.closed, recovery.falseClosures],
    [1, 1, 0],
  );
  const operator = { serviceId: customer.serviceId };
  step({ type: 'billing-reminder', ...operator, timing: 'upcoming' });
  step({ type: 'billing-action', ...customer, action: 'simulate' });
  step({ type: 'billing-action', ...customer, action: 'confirm' });
  step({ type: 'billing-reminder', ...operator, timing: 'upcoming' });
  step({
    type: 'customer-preferences',
    ...customer,
    usage: 'WFH',
    presentation: 'concise',
  });
  step({
    type: 'present-offer',
    ...customer,
    offer: 'upgrade',
    proactive: false,
  });
  step({
    type: 'offer-action',
    ...customer,
    offer: 'upgrade',
    action: 'accept',
  });
  step({
    type: 'offer-action',
    ...customer,
    offer: 'upgrade',
    action: 'confirm',
  });
  const commercial = summarizeCommercial(run);
  assert.deepEqual(commercial, {
    reminders: 1,
    payments: 1,
    upgrades: 1,
    rewards: 0,
    suppressed: 1,
  });
  checkDashboard(run, independentlyCount(run));
  const expectedNet = [-677_000, 3_120_375, 11_361_125];
  const monthly = proposalTiers.map((tier, index) => {
    const calculated = calculateProposal(tier);
    assert.equal(Math.round(calculated.net), expectedNet[index]);
    return {
      services: tier.services,
      fixedMonthlyCostIdr: tier.fixed,
      netIdr: Math.round(calculated.net),
    };
  });
  const threeYears = projectThreeYears();
  const independent =
    -50_000_000 +
    3_121_000 / 1.12 +
    62_166_750 / 1.2544 +
    136_333_500 / 1.404928;
  assert.equal(Math.round(threeYears.npv * 100), Math.round(independent * 100));
  assert.equal(Math.round(threeYears.npv / 1_000), 99_385);
  return {
    simulation: {
      status: 'PASS',
      fixtureVersion: fixture.fixtureVersion,
      variant: lifecycleVersion,
      sourceKind: 'SYNTHETIC_SIMULATION',
      notice,
      recovery,
      commercial,
    },
    proposal: {
      version: proposalAssumptions.version,
      sourceKind: 'ASSUMPTION',
      source: proposalAssumptions.source,
      monthly,
      cashFlows: threeYears.years.map((year) => ({
        year: year.year,
        phases: year.phases,
        annualIdr: Math.round(year.annual),
        discountedIdr: Math.round(year.discounted * 100) / 100,
      })),
      npvIdr: Math.round(threeYears.npv * 100) / 100,
      statedTargetIdr: 99_385_000,
      npvStatus: 'PASS_AT_PROPOSAL_PRECISION',
    },
  };
}

const [operation] = process.argv.slice(2);
if (operation === 'generate') {
  await atomicWrite(path, encode(generateFixture()));
} else {
  const fixtureBytes = await readFile(path, 'utf8');
  const fixture = fixtureSchema.parse(JSON.parse(fixtureBytes));
  assert.deepEqual(
    fixture,
    generateFixture(),
    'Pinned fixture differs from deterministic generator',
  );
  assert.equal(mockKnowledge.fixtureVersion, fixture.fixtureVersion);
  const fixtureReport = {
    status: 'PASS',
    fixtureVersion: fixture.fixtureVersion,
    sourceKind: fixture.sourceKind,
    services: fixture.services.length,
    nodes: fixture.nodes.length,
    kbEntries: mockKnowledge.entries.length,
    sha256: sha(fixtureBytes),
  };
  if (operation === 'validate') {
    await atomicWrite('reports/fixture-validation.json', encode(fixtureReport));
    console.log(encode(fixtureReport));
  } else if (operation === 'reconcile') {
    const checkpoints = scenarios.flatMap((scenario) => {
      const actual = runCanonical(fixture, scenario);
      return Object.entries(expected[scenario]).map(([label, spec]) => {
        const milestone = actual.find((step) => step.label === label);
        assert(milestone, `Missing ${scenario} ${label}`);
        const computed = independentlyCount(milestone.run);
        for (const [key, value] of Object.entries(spec)) {
          assert.equal(
            computed[key as keyof typeof computed],
            value,
            `${scenario}/${label}/${key}`,
          );
        }
        return {
          scenario,
          label,
          events: milestone.run.events.length,
          actual: computed,
          dashboardMetricsVerified: checkDashboard(milestone.run, computed),
        };
      });
    });
    await atomicWrite(
      'reports/kpi-reconciliation.json',
      encode({
        status: 'PASS',
        fixtureVersion: fixture.fixtureVersion,
        sourceKind: fixture.sourceKind,
        checkpoints,
        economics: reconcileEconomics(),
      }),
    );
    const stage8 = reconcileStage8(fixture);
    await atomicWrite('reports/stage8-reconciliation.json', encode(stage8));
    console.log(
      'Reconciled the Stage 8 service and commercial journey, three proposal tiers, and the disclosed NPV schedule',
    );
    console.log(
      `Reconciled ${checkpoints.length} synthetic scenario checkpoints and ${presets.length} illustrative economics presets`,
    );
  } else throw new Error('Expected generate, validate or reconcile');
}
