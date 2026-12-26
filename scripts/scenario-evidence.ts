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
    console.log(
      `Reconciled ${checkpoints.length} synthetic scenario checkpoints and ${presets.length} illustrative economics presets`,
    );
  } else throw new Error('Expected generate, validate or reconcile');
}
