import { describe, expect, it } from 'vitest';
import {
  answerMockAgent,
  projectCustomerFacts,
} from '../../src/adapters/mock-agent';
import { computeScenario } from '../../src/analytics/scenario';
import { execute, startRun } from '../../src/domain/engine';
import { project } from '../../src/domain/events';
import { fixtureSchema, generateFixture } from '../../src/domain/fixture';
import { runCanonical } from '../../src/domain/scenarios';

const fixture = generateFixture();
const at = (minutes = 0) =>
  new Date(Date.parse(fixture.origin) + minutes * 60_000).toISOString();
const s1 = () => startRun(fixture, 'S1', 'test-1');
const s2 = () => startRun(fixture, 'S2', 'test-2');
function checkpoint(scenario: 'S1' | 'S2' | 'S3', label: string) {
  const value = runCanonical(fixture, scenario).find(
    (step) => step.label === label,
  );
  if (!value) throw new Error(`Missing test checkpoint ${label}`);
  return value.run;
}

describe('fixture', () => {
  it('contains exactly 100 services with the prescribed cohort sizes and versioned synthetic origin', () => {
    expect(fixture.services).toHaveLength(100);
    expect(
      fixture.services.filter(({ nodeId }) => nodeId === 'PON-A'),
    ).toHaveLength(30);
    expect(fixture.sourceKind).toBe('SYNTHETIC_SIMULATION');
    expect(fixture.consents.filter(({ optedInAt }) => !optedInAt)).toHaveLength(
      2,
    );
    expect(fixture.consents.filter(({ revokedAt }) => revokedAt)).toHaveLength(
      2,
    );
  });
  it('rejects duplicate IDs, invalid foreign keys, mapping and clocks', () => {
    const [first, second] = fixture.services;
    expect(
      fixtureSchema.safeParse({
        ...fixture,
        services: [first, first, ...fixture.services.slice(2)],
      }).success,
    ).toBe(false);
    expect(
      fixtureSchema.safeParse({
        ...fixture,
        services: [
          { ...first, nodeId: 'PON-B' },
          second,
          ...fixture.services.slice(2),
        ],
      }).success,
    ).toBe(false);
    expect(
      fixtureSchema.safeParse({
        ...fixture,
        consents: [
          { ...fixture.consents[0], serviceId: 'B99' },
          ...fixture.consents.slice(1),
        ],
      }).success,
    ).toBe(false);
    expect(
      fixtureSchema.safeParse({ ...fixture, origin: 'local today' }).success,
    ).toBe(false);
  });
});

