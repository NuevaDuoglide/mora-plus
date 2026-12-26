import type { Command } from './commands.ts';
import { execute, startRun } from './engine.ts';
import { project } from './events.ts';
import type { Run } from './events.ts';
import type { Fixture, ScenarioId } from './fixture.ts';

export type Milestone = { label: string; run: Run };
type Input = Command extends infer Action
  ? Action extends Command
    ? Omit<Action, 'at' | 'key'>
    : never
  : never;

export function runCanonical(
  fixture: Fixture,
  scenario: ScenarioId,
  runId = `canonical-${scenario}`,
): Milestone[] {
  let run = startRun(fixture, scenario, runId);
  let index = 0;
  const milestones = [{ label: 'initial', run }];
  const record = (label: string) => milestones.push({ label, run });
  const at = (minutes: number) =>
    new Date(Date.parse(fixture.origin) + minutes * 60_000).toISOString();
  const step = (input: Input, minutes: number, key = `step-${++index}`) => {
    run = execute(run, { ...input, at: at(minutes), key });
  };

  if (scenario === 'S2') {
    step(
      { type: 'observe', node: 'PON-A', health: 'DEGRADED', observedAt: at(0) },
      0,
    );
    step({ type: 'report', serviceId: 'A01', verified: true }, 1);
    step({ type: 'report', serviceId: 'A02', verified: true }, 2);
    step({ type: 'report', serviceId: 'A01', verified: true }, 3);
    record('two-distinct');
    step({ type: 'report', serviceId: 'A03', verified: true }, 4);
    record('before-review');
    step(
      {
        type: 'review',
        incidentId: 'INC-CAND-A',
        decision: 'approve',
        reason: 'verified-scope',
        actor: 'NOC simulator',
      },
      5,
    );
    record('after-review');
    return milestones;
  }

  step({ type: 'confirm-area', node: 'PON-A' }, 0, 'initial-confirm');
  record('confirmed');
  const confirmedRun = run;
  const episodes = [...project(run.events).episodes.values()];
  for (const episode of episodes) {
    step(
      {
        type: 'notify',
        episodeId: episode.id,
        intendedService: episode.serviceId,
      },
      1,
      `notice-${episode.serviceId.toLowerCase()}`,
    );
  }
  record('notified');
  const first = episodes[0];
  if (!first) throw new Error('Canonical PON-A cohort is missing');
  step({ type: 'confirm-area', node: 'PON-A' }, 2, 'initial-confirm');
  step(
    { type: 'notify', episodeId: first.id, intendedService: first.serviceId },
    2,
    'notice-a01',
  );
  record('replayed');
  if (scenario === 'S1') {
    // This alternative checkpoint declares timing evidence without changing the existing replay.
    run = confirmedRun;
    for (let minute = 1; minute <= 4; minute++) {
      episodes.forEach((episode, index) => {
        if ((index % 4) + 1 === minute)
          step(
            {
              type: 'notify',
              episodeId: episode.id,
              intendedService: episode.serviceId,
              usefulStatus: true,
            },
            minute,
            `timed-${episode.serviceId.toLowerCase()}`,
          );
      });
    }
    record('timed-notified');
    return milestones;
  }

  step({ type: 'restore-area', incidentId: 'INC-42' }, 120);
  record('area-restored');
  for (const episode of episodes) {
    const number = Number(episode.serviceId.slice(1));
    if (number <= 28) {
      step(
        {
          type: 'observe',
          serviceId: episode.serviceId,
          node: 'PON-A',
          health: number <= 25 ? 'HEALTHY' : 'DEGRADED',
          observedAt: at(121),
        },
        121,
      );
    } else if (number === 30) {
      step(
        {
          type: 'observe',
          serviceId: episode.serviceId,
          node: 'PON-A',
          health: 'HEALTHY',
          observedAt: at(100),
        },
        121,
      );
    }
    step({ type: 'verify-recovery', episodeId: episode.id }, 121);
  }
  record('checked');
  step(
    {
      type: 'respond',
      episodeId: 'EP-A26-INC-42',
      serviceId: 'A26',
      verified: true,
      response: 'problem-persists',
    },
    123,
  );
  step(
    {
      type: 'respond',
      episodeId: 'EP-A26-INC-42',
      serviceId: 'A26',
      verified: true,
      response: 'problem-persists',
    },
    124,
  );
  step({ type: 'assign-order', orderId: 'WO-1' }, 124);
  step(
    {
      type: 'approve-window',
      orderId: 'WO-1',
      start: at(240),
      end: at(360),
      reason: 'initial',
    },
    125,
  );
  record('arrival-approved');
  step(
    {
      type: 'respond',
      episodeId: 'EP-A01-INC-42',
      serviceId: 'A01',
      verified: true,
      response: 'recovered',
    },
    126,
  );
  step({ type: 'close', episodeId: 'EP-A01-INC-42' }, 127);
  step({ type: 'close', episodeId: 'EP-A26-INC-42' }, 128);
  record('customer-confirmed');
  step({ type: 'advance' }, 1560);
  record('mature');
  return milestones;
}
