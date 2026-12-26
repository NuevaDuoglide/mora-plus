import { expect, it } from 'vitest';
import { businessSnapshot } from '../../src/analytics/metrics';
import { calculateEconomics, presets } from '../../src/analytics/economics';
import { formatCsv, safeEvent } from '../../src/analytics/evidence';
import { execute } from '../../src/domain/engine';
import { generateFixture } from '../../src/domain/fixture';
import { runCanonical } from '../../src/domain/scenarios';

const fixture = generateFixture();
const mature = runCanonical(fixture, 'S3').find(
  (step) => step.label === 'mature',
)!.run;

it('reconciles the current and mature recovery cohort with the independent checkpoints', () => {
  const actual = businessSnapshot(mature);
  expect(actual.recovery).toEqual({
    total: 30,
    verified: 25,
    residual: 3,
    unknown: 2,
    pending: 0,
  });
  expect(actual.metrics.find((row) => row.id === 'verified')).toMatchObject({
    numerator: 25,
    denominator: 30,
    value: 25 / 30,
  });
  expect(actual.summary.customerConfirmed).toBe(1);
  expect(actual.summary.delivered).toBe(26);
  expect(actual.metrics.find((row) => row.id === 'repeat')?.value).toBeNull();
  expect(
    actual.metrics.find((row) => row.id === 'firstUpdate')?.value,
  ).toBeNull();
  const cutoff = actual.cutoffs[0]!.cutoff;
  const changed = execute(mature, {
    type: 'respond',
    key: 'after-window',
    at: new Date(Date.parse(cutoff) + 60_000).toISOString(),
    episodeId: 'EP-A02-INC-42',
    serviceId: 'A02',
    response: 'problem-persists',
    verified: true,
  });
  const revised = businessSnapshot(changed);
  expect(revised.recovery).toMatchObject({ verified: 24, residual: 4 });
  expect(revised.metrics.find((row) => row.id === 'verified')?.value).toBe(
    25 / 30,
  );
});

it('counts first useful update only when explicitly timed and separates unobserved cohorts', () => {
  const run = runCanonical(fixture, 'S1').find(
    (step) => step.label === 'timed-notified',
  )!.run;
  const measured = businessSnapshot(run);
  expect(measured.timing).toMatchObject({
    median: 2,
    p90: 4,
    samples: 26,
    without: 4,
    affected: 30,
    eligible: 26,
  });
  expect(new Set(measured.timing.evidence).size).toBe(26);
  expect(businessSnapshot(run, { node: 'PON-B' }).timing).toMatchObject({
    samples: null,
    median: null,
    p90: null,
  });
  expect(businessSnapshot(mature).timing).toMatchObject({
    samples: null,
    median: null,
    p90: null,
  });
});

it('filters the denominators, events, notices and cohort together', () => {
  const filtered = businessSnapshot(mature, { node: 'PON-B' });
  expect(filtered.summary).toMatchObject({
    active: 35,
    affected: 0,
    eligible: 0,
    delivered: 0,
    vrc: null,
    workOrders: 0,
  });
  expect(filtered.episodeIds).toHaveLength(0);
  expect(filtered.events).toHaveLength(0);
  const confirmed = businessSnapshot(mature, { status: 'confirmed' });
  expect(confirmed.summary).toMatchObject({
    active: 100,
    affected: 0,
    delivered: 0,
  });
  const s2 = runCanonical(fixture, 'S2').find(
    (step) => step.label === 'before-review',
  )!.run;
  expect(businessSnapshot(s2).summary).toMatchObject({
    affected: 0,
    delivered: 0,
    candidates: 1,
  });
});

it('rejects foreign events instead of combining two runs', () => {
  const other = runCanonical(fixture, 'S2').find(
    (step) => step.label === 'before-review',
  )!.run;
  expect(() =>
    businessSnapshot({
      ...mature,
      events: [...mature.events, ...other.events],
    }),
  ).toThrow(/one simulation run/);
});

it('reconciles all five illustrative presets and validates unusable inputs', () => {
  const expected = [-914_000, -468_500, -2_140_000, 2_315_000, -5_110_000];
  expect(
    presets.map(({ assumptions }) =>
      Math.round(calculateEconomics(assumptions)!.net),
    ),
  ).toEqual(expected);
  const base = calculateEconomics(presets[0].assumptions)!;
  expect(base).toMatchObject({
    episodes: 400,
    cost: 1_874_000,
    breakEven: 4652,
  });
  expect(base.gross).toBeCloseTo(960_000);
  expect(calculateEconomics(presets[3].assumptions)?.breakEven).toBe(2258);
  expect(
    calculateEconomics({ ...presets[0].assumptions, services: 0, fixed: 0 })
      ?.roi,
  ).toBeNull();
  for (const aiReplies of [-1, Infinity, NaN, 31])
    expect(
      calculateEconomics({ ...presets[0].assumptions, aiReplies }),
    ).toBeNull();
});

it('exports scoped event summaries and prevents spreadsheet formula interpretation', () => {
  expect(
    formatCsv([{ text: '=1+1', quote: 'foo, "bar"', amount: -44 }]),
  ).toEqual('"text","quote","amount"\r\n"\'=1+1","foo, ""bar""","-44"\r\n');
  expect(formatCsv([{ text: '  @SUM()' }])).toContain("'  @SUM()");
  const event = safeEvent(
    mature.events.find((item) => item.type === 'work-order')!,
  );
  expect(event).toMatchObject({
    sourceKind: 'SYNTHETIC_SIMULATION',
    scenarioId: 'S3',
    reference: 'WO-1',
  });
  expect(event).not.toHaveProperty('order');
});
