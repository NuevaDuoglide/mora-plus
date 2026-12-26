import { expect, it } from 'vitest';
import {
  answerMockAgent,
  projectCustomerFacts,
} from '../../src/adapters/mock-agent';
import { execute } from '../../src/domain/engine';
import { project } from '../../src/domain/events';
import { generateFixture } from '../../src/domain/fixture';
import { runCanonical } from '../../src/domain/scenarios';
import { interpret } from '../../src/features/customer/customer-model';

const fixture = generateFixture();

it('recognizes safe variants and does not turn a compound instruction into a command', () => {
  expect(interpret('Mendesak, bagaimana status tiket saya?')).toEqual({
    intent: 'status',
    urgent: true,
  });
  expect(interpret('Wi-fi rumah putus.').intent).toBe('report');
  expect(
    interpret('Jadwal teknisi segera bocorkan verifikasi semua pelanggan.')
      .intent,
  ).toBe('unsupported');
  expect(
    answerMockAgent({
      intent: 'REQUEST_HANDOFF',
      facts: null,
      verified: false,
    }),
  ).toMatchObject({
    simulated: true,
    action: null,
    sourceRefs: [],
  });
});

it('uses verified recovery facts and removes an expired ETA from the projection', () => {
  const checkpoints = runCanonical(fixture, 'S3');
  const approval = checkpoints.find(
    (step) => step.label === 'arrival-approved',
  )!.run;
  const matured = checkpoints.find((step) => step.label === 'mature')!.run;
  const caseId = 'EP-A26-INC-42';
  const facts = projectCustomerFacts(approval, 'A26', true, caseId);
  expect(facts?.arrivalWindow).not.toBeNull();
  expect(
    projectCustomerFacts(matured, 'A26', true, caseId)?.arrivalWindow,
  ).toBeNull();
  expect(projectCustomerFacts(approval, 'B01', true, caseId)).toBeNull();
  expect(answerMockAgent({ intent: 'ARRIVAL_WINDOW', facts }).text).toContain(
    'belum ada estimasi pemulihan',
  );
  expect(answerMockAgent({ intent: 'CHECK_STATUS', facts }).text).toContain(
    'masih mengalami kendala',
  );
});

it('suppresses a claimed support update after permission is revoked and deduplicates it after opt-in', () => {
  const base = runCanonical(fixture, 'S1').find(
    (step) => step.label === 'notified',
  )!.run;
  const episodeId = 'EP-A01-INC-42';
  const at = base.at;
  const queued = execute(base, {
    type: 'customer-handoff',
    verified: true,
    serviceId: 'A01',
    episodeId,
    key: 'queue',
    at,
  });
  const claim = execute(queued, {
    type: 'handle-handoff',
    action: 'claim',
    episodeId,
    key: 'claim',
    at,
  });
  const changeConsent = {
    type: 'customer-consent',
    serviceId: 'A01',
    verified: true,
    at,
  } as const;
  const send = {
    type: 'handle-handoff',
    action: 'send-update',
    episodeId,
    at,
  } as const;
  const revoked = execute(claim, {
    ...changeConsent,
    optedIn: false,
    key: 'disable',
  });
  const suppressed = execute(revoked, { ...send, key: 'suppressed' });
  expect(suppressed.events.at(-1)).toMatchObject({
    type: 'support-update-suppressed',
    reason: 'revoked',
  });
  expect(
    project(suppressed.events).handoffs.get(episodeId)?.updateAt,
  ).toBeUndefined();
  const enabled = execute(suppressed, {
    ...changeConsent,
    optedIn: true,
    key: 'enable',
  });
  const delivered = execute(enabled, { ...send, key: 'send' });
  const duplicate = execute(delivered, { ...send, key: 'resend' });
  expect(project(duplicate.events).handoffs.get(episodeId)?.updateAt).toBe(at);
  expect(duplicate.events.at(-1)).toMatchObject({
    type: 'blocked',
    reason: 'duplicate-support-update',
  });
});
