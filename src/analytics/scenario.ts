import { project } from '../domain/events.ts';
import type { Episode, Incident, NodeId, Run } from '../domain/events.ts';
import manifest from '../data/scenario-manifest.v1.json' with { type: 'json' };

export type ScenarioFilter = { node?: NodeId; status?: Incident['status'] };
export function selectScenario(run: Run, filter: ScenarioFilter = {}) {
  if (
    run.events.some(
      (event) =>
        event.runId !== run.id ||
        event.scenarioId !== run.scenarioId ||
        event.variant !== run.variant ||
        event.fixtureVersion !== run.fixture.fixtureVersion ||
        event.sourceKind !== 'SYNTHETIC_SIMULATION',
    )
  )
    throw new Error(
      'A scenario snapshot must contain events from one simulation run.',
    );
  const projected = project(run.events);
  const services = run.fixture.services.filter(
    (item) =>
      item.activeFrom <= run.at &&
      (!filter.node || item.nodeId === filter.node),
  );
  const serviceIds = new Set(services.map((item) => item.serviceId));
  const incidents = [...projected.incidents.values()].filter(
    (item) =>
      (!filter.node || item.node === filter.node) &&
      (!filter.status || item.status === filter.status),
  );
  const incidentIds = new Set(incidents.map((item) => item.id));
  const cohort = [...projected.episodes.values()].filter(
    (item) =>
      item.incidentId &&
      incidentIds.has(item.incidentId) &&
      serviceIds.has(item.serviceId),
  );
  const cohortIds = new Set(cohort.map((item) => item.id));
  const included = (episode: Episode) =>
    cohortIds.has(episode.id) ||
    (!filter.status &&
      serviceIds.has(episode.serviceId) &&
      !episode.incidentId);
  const allEpisodes = [...projected.episodes.values()].filter(included);
  const allEpisodeIds = new Set(allEpisodes.map((item) => item.id));
  const notices = [...projected.notifications.values()].filter((item) =>
    cohortIds.has(item.episodeId),
  );
  const orders = [...projected.orders.values()].filter((item) =>
    allEpisodeIds.has(item.episodeId),
  );
  const matureWindows = incidents.flatMap(({ id, restoredAt }) => {
    if (!restoredAt) return [];
    const cutoff = new Date(
      Date.parse(restoredAt) + manifest.policy.maturityHours * 3_600_000,
    ).toISOString();
    if (run.at < cutoff) return [];
    const history = project(run.events.filter((event) => event.at <= cutoff));
    return [
      {
        incidentId: id,
        restoredAt,
        cutoff,
        episodes: [...history.episodes.values()].filter(
          (item) => item.incidentId === id && cohortIds.has(item.id),
        ),
      },
    ];
  });
  const mature = matureWindows.flatMap((window) => window.episodes);
  const isInScope = (event: Run['events'][number]) => {
    switch (event.type) {
      case 'incident':
        return incidentIds.has(event.incident.id);
      case 'episode':
        return allEpisodeIds.has(event.episode.id);
      case 'report':
        return (
          serviceIds.has(event.serviceId) &&
          (!filter.status ||
            cohort.some((row) => row.serviceId === event.serviceId))
        );
      case 'notification':
        return cohortIds.has(event.notification.episodeId);
      case 'work-order':
        return allEpisodeIds.has(event.order.episodeId);
      case 'handoff':
        return allEpisodeIds.has(event.handoff.episodeId);
      case 'support-update-suppressed':
        return allEpisodeIds.has(event.episodeId);
      case 'observation':
        return event.observation.serviceId
          ? serviceIds.has(event.observation.serviceId) &&
              (!filter.status ||
                cohort.some(
                  (row) => row.serviceId === event.observation.serviceId,
                ))
          : incidents.some((item) => item.node === event.observation.node) ||
              (!filter.status && event.observation.node === filter.node);
      case 'consent-enabled':
      case 'consent-revoked':
        return (
          serviceIds.has(event.serviceId) &&
          (!filter.status ||
            cohort.some((row) => row.serviceId === event.serviceId))
        );
      case 'blocked':
        return !!(
          (event.target?.episodeId &&
            allEpisodeIds.has(event.target.episodeId)) ||
          (event.target?.incidentId &&
            incidentIds.has(event.target.incidentId)) ||
          (event.target?.serviceId &&
            serviceIds.has(event.target.serviceId) &&
            (!filter.status ||
              cohort.some((row) => row.serviceId === event.target?.serviceId)))
        );
      default:
        return false;
    }
  };
  const events =
    filter.node || filter.status ? run.events.filter(isInScope) : run.events;
  return {
    services,
    incidents,
    cohort,
    notices,
    orders,
    mature,
    matureWindows,
    events,
  };
}

export function computeScenario(run: Run, filter: ScenarioFilter = {}) {
  return summarizeScenario(selectScenario(run, filter));
}

export function summarizeScenario({
  services,
  incidents,
  cohort,
  notices,
  mature,
  orders,
  events,
}: ReturnType<typeof selectScenario>) {
  const verifiedMature = mature.filter(
    (item) => item.recovery === 'verified',
  ).length;
  return {
    active: services.length,
    affected: new Set(cohort.map((item) => item.serviceId)).size,
    eligible: notices.filter((item) => item.eligibility === 'eligible').length,
    delivered: notices.filter(
      (item) => item.state === 'delivered' && item.eligibility === 'eligible',
    ).length,
    suppressed: notices.filter((item) => item.state === 'suppressed').length,
    candidates: incidents.filter((item) => item.status === 'candidate').length,
    confirmed: incidents.filter(
      (item) => item.status === 'confirmed' || item.status === 'restored',
    ).length,
    uniqueReports: new Set(
      events.flatMap((event) =>
        event.type === 'report' ? [event.serviceId] : [],
      ),
    ).size,
    reportLinked: cohort.filter((item) => item.reportAt).length,
    verified: cohort.filter((item) => item.recovery === 'verified').length,
    residual: cohort.filter((item) => item.recovery === 'residual').length,
    unknown: cohort.filter((item) => item.recovery === 'unknown').length,
    closed: cohort.filter((item) => item.closedAt).length,
    customerConfirmed: cohort.filter((item) => item.customerConfirmedAt).length,
    workOrders: orders.length,
    vrc: mature.length ? verifiedMature / mature.length : null,
  };
}

export function arrivalPerformance(
  orders: ReturnType<typeof selectScenario>['orders'],
) {
  const timed = orders.filter((order) => order.arrivalAt && order.windows[0]);
  const inWindow = (
    arrival: string,
    window: (typeof timed)[number]['windows'][number],
  ) => arrival >= window.start && arrival <= window.end;
  return {
    timed: timed.length,
    first: timed.filter((order) =>
      inWindow(order.arrivalAt!, order.windows[0]!),
    ).length,
    latest: timed.filter((order) =>
      inWindow(order.arrivalAt!, order.windows.at(-1)!),
    ).length,
    withoutComparableArrival: orders.length - timed.length,
    evidence: timed.map((order) => order.id),
  };
}