describe('confirmed outage and consent', () => {
  it('links 30 affected services and delivers a single update to each eligible service', () => {
    const run = checkpoint('S1', 'replayed');
    expect(computeScenario(run)).toMatchObject({
      affected: 30,
      active: 100,
      delivered: 26,
      eligible: 26,
      suppressed: 4,
      vrc: null,
    });
    const state = project(run.events);
    expect(
      [...state.episodes.values()].every((item) =>
        item.serviceId.startsWith('A'),
      ),
    ).toBe(true);
    expect(state.notifications.get('EP-A27-INC-42')?.eligibility).toBe(
      'missing-opt-in',
    );
    expect(state.notifications.get('EP-A29-INC-42')?.eligibility).toBe(
      'revoked',
    );
    expect(run.events.filter((event) => event.type === 'blocked')).toHaveLength(
      2,
    );
  });
  it('blocks wrong-account delivery and checks revocation at send time', () => {
    const confirmed = execute(s1(), {
      type: 'confirm-area',
      node: 'PON-A',
      key: 'confirm',
      at: at(),
    });
    const wrong = execute(confirmed, {
      type: 'notify',
      episodeId: 'EP-A01-INC-42',
      intendedService: 'B01',
      key: 'wrong',
      at: at(),
    });
    expect(wrong.events.at(-1)).toMatchObject({
      type: 'blocked',
      reason: 'wrong-account',
    });
    const revoked = execute(wrong, {
      type: 'revoke-consent',
      serviceId: 'A01',
      key: 'revoke',
      at: at(1),
    });
    const sent = execute(revoked, {
      type: 'notify',
      episodeId: 'EP-A01-INC-42',
      intendedService: 'A01',
      key: 'send',
      at: at(2),
    });
    expect(
      project(sent.events).notifications.get('EP-A01-INC-42'),
    ).toMatchObject({ state: 'suppressed', eligibility: 'revoked' });
    expect(computeScenario(sent).delivered).toBe(0);
  });
  it('keeps customer case and KB evidence behind verified service scope', () => {
    const run = checkpoint('S1', 'notified');
    expect(projectCustomerFacts(run, 'B01', true, 'EP-A01-INC-42')).toBeNull();
    expect(projectCustomerFacts(run, 'A01', false, 'EP-A01-INC-42')).toBeNull();
    const facts = projectCustomerFacts(run, 'A01', true, 'EP-A01-INC-42');
    expect(answerMockAgent({ intent: 'CHECK_STATUS', facts })).toMatchObject({
      simulated: true,
      sourceRefs: ['EP-A01-INC-42', 'demo-area-link-v1'],
    });
    expect(answerMockAgent({ intent: 'UNSUPPORTED', facts }).action).toBeNull();
    expect(facts?.arrivalWindow).toBeNull();
  });
});

describe('candidate correlation', () => {
  it('deduplicates repeat reports and requires explicit NOC approval', () => {
    expect(computeScenario(checkpoint('S2', 'two-distinct'))).toMatchObject({
      uniqueReports: 2,
      candidates: 0,
    });
    expect(computeScenario(checkpoint('S2', 'before-review'))).toMatchObject({
      uniqueReports: 3,
      candidates: 1,
      confirmed: 0,
    });
    expect(computeScenario(checkpoint('S2', 'after-review'))).toMatchObject({
      candidates: 0,
      confirmed: 1,
      reportLinked: 3,
      affected: 30,
    });
  });
  it.each(['missing', 'stale', 'different node', 'outside window'] as const)(
    'does not correlate when evidence is %s',
    (invalidation) => {
      let run = s2();
      const start = invalidation === 'stale' ? 16 : 0;
      if (invalidation !== 'missing')
        run = execute(run, {
          type: 'observe',
          key: 'evidence',
          node: 'PON-A',
          health: 'DEGRADED',
          observedAt: at(),
          at: at(),
        });
      for (const [index, serviceId] of [
        'A01',
        'A02',
        invalidation === 'different node' ? 'B01' : 'A03',
      ].entries()) {
        const time =
          invalidation === 'outside window' && index === 2 ? 8 : start + index;
        run = execute(run, {
          type: 'report',
          serviceId,
          verified: true,
          key: `report-${index}`,
          at: at(time),
        });
      }
      expect(computeScenario(run).candidates).toBe(0);
    },
  );
  it('retains a rejected candidate without opening a confirmed incident', () => {
    const before = checkpoint('S2', 'before-review');
    const result = execute(before, {
      type: 'review',
      actor: 'NOC simulator',
      incidentId: 'INC-CAND-A',
      decision: 'reject',
      reason: 'insufficient-evidence',
      key: 'reject',
      at: at(5),
    });
    expect(project(result.events).incidents.get('INC-CAND-A')?.status).toBe(
      'rejected',
    );
    expect(computeScenario(result)).toMatchObject({
      confirmed: 0,
      affected: 0,
    });
  });
});

