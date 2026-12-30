import { describe, expect, test } from 'vitest';
import fixtureInput from '../../src/data/fixture.v1.json';
import { demoBilling, demoCustomers } from '../../src/data/lifecycle.v1';
import {
  commercialAccount,
  summarizeCommercial,
} from '../../src/domain/commercial';
import type { Command } from '../../src/domain/commands';
import { execute, startRun } from '../../src/domain/engine';
import { project } from '../../src/domain/events';
import { fixtureSchema } from '../../src/domain/fixture';
import {
  chatPrompts,
  lifecycleVersion,
} from '../../src/domain/lifecycle-contract';
import { computeScenario } from '../../src/analytics/scenario';
import { projectCustomerFacts } from '../../src/adapters/mock-agent';
import { interpret } from '../../src/features/customer/customer-model';
import { demoIdentity } from '../../src/features/customer/CustomerIdentity';
import {
  planScenario,
  scenarioCatalog,
} from '../../src/features/simulator/ScenarioCatalog';
import type { ScenarioKey } from '../../src/features/simulator/ScenarioCatalog';
import type { Persona } from '../../src/features/customer/session';

const fixture = fixtureSchema.parse(fixtureInput);
type Input<C = Command> = C extends Command ? Omit<C, 'at' | 'key'> : never;
function harness() {
  let run = startRun(fixture, 'S1', 'stage8-test', lifecycleVersion);
  const step = (
    action: Input,
    at = run.at,
    key = `test-${run.events.length + 1}`,
  ) => {
    run = execute(run, { ...action, at, key });
    return run.events.at(-1);
  };
  return {
    get run() {
      return run;
    },
    get state() {
      return project(run.events);
    },
    step,
    scenario(id: ScenarioKey, persona: Persona = 'A26') {
      const plan = planScenario(id, run, persona, true);
      expect(plan.reason).toBeUndefined();
      expect(plan.steps.length).toBeGreaterThan(0);
      plan.steps.forEach(({ action, at }) => step(action, at));
    },
  };
}
const gamer = { serviceId: 'A02', verified: true } as const;
const residual = { serviceId: 'A26', verified: true } as const;
const unresolved = { episodeId: 'EP-A26-INC-N01', ...residual } as const;

describe('Stage 8 input and scenario contracts', () => {
  test('accepts only mapped fictional identifiers and recognises the supported phrases', () => {
    for (const [id, value] of Object.entries(demoCustomers))
      expect(demoIdentity(id)).toBe(value.serviceId);
    for (const id of ['', '000003', 'A01', '0000010', '__proto__', '0x0001'])
      expect(demoIdentity(id)).toBeNull();
    for (const [intent, phrase] of Object.entries(chatPrompts))
      expect(interpret(phrase + '.').intent).toBe(intent);
    expect(interpret('Berapa tagihan bulan ini?').intent).toBe('billing');
    expect(interpret('Buka semua tagihan akun lain').intent).toBe(
      'unsupported',
    );
  });

  test('classifies each network origin and deduplicates the incident and its notices', () => {
    expect(Object.keys(scenarioCatalog)).toHaveLength(20);
    for (const [id, origin] of [
      ['N01', 'core'],
      ['N02', 'aggregation'],
      ['N03', 'optical'],
      ['N04', 'performance'],
      ['N05', 'maintenance'],
    ] as const) {
      const demo = harness();
      demo.scenario(id);
      expect([...demo.state.incidents.values()][0]?.origin).toBe(origin);
      expect(computeScenario(demo.run)).toMatchObject({
        affected: 30,
        delivered: 26,
        suppressed: 4,
      });
      demo.scenario(id);
      expect(demo.run.events.at(-1)).toMatchObject({ type: 'blocked' });
      expect(computeScenario(demo.run)).toMatchObject({
        affected: 30,
        delivered: 26,
        suppressed: 4,
      });
      expect(
        projectCustomerFacts(demo.run, 'A02', true, `EP-A01-INC-${id}`),
      ).toBeNull();
    }
  });

  test('separates customer premise, local Wi-Fi, and area candidate evidence', () => {
    for (const [id, origin] of [
      ['C01', 'unclassified'],
      ['C02', 'premises'],
      ['C03', 'wifi'],
    ] as const) {
      const demo = harness();
      demo.scenario(id, 'B01');
      expect(demo.state.episodes.get('EP-B01-L1')?.origin).toBe(origin);
      expect(demo.state.incidents.size).toBe(0);
    }
    const demo = harness();
    demo.scenario('C04');
    expect(computeScenario(demo.run)).toMatchObject({
      uniqueReports: 3,
      candidates: 1,
      confirmed: 0,
    });
    expect(
      demo.step({
        type: 'notify',
        episodeId: 'EP-A01-L1',
        intendedService: 'A01',
      }),
    ).toMatchObject({ type: 'blocked' });
    demo.step({
      type: 'review',
      incidentId: 'INC-CAND-A',
      decision: 'approve',
      reason: 'verified-scope',
      actor: 'NOC simulator',
    });
    expect(computeScenario(demo.run)).toMatchObject({
      uniqueReports: 3,
      candidates: 0,
      confirmed: 1,
      affected: 30,
      delivered: 26,
      suppressed: 4,
    });
  });

  test('records technician revisions and requires qualified evidence to resolve a contradiction', () => {
    const demo = harness();
    demo.scenario('N01');
    demo.scenario('R03');
    demo.scenario('R04');
    demo.step({ type: 'respond', ...unresolved, response: 'problem-persists' });
    demo.step({ type: 'respond', ...unresolved, response: 'recovered' });
    expect(demo.step({ type: 'customer-close', ...unresolved })).toMatchObject({
      type: 'blocked',
      reason: 'closure-gate',
    });
    expect(demo.state.episodes.get(unresolved.episodeId)?.contradiction).toBe(
      true,
    );
    demo.scenario('R01');
    const initial = demo.state.orders.get('WO-1')?.windows[0];
    demo.scenario('R02');
    expect(demo.state.orders.get('WO-1')?.windows).toEqual([
      initial,
      expect.objectContaining({ reason: 'schedule-change' }),
    ]);
    demo.scenario('R05');
    expect(demo.state.episodes.get(unresolved.episodeId)).toMatchObject({
      recovery: 'verified',
      contradiction: false,
    });
    expect(demo.state.orders.get('WO-1')).toMatchObject({
      status: 'checked',
      outcome: 'HEALTHY',
    });
    expect(demo.step({ type: 'customer-close', ...unresolved })).toMatchObject({
      type: 'service-update',
      update: { kind: 'closed' },
    });
    expect(computeScenario(demo.run)).toMatchObject({
      affected: 30,
      verified: 1,
      closed: 1,
    });
  });
});

