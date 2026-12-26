import type { selectScenario } from './scenario.ts';
import type { Run } from '../domain/events.ts';

export function measureFirstUsefulUpdate(
  { cohort, incidents, events }: ReturnType<typeof selectScenario>,
  scenarioId: Run['scenarioId'],
) {
  const episodeById = new Map(cohort.map((episode) => [episode.id, episode]));
  const incidentById = new Map(
    incidents.map((incident) => [incident.id, incident]),
  );
  const coverageDeclared = events.some(
    (event) =>
      event.type === 'notification' &&
      event.notification.usefulStatus &&
      episodeById.has(event.notification.episodeId),
  );
  const samples = new Map<string, { minutes: number; evidence: string }>();
  const eligible = new Set<string>();
  if (coverageDeclared) {
    for (const event of events) {
      if (event.type !== 'notification') continue;
      const notice = event.notification;
      const episode = episodeById.get(notice.episodeId);
      if (
        !episode ||
        episode.serviceId !== notice.serviceId ||
        notice.eligibility !== 'eligible'
      )
        continue;
      eligible.add(episode.id);
      if (
        notice.state !== 'delivered' ||
        !notice.usefulStatus ||
        samples.has(episode.id)
      )
        continue;
      const start =
        scenarioId === 'S2'
          ? episode.reportAt
          : episode.incidentId
            ? incidentById.get(episode.incidentId)?.confirmedAt
            : undefined;
      if (!start) continue;
      const minutes = (Date.parse(notice.at) - Date.parse(start)) / 60_000;
      // An explicit scope of 24 hours limits the timing observation, independently of VRC.
      if (minutes >= 0 && minutes <= 24 * 60)
        samples.set(episode.id, { minutes, evidence: event.eventId });
    }
  }
  const times = [...samples.values()]
    .map((sample) => sample.minutes)
    .sort((a, b) => a - b);
  const count = times.length;
  const median = count
    ? (times[Math.floor((count - 1) / 2)]! + times[Math.floor(count / 2)]!) / 2
    : null;
  return {
    median,
    p90: count ? times[Math.ceil(count * 0.9) - 1]! : null,
    samples: coverageDeclared ? count : null,
    without: coverageDeclared ? cohort.length - count : null,
    affected: cohort.length,
    eligible: coverageDeclared ? eligible.size : null,
    evidence: [...samples.values()].map((sample) => sample.evidence),
    window:
      scenarioId === 'S2'
        ? '24 jam sejak laporan diterima'
        : '24 jam sejak konfirmasi NOC',
  };
}