describe('individual recovery and work orders', () => {
  it('does not close or verify an episode when the area alone is restored', () => {
    const run = checkpoint('S3', 'area-restored');
    expect(computeScenario(run)).toMatchObject({
      closed: 0,
      verified: 0,
      vrc: null,
    });
    const premature = execute(run, {
      type: 'close',
      episodeId: 'EP-A01-INC-42',
      at: at(120),
      key: 'close',
    });
    expect(premature.events.at(-1)).toMatchObject({
      type: 'blocked',
      reason: 'closure-gate',
    });
  });
  it('computes the mature 25/3/2 cohort with separate customer confirmation and one work order', () => {
    const checked = checkpoint('S3', 'checked');
    const mature = checkpoint('S3', 'mature');
    expect(computeScenario(checked)).toMatchObject({
      verified: 25,
      residual: 3,
      unknown: 2,
      customerConfirmed: 0,
      vrc: null,
    });
    expect(computeScenario(mature)).toMatchObject({
      verified: 25,
      residual: 3,
      unknown: 2,
      customerConfirmed: 1,
      workOrders: 1,
      vrc: 25 / 30,
    });
    expect(project(mature.events).episodes.get('EP-A30-INC-42')?.recovery).toBe(
      'unknown',
    );
  });
  it('blocks closing a verified case when its health evidence has become stale', () => {
    const run = checkpoint('S3', 'checked');
    const result = execute(run, {
      type: 'close',
      episodeId: 'EP-A02-INC-42',
      key: 'stale-close',
      at: at(137),
    });
    expect(result.events.at(-1)).toMatchObject({
      type: 'blocked',
      reason: 'fresh-verification-required',
    });
    expect(computeScenario(result)).toMatchObject({ verified: 25, closed: 0 });
  });
  it('reopens closed cases on contradiction without rewriting maturity after cutoff', () => {
    const mature = checkpoint('S3', 'mature');
    const changed = execute(mature, {
      type: 'respond',
      episodeId: 'EP-A01-INC-42',
      serviceId: 'A01',
      verified: true,
      response: 'problem-persists',
      at: at(1561),
      key: 'late-contradiction',
    });
    expect(project(changed.events).episodes.get('EP-A01-INC-42')).toMatchObject(
      { closedAt: undefined, recovery: 'residual', verifiedAt: undefined },
    );
    expect(computeScenario(changed)).toMatchObject({
      verified: 24,
      residual: 4,
      vrc: 25 / 30,
    });
  });
  it('preserves the first ETA revision, rejects invalid windows and separates arrival from recovery', () => {
    const accepted = checkpoint('S3', 'customer-confirmed');
    const invalid = execute(accepted, {
      type: 'approve-window',
      orderId: 'WO-1',
      start: at(360),
      end: at(240),
      reason: 'schedule-change',
      at: at(130),
      key: 'invalid-window',
    });
    expect(invalid.events.at(-1)).toMatchObject({
      type: 'blocked',
      reason: 'invalid-arrival-window',
    });
    const revised = execute(invalid, {
      type: 'approve-window',
      orderId: 'WO-1',
      start: at(250),
      end: at(380),
      reason: 'schedule-change',
      at: at(131),
      key: 'valid-window',
    });
    const arrived = execute(revised, {
      type: 'arrive',
      orderId: 'WO-1',
      at: at(320),
      key: 'arrival',
    });
    expect(project(arrived.events).orders.get('WO-1')).toMatchObject({
      arrivalAt: at(320),
      windows: [
        { start: at(240), end: at(360) },
        { start: at(250), end: at(380) },
      ],
    });
    const inspected = execute(arrived, {
      type: 'inspect',
      orderId: 'WO-1',
      health: 'HEALTHY',
      at: at(321),
      key: 'check',
    });
    expect(computeScenario(inspected)).toMatchObject({
      closed: 1,
      residual: 3,
    });
  });
  it('rejects time reversal and keeps scenario histories independent', () => {
    const mature = checkpoint('S3', 'mature');
    const result = execute(mature, { type: 'advance', at: at(), key: 'back' });
    expect(result.events.at(-1)).toMatchObject({
      type: 'blocked',
      reason: 'clock-reversal',
    });
    expect(result.at).toBe(mature.at);
    expect(s2().events).toEqual([]);
  });
});