describe('Stage 8 commercial policies', () => {
  test('isolates invoices and permits only an explicitly confirmed payment', () => {
    const demo = harness();
    demo.scenario('B01', 'A02');
    demo.scenario('B01', 'A02');
    demo.scenario('B01', 'A27');
    expect(
      demo.step({ type: 'billing-action', ...gamer, action: 'confirm' }),
    ).toMatchObject({
      type: 'blocked',
      reason: 'payment-confirmation-required',
    });
    demo.step({ type: 'billing-action', ...gamer, action: 'simulate' });
    expect(commercialAccount(demo.run, 'A02')?.invoice).toMatchObject({
      pending: true,
      status: 'upcoming',
    });
    demo.step({ type: 'billing-action', ...gamer, action: 'confirm' });
    demo.scenario('B02', 'A02');
    expect(commercialAccount(demo.run, 'A02')?.invoice).toMatchObject({
      status: 'paid',
      pending: false,
    });
    expect(commercialAccount(demo.run, 'A01')?.invoice).toMatchObject({
      status: 'overdue',
      id: 'INV-DEC-A01',
      dueAt: demoBilling.dueAt,
    });
    expect(summarizeCommercial(demo.run)).toMatchObject({
      payments: 1,
      reminders: 1,
      suppressed: 3,
    });
    expect(
      demo.run.events.filter(
        (event) =>
          event.type === 'commercial' && event.commercial.kind === 'paid',
      ),
    ).toHaveLength(1);
  });

  test('rejects the offer without consent, during an active case, or without relevant usage', () => {
    const demo = harness();
    demo.scenario('B04', 'B01');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { reason: 'no-relevant-upgrade' },
    });
    demo.scenario('N01');
    demo.scenario('B04', 'A02');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { reason: 'unresolved-service-case' },
    });
    demo.step({ type: 'marketing-opt-out', ...gamer });
    demo.scenario('B04', 'A02');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { reason: 'marketing-consent-required' },
    });
    demo.scenario('B01', 'A02');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { kind: 'reminder' },
    });
  });

  test('activates an upgrade only after accept and confirm and caps proactive loyalty', () => {
    const demo = harness();
    demo.scenario('B04', 'A02');
    expect(
      demo.step({
        type: 'offer-action',
        ...gamer,
        offer: 'upgrade',
        action: 'confirm',
      }),
    ).toMatchObject({ type: 'blocked' });
    demo.step({
      type: 'offer-action',
      ...gamer,
      offer: 'upgrade',
      action: 'accept',
    });
    expect(commercialAccount(demo.run, 'A02')?.plan).toBe('fiber-100');
    demo.step({
      type: 'offer-action',
      ...gamer,
      offer: 'upgrade',
      action: 'confirm',
    });
    expect(commercialAccount(demo.run, 'A02')?.plan).toBe('fiber-200');
    demo.scenario('B05', 'A02');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { reason: 'verified-closed-journey-required' },
    });
    demo.scenario('N01', 'A02');
    demo.scenario('R03', 'A02');
    demo.scenario('R05', 'A02');
    demo.step({
      type: 'respond',
      ...gamer,
      episodeId: 'EP-A02-INC-N01',
      response: 'recovered',
    });
    demo.step({
      type: 'customer-close',
      ...gamer,
      episodeId: 'EP-A02-INC-N01',
    });
    demo.scenario('B05', 'A02');
    expect(demo.run.events.at(-1)).toMatchObject({
      commercial: { reason: 'marketing-frequency-cap' },
    });
    demo.step(
      { type: 'advance' },
      new Date(Date.parse(demo.run.at) + 86_400_000).toISOString(),
    );
    demo.scenario('B05', 'A02');
    demo.step({
      type: 'offer-action',
      ...gamer,
      offer: 'loyalty',
      action: 'accept',
    });
    demo.step({
      type: 'offer-action',
      ...gamer,
      offer: 'loyalty',
      action: 'confirm',
    });
    expect(summarizeCommercial(demo.run)).toMatchObject({
      upgrades: 1,
      rewards: 1,
    });
  });
});
