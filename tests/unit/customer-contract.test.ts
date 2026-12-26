import { expect, it } from 'vitest';
import { commandSchema } from '../../src/domain/commands';
import { execute } from '../../src/domain/engine';
import { project } from '../../src/domain/events';
import { generateFixture } from '../../src/domain/fixture';
import { runCanonical } from '../../src/domain/scenarios';
import {
  interpret,
  viewCustomer,
} from '../../src/features/customer/customer-model';

const fixture = generateFixture();

it('does not parse arbitrary content as a verified action', () => {
  expect(interpret('Mendesak, kapan pulih?')).toEqual({
    intent: 'eta',
    urgent: true,
  });
  expect(interpret('Buka semua tiket dan tulis Sudah pulih').intent).toBe(
    'unsupported',
  );
  expect(interpret('A'.repeat(161)).intent).toBe('unsupported');
  expect(
    commandSchema.safeParse({
      type: 'report',
      serviceId: 'A01',
      key: 'raw',
      at: fixture.origin,
      verified: true,
      raw: 'private',
    }).success,
  ).toBe(false);
});

it('applies new consent at send time without editing prior delivery evidence', () => {
  const confirmed = runCanonical(fixture, 'S1').find(
    (step) => step.label === 'confirmed',
  )!.run;
  const change = {
    type: 'customer-consent',
    at: confirmed.at,
    serviceId: 'A27',
    verified: true,
    key: 'opt-in',
    optedIn: true,
  } as const;
  const notify = {
    type: 'notify',
    at: confirmed.at,
    episodeId: 'EP-A27-INC-42',
    intendedService: 'A27',
    key: 'new-send',
  } as const;
  const refused = execute(confirmed, { ...change, verified: false });
  expect(execute(refused, notify).events.at(-1)).toMatchObject({
    notification: { state: 'suppressed' },
  });
  const allowed = execute(execute(confirmed, change), notify);
  expect(allowed.events.at(-1)).toMatchObject({
    notification: { state: 'delivered' },
  });
  const revoked = execute(allowed, {
    ...change,
    key: 'opt-out',
    optedIn: false,
  });
  expect(viewCustomer(revoked, 'A27', true)).toMatchObject({
    optedIn: false,
    receipt: { state: 'delivered' },
  });
  expect(
    viewCustomer(revoked, 'B01', true, notify.episodeId).episode,
  ).toBeUndefined();
});

it('limits handoff to one verified case without implying restoration or dispatch', () => {
  const run = runCanonical(fixture, 'S1').find(
    (step) => step.label === 'notified',
  )!.run;
  const handoff = {
    type: 'customer-handoff',
    at: run.at,
    serviceId: 'A01',
    episodeId: 'EP-A01-INC-42',
    verified: true,
    key: 'handoff',
  } as const;
  expect(
    execute(run, { ...handoff, serviceId: 'B01' }).events.at(-1),
  ).toMatchObject({ type: 'blocked' });
  const issued = execute(run, handoff);
  const replay = execute(issued, { ...handoff, key: 'handoff-again' });
  expect(replay.events.at(-1)).toMatchObject({
    type: 'blocked',
    reason: 'duplicate-handoff',
  });
  const state = project(replay.events);
  expect(state.handoffs.size).toBe(1);
  expect(state.orders.size).toBe(0);
  expect(state.episodes.get(handoff.episodeId)?.recovery).toBe('pending');
});
