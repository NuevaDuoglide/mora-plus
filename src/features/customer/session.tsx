import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { z } from 'zod';
import { commandSchema } from '../../domain/commands';
import type { Command } from '../../domain/commands';
import { execute, startRun } from '../../domain/engine';
import { fixtureSchema, fixtureVersion, scenarios } from '../../domain/fixture';
import type { ScenarioId } from '../../domain/fixture';
import { runCanonical } from '../../domain/scenarios';
import { lifecycleVersion } from '../../domain/lifecycle-contract';
import fixtureInput from '../../data/fixture.v1.json';

export const personas = {
  A01: 'A01 · Kerja dari rumah',
  A02: 'A02 · Bermain gim',
  A26: 'A26 · Gangguan tersisa',
  A27: 'A27 · Tanpa persetujuan awal',
  A29: 'A29 · Pemulihan belum diketahui',
  B01: 'B01 · Di luar area gangguan',
} as const;
export const personaSchema = z.enum(
  Object.keys(personas) as [
    keyof typeof personas,
    ...(keyof typeof personas)[],
  ],
);
export type Persona = z.infer<typeof personaSchema>;
const customerTypes = [
  'report',
  'respond',
  'customer-consent',
  'customer-preferences',
  'customer-handoff',
  'chat-intent',
  'billing-action',
  'present-offer',
  'offer-action',
  'marketing-opt-out',
  'customer-close',
] as const;
const customerCommand = commandSchema.refine(
  (cmd) =>
    customerTypes.some((type) => type === cmd.type) &&
    (cmd.type !== 'present-offer' || !cmd.proactive),
);
const operatorTypes = [
  'advance',
  'confirm-area',
  'observe',
  'review',
  'notify',
  'restore-area',
  'verify-recovery',
  'close',
  'handle-handoff',
  'request-residual-handoff',
  'assign-order',
  'approve-window',
  'arrive',
  'inspect',
  'report',
  'diagnose-local',
  'request-order',
  'customer-handoff',
  'billing-reminder',
  'billing-action',
  'present-offer',
] as const;
const operatorSchema = commandSchema.refine(
  (cmd) =>
    operatorTypes.some((type) => type === cmd.type) &&
    (cmd.type !== 'billing-action' || cmd.action === 'view') &&
    (cmd.type !== 'present-offer' || cmd.proactive),
);
export type OperatorAction = WithoutMeta<
  Extract<Command, { type: (typeof operatorTypes)[number] }>
>;
const schema = z.strictObject({
  version: z.literal(fixtureVersion),
  variant: z.literal(lifecycleVersion).optional(),
  id: z.uuid(),
  scenario: z.enum(scenarios),
  checkpoint: z.string().regex(/^[a-z-]+$/),
  persona: personaSchema,
  verified: z.boolean(),
  commands: z.array(z.union([customerCommand, operatorSchema])).max(600),
});
type Session = z.infer<typeof schema>;
type WithoutMeta<T> = T extends Command ? Omit<T, 'at' | 'key'> : never;
export type CustomerAction = WithoutMeta<
  Extract<Command, { type: (typeof customerTypes)[number] }>
>;
export type TimedOperation = { action: OperatorAction; at: string };
const fixture = fixtureSchema.parse(fixtureInput);
const storageKey = 'mora-plus.customer.v1';
// 600 validated commands fit well within this bound, including window revisions.
const maxStoredCharacters = 256_000;
const defaults = { S1: 'notified', S2: 'before-review', S3: 'checked' };
function fresh(
  scenario: ScenarioId = 'S1',
  checkpoint = defaults[scenario],
): Session {
  return {
    version: fixtureVersion,
    id: crypto.randomUUID(),
    scenario,
    checkpoint,
    persona: 'A01',
    verified: false,
    commands: [],
  };
}
function restore() {
  try {
    const stored = sessionStorage.getItem(storageKey);
    if (!stored) return { session: fresh(), recovered: false };
    if (stored.length > maxStoredCharacters)
      throw new Error('Session exceeds its storage budget');
    const session = schema.parse(JSON.parse(stored));
    if (
      !runCanonical(fixture, session.scenario).some(
        (step) => step.label === session.checkpoint,
      )
    )
      throw new Error('Checkpoint mismatch');
    return { session, recovered: false };
  } catch {
    return { session: fresh(), recovered: true };
  }
}

