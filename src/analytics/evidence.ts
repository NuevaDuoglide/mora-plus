import type { ScenarioEvent } from '../domain/events';

export function safeEvent(event: ScenarioEvent) {
  const value = (() => {
    switch (event.type) {
      case 'incident':
        return [
          event.incident.id,
          [event.incident.status, event.incident.origin]
            .filter(Boolean)
            .join(' · '),
        ];
      case 'episode':
        return [
          event.episode.id,
          event.episode.closedAt ? 'closed' : event.episode.recovery,
        ];
      case 'work-order':
        return [event.order.id, event.order.status];
      case 'notification':
        return [event.notification.episodeId, event.notification.state];
      case 'observation':
        return [
          event.observation.serviceId ?? event.observation.node,
          event.observation.health,
        ];
      case 'report':
        return [event.serviceId, 'accepted'];
      case 'handoff':
        return [event.handoff.episodeId, event.action ?? event.handoff.reason];
      case 'support-update-suppressed':
        return [event.episodeId, event.reason];
      case 'blocked':
        return [
          event.target?.episodeId ??
            event.target?.incidentId ??
            event.target?.serviceId ??
            '',
          event.reason,
        ];
      case 'preferences':
      case 'consent-revoked':
      case 'consent-enabled':
        return [event.serviceId, event.type];
      case 'clock':
        return ['', 'advanced'];
      case 'commercial': {
        const change = event.commercial;
        return [
          'invoiceId' in change ? change.invoiceId : event.serviceId,
          change.kind === 'offer'
            ? `${change.offer}: ${change.status}`
            : change.kind === 'suppressed'
              ? `${change.purpose}: ${change.reason}`
              : change.kind,
        ];
      }
      case 'service-update':
        return [event.episodeId, `${event.update.kind}: ${event.eligibility}`];
      case 'chat-intent':
        return [event.serviceId, `${event.phase}: ${event.intent}`];
    }
  })();
  return {
    sourceKind: event.sourceKind,
    fixtureVersion: event.fixtureVersion,
    scenarioId: event.scenarioId,
    ...(event.variant ? { variant: event.variant } : {}),
    runId: event.runId,
    id: event.eventId,
    sequence: event.sequence,
    at: event.at,
    actor: event.actor,
    type: event.type,
    reference: value[0] ?? '',
    outcome: value[1] ?? '',
    idempotencyKey: event.key,
  };
}

// JSON evidence keeps the typed fields needed to reproduce a displayed metric.
export function metricEventEvidence(event: ScenarioEvent) {
  const audit = safeEvent(event);
  switch (event.type) {
    case 'episode': {
      const {
        id,
        serviceId,
        incidentId,
        openedAt,
        reportAt,
        recovery,
        verifiedAt,
        evidenceAt,
        customerConfirmedAt,
        contradiction,
        closedAt,
      } = event.episode;
      return {
        ...audit,
        entity: {
          id,
          serviceId,
          incidentId,
          openedAt,
          reportAt,
          recovery,
          verifiedAt,
          evidenceAt,
          customerConfirmedAt,
          contradiction,
          closedAt,
        },
      };
    }
    case 'incident': {
      const { id, node, status, confirmedAt, restoredAt, scopeVersion } =
        event.incident;
      return {
        ...audit,
        entity: {
          id,
          node,
          status,
          confirmedAt,
          restoredAt,
          scopeVersion,
          origin: event.incident.origin,
        },
      };
    }
    case 'notification': {
      const { episodeId, serviceId, eligibility, usefulStatus, state, at } =
        event.notification;
      return {
        ...audit,
        entity: { episodeId, serviceId, eligibility, usefulStatus, state, at },
      };
    }
    case 'work-order': {
      const { id, episodeId, status, arrivalAt, outcome } = event.order;
      const windows = event.order.windows.map(
        ({ start, end, approvedAt, reason }) => ({
          start,
          end,
          approvedAt,
          reason,
        }),
      );
      return {
        ...audit,
        entity: { id, episodeId, status, arrivalAt, outcome, windows },
      };
    }
    case 'commercial':
      return {
        ...audit,
        entity: { ...event.commercial, serviceId: event.serviceId },
      };
    case 'service-update':
      return {
        ...audit,
        entity: {
          ...event.update,
          episodeId: event.episodeId,
          serviceId: event.serviceId,
          eligibility: event.eligibility,
        },
      };
    case 'observation': {
      const { node, serviceId, health, observedAt } = event.observation;
      return { ...audit, entity: { node, serviceId, health, observedAt } };
    }
    default:
      return audit;
  }
}

export function auditTrail(events: readonly ScenarioEvent[]) {
  const previous = new Map<string, string>();
  return events.map((event) => {
    const row = safeEvent(event);
    const tracksState = [
      'incident',
      'episode',
      'work-order',
      'handoff',
      'notification',
      'observation',
    ].includes(event.type);
    const key = `${row.type}:${row.reference}`;
    const before = tracksState ? (previous.get(key) ?? null) : null;
    if (tracksState) previous.set(key, row.outcome);
    return { ...row, before };
  });
}

export interface CsvRecord {
  [key: string]: string | number | boolean | null;
}
export function formatCsv(records: CsvRecord[]) {
  const escape = (value: string | number | boolean | null) => {
    const raw = value === null ? '' : String(value);
    const safe =
      typeof value === 'string' &&
      (/^[=+@-]/.test(raw.trimStart()) ||
        raw.charCodeAt(0) < 32 ||
        raw.trimStart().charCodeAt(0) < 32)
        ? "'" + raw
        : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const keys = Object.keys(records[0] ?? {});
  if (!keys.length) return '';
  return (
    [
      keys.map(escape).join(','),
      ...records.map((record) =>
        keys.map((key) => escape(record[key] ?? null)).join(','),
      ),
    ].join('\r\n') + '\r\n'
  );
}

export function download(name: string, text: string, media: string) {
  const url = URL.createObjectURL(new Blob([text], { type: media }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