function useSessionState() {
  const [initial] = useState(restore);
  const [session, setSession] = useState(initial.session);
  const [storageBlocked, setStorageBlocked] = useState(false);
  const { persona, verified, id, scenario, checkpoint, commands } = session;
  const steps = session.variant ? [] : runCanonical(fixture, scenario, id);
  const base =
    steps.find((step) => step.label === checkpoint)?.run ??
    startRun(fixture, scenario, id, session.variant);
  const run = commands.reduce(execute, base);
  function update(next: Session, remove = false) {
    try {
      if (remove) sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setStorageBlocked(true);
    }
    setSession(next);
  }
  function append(additions: Command[]) {
    if (!additions.length || commands.length + additions.length > 600)
      return null;
    const result = additions.reduce(execute, run);
    update({ ...session, commands: [...commands, ...additions] });
    return result;
  }
  function dispatchMany(actions: readonly CustomerAction[]) {
    if (!verified || actions.some((action) => action.serviceId !== persona))
      return null;
    return append(
      actions.map((action, index) =>
        customerCommand.parse({
          ...action,
          verified,
          at: run.at,
          key: `customer-${commands.length + index + 1}`,
        }),
      ),
    );
  }
  function dispatch(action: CustomerAction) {
    return dispatchMany([action]);
  }
  function operateTimeline(operations: readonly TimedOperation[]) {
    if (
      !run.variant &&
      operations.some(({ action }) =>
        [
          'report',
          'diagnose-local',
          'request-order',
          'billing-reminder',
          'present-offer',
        ].includes(action.type),
      )
    )
      return null;
    return append(
      operations.map(({ action, at }, index) =>
        operatorSchema.parse({
          ...action,
          at,
          key: `ops-${commands.length + index + 1}`,
        }),
      ),
    );
  }
  function operateMany(actions: readonly OperatorAction[], at = run.at) {
    return operateTimeline(actions.map((action) => ({ action, at })));
  }
  function operate(action: OperatorAction, at = run.at) {
    return operateMany([action], at);
  }
  function resetLifecycle() {
    update({ ...fresh('S1', 'initial'), variant: lifecycleVersion });
  }
  function restart(next: ScenarioId, step: string) {
    update(fresh(next, step));
  }
  function load(next: ScenarioId, step = defaults[next]) {
    if (
      session.variant ||
      session.scenario !== next ||
      session.checkpoint !== step
    )
      update(fresh(next, step));
  }
  return {
    persona,
    verified,
    id,
    scenario,
    checkpoint,
    run,
    dispatch,
    dispatchMany,
    operate,
    operateTimeline,
    resetLifecycle,
    replayLastOperation: () => {
      const previous = commands.findLast((cmd) => cmd.key.startsWith('ops-'));
      return previous ? append([{ ...previous, at: run.at }]) : null;
    },
    operateMany,
    restart,
    load,
    recovered: initial.recovered,
    storageBlocked,
    choose: (selected: Persona) =>
      update({ ...session, persona: selected, verified: false }),
    authenticate: (selected: Persona) =>
      update({ ...session, persona: selected, verified: true }),
    signOut: () => update({ ...session, verified: false }),
    verify: () => update({ ...session, verified: true }),
    clear: () => update(fresh(), true),
  };
}

const SessionContext = createContext<ReturnType<typeof useSessionState> | null>(
  null,
);
export function CustomerSessionProvider({ children }: { children: ReactNode }) {
  const session = useSessionState();
  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
}
export function useCustomerSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('Missing customer session');
  return session;
}
