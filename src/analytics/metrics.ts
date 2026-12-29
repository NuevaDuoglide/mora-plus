import { measureFirstUsefulUpdate } from './useful-update.ts';
import {
  arrivalPerformance,
  selectScenario,
  summarizeScenario,
} from './scenario.ts';
import type { ScenarioFilter } from './scenario.ts';
import type { Run } from '../domain/events';

export const dictionary = {
  affected: [
    'Layanan terdampak',
    'Layanan aktif unik yang terhubung ke cakupan gangguan terkonfirmasi dalam filter.',
  ],
  delivery: [
    'Pemberitahuan terkirim',
    'Episode dengan tanda terima awal yang sah dibagi episode yang memenuhi syarat pada keputusan kirim.',
  ],
  verified: [
    'Verifikasi dalam 24 jam',
    'Episode terverifikasi tanpa kontradiksi pada batas 24 jam dibagi seluruh episode yang mencapai batas tersebut.',
  ],
  residual: [
    'Layanan masih terganggu',
    'Episode residual saat ini dibagi episode terdampak dalam filter.',
  ],
  unknown: [
    'Pemulihan belum diketahui',
    'Episode berstatus unknown saat ini dibagi episode terdampak dalam filter.',
  ],
  confirmed: [
    'Konfirmasi pelanggan',
    'Episode dengan konfirmasi pulih eksplisit dibagi episode terdampak dalam filter.',
  ],
  eta: [
    'Kedatangan dalam jendela awal',
    'Kedatangan di dalam jendela pertama yang disetujui dibagi perintah kerja dengan jendela dan kedatangan terukur.',
  ],
  etaLatest: [
    'Kedatangan dalam jendela terbaru',
    'Kedatangan di dalam jendela terbaru dibagi perintah kerja dengan jendela dan kedatangan terukur.',
  ],
  firstUpdate: [
    'Waktu pembaruan berguna pertama',
    'Median dan p90 dari titik awal episode sampai pembaruan yang memenuhi definisi dan memiliki cap waktu.',
  ],
  firstUpdateP90: [
    'P90 pembaruan berguna pertama',
    'Persentil ke-90 dengan peringkat terdekat dari interval pembaruan yang memenuhi syarat.',
  ],
  firstUpdateCoverage: [
    'Cakupan waktu pembaruan pertama',
    'Episode dengan waktu pembaruan berguna yang sah dibagi seluruh episode terdampak.',
  ],
  firstUpdateEligibleCoverage: [
    'Cakupan waktu pada episode yang memenuhi syarat',
    'Episode dengan waktu pembaruan berguna yang sah dibagi keputusan kirim yang memenuhi syarat.',
  ],
  firstUpdateWithout: [
    'Episode tanpa pengukuran waktu pembaruan',
    'Episode terdampak tanpa pembaruan berguna dengan bukti waktu yang sesuai.',
  ],
  etaExcluded: [
    'Perintah kerja tanpa kedatangan pembanding',
    'Perintah kerja dengan kedatangan atau jendela pertama yang belum tercatat.',
  ],
  contradiction: [
    'Laporan bahwa kendala berlanjut',
    'Episode dengan kontradiksi pelanggan yang masih tercatat, terpisah dari konfirmasi positif.',
  ],
  repeat: [
    'Kontak manusia berulang',
    'Jumlah sesi tambahan setelah kontak manusia pertama dibagi episode dengan cakupan sesi dan jendela tujuh hari matang.',
  ],
  wrong: [
    'Pengiriman ke layanan yang salah',
    'Tanda terima awal terkirim ke layanan selain pemilik episode.',
  ],
  duplicate: [
    'Tanda terima ganda',
    'Tanda terima awal terkirim melebihi satu per episode.',
  ],
  falseClosure: [
    'Penutupan tanpa bukti',
    'Transisi pertama menuju tertutup tanpa verifikasi yang memenuhi syarat atau saat ada kontradiksi.',
  ],
  missed: [
    'Pembaruan memenuhi syarat yang belum terkirim',
    'Keputusan kirim yang memenuhi syarat tanpa tanda terima sah.',
  ],
  blocked: [
    'Perintah diblokir',
    'Percobaan yang diblokir dan tercatat dalam audit.',
  ],
  orders: [
    'Perintah kerja',
    'Perintah kerja unik yang tercatat dalam cakupan filter.',
  ],
} as const;
type Metric = keyof typeof dictionary;

export function businessSnapshot(run: Run, filter: ScenarioFilter = {}) {
  const selection = selectScenario(run, filter);
  const { cohort, notices, orders, mature, matureWindows, events } = selection;
  const summary = summarizeScenario(selection);
  const timing = measureFirstUsefulUpdate(selection, run.scenarioId);
  const arrivals = arrivalPerformance(orders);
  const received = events.flatMap((event) =>
    event.type === 'notification' && event.notification.state === 'delivered'
      ? [event]
      : [],
  );
  const episodes = new Map(cohort.map((item) => [item.id, item]));
  const fullHistory = new Map<
    string,
    { verifiedAt?: string; contradiction: boolean; closedAt?: string }
  >();
  const falseClosures = [];
  const closedInScope = new Set(events.map((event) => event.eventId));
  for (const event of run.events) {
    if (event.type !== 'episode') continue;
    const previous = fullHistory.get(event.episode.id);
    if (
      event.episode.closedAt &&
      !previous?.closedAt &&
      closedInScope.has(event.eventId) &&
      (!previous?.verifiedAt ||
        previous.contradiction ||
        event.episode.contradiction ||
        event.episode.recovery !== 'verified')
    )
      falseClosures.push(event.eventId);
    fullHistory.set(event.episode.id, event.episode);
  }
  const knownEpisodeIds = new Set<string>();
  const wrong: string[] = [];
  const duplicate: string[] = [];
  for (const event of received) {
    if (
      episodes.get(event.notification.episodeId)?.serviceId !==
      event.notification.serviceId
    )
      wrong.push(event.eventId);
    if (knownEpisodeIds.has(event.notification.episodeId))
      duplicate.push(event.eventId);
    knownEpisodeIds.add(event.notification.episodeId);
  }
  const episodeEvents = events
    .filter((event) => event.type === 'episode')
    .map((event) => event.eventId);
  const noticeEvents = events
    .filter((event) => event.type === 'notification')
    .map((event) => event.eventId);
  const cohortSize = cohort.length;
  const metric = (
    id: Metric,
    numerator: number | null,
    denominator: number | null,
    unit: string,
    evidence: string[] = [],
    unavailable: string | null = null,
    window = 'Snapshot hingga jam sesi',
    maturity = 'Snapshot',
  ) => ({
    id,
    version: 1,
    label: dictionary[id][0],
    formula: dictionary[id][1],
    numerator,
    denominator,
    unit,
    value:
      unit === 'ratio'
        ? numerator !== null && denominator
          ? numerator / denominator
          : null
        : numerator,
    evidence,
    unavailable,
    window,
    maturity,
  });
  const maturityReason = cohortSize
    ? 'Belum matang: tunggu 24 jam setelah area dinyatakan pulih.'
    : 'Tidak ada episode dalam cakupan.';
  const metrics = [
    metric(
      'affected',
      summary.affected,
      summary.active,
      'layanan',
      episodeEvents,
    ),
    metric(
      'delivery',
      summary.delivered,
      summary.eligible,
      'ratio',
      noticeEvents,
      summary.eligible
        ? null
        : 'Belum ada keputusan kirim yang memenuhi syarat.',
    ),
    metric(
      'verified',
      mature.filter((item) => item.recovery === 'verified').length,
      mature.length,
      'ratio',
      events.flatMap((event) =>
        event.type === 'episode' &&
        matureWindows.some(
          (window) =>
            event.episode.incidentId === window.incidentId &&
            event.at <= window.cutoff,
        )
          ? [event.eventId]
          : [],
      ),
      mature.length ? null : maturityReason,
      '24 jam setelah pemulihan setiap area',
      mature.length
        ? `${mature.length} dari ${cohortSize} episode matang`
        : 'Belum matang',
    ),
    metric('residual', summary.residual, cohortSize, 'ratio', episodeEvents),
    metric('unknown', summary.unknown, cohortSize, 'ratio', episodeEvents),
    metric(
      'confirmed',
      summary.customerConfirmed,
      cohortSize,
      'ratio',
      episodeEvents,
    ),
    metric(
      'eta',
      arrivals.first,
      arrivals.timed,
      'ratio',
      arrivals.evidence,
      arrivals.timed
        ? null
        : 'Belum ada kedatangan dengan jendela yang disetujui.',
    ),
    metric(
      'etaLatest',
      arrivals.latest,
      arrivals.timed,
      'ratio',
      arrivals.evidence,
    ),
    metric(
      'firstUpdate',
      timing.median,
      timing.samples,
      'menit',
      timing.evidence,
      timing.median === null
        ? 'Tidak ada pembaruan berguna dengan bukti waktu dalam cakupan ini.'
        : null,
      timing.window,
    ),
    metric(
      'firstUpdateP90',
      timing.p90,
      timing.samples,
      'menit',
      timing.evidence,
      timing.p90 === null
        ? 'Tidak ada pembaruan berguna dengan bukti waktu dalam cakupan ini.'
        : null,
      timing.window,
    ),
    metric(
      'firstUpdateCoverage',
      timing.samples,
      timing.affected,
      'ratio',
      timing.evidence,
      null,
      timing.window,
    ),
    metric(
      'firstUpdateEligibleCoverage',
      timing.samples,
      timing.eligible,
      'ratio',
      timing.evidence,
      null,
      timing.window,
    ),
    metric(
      'firstUpdateWithout',
      timing.without,
      timing.affected,
      'episode',
      timing.evidence,
      null,
      timing.window,
    ),
    metric(
      'etaExcluded',
      arrivals.withoutComparableArrival,
      orders.length,
      'perintah kerja',
      orders.map((item) => item.id),
    ),
    metric(
      'contradiction',
      cohort.filter((item) => item.contradiction).length,
      cohortSize,
      'episode',
      episodeEvents,
    ),
    metric(
      'repeat',
      null,
      null,
      'sesi',
      [],
      'Fixture belum mencatat sesi kontak manusia dengan cakupan tujuh hari.',
      '7 hari setelah episode dibuka',
      'Belum tersedia',
    ),
    metric('wrong', wrong.length, null, 'kejadian', wrong),
    metric('duplicate', duplicate.length, null, 'kejadian', duplicate),
    metric(
      'falseClosure',
      falseClosures.length,
      null,
      'kejadian',
      falseClosures,
    ),
    metric(
      'missed',
      summary.eligible - summary.delivered,
      summary.eligible,
      'episode',
      noticeEvents,
    ),
    metric(
      'blocked',
      events.filter(
        (item) =>
          item.type === 'blocked' || item.type === 'support-update-suppressed',
      ).length,
      null,
      'kejadian',
      events
        .filter(
          (item) =>
            item.type === 'blocked' ||
            item.type === 'support-update-suppressed',
        )
        .map((item) => item.eventId),
    ),
    metric(
      'orders',
      summary.workOrders,
      null,
      'perintah kerja',
      orders.map((item) => item.id),
    ),
  ];
  return {
    runId: run.id,
    scenarioId: run.scenarioId,
    ...(run.variant ? { variant: run.variant } : {}),
    fixtureVersion: run.fixture.fixtureVersion,
    sourceKind: 'SYNTHETIC_SIMULATION' as const,
    asOf: run.at,
    filter,
    summary,
    metrics,
    episodeIds: cohort.map((item) => item.id),
    events,
    recovery: {
      pending:
        cohortSize - summary.verified - summary.residual - summary.unknown,
      verified: summary.verified,
      residual: summary.residual,
      unknown: summary.unknown,
      total: cohortSize,
    },
    journey: {
      affected: cohortSize,
      evaluated: notices.length,
      eligible: summary.eligible,
      delivered: summary.delivered,
      suppressed: summary.suppressed,
    },
    cutoffs: matureWindows.map(({ incidentId, restoredAt, cutoff }) => ({
      incidentId,
      restoredAt,
      cutoff,
    })),
    timing,
    arrivals,
  };
}

// Shared product values for the audit comparison. The CLI independently counts event history.
export function reconciliationValues(
  snapshot: ReturnType<typeof businessSnapshot>,
) {
  const byId = (id: Metric) =>
    snapshot.metrics.find((row) => row.id === id)?.value ?? null;
  return {
    ...snapshot.summary,
    firstUpdateMedian: byId('firstUpdate'),
    firstUpdateP90: byId('firstUpdateP90'),
    firstUpdateSamples: snapshot.timing.samples,
    firstUpdateWithout: byId('firstUpdateWithout'),
    wrongAccount: byId('wrong'),
    duplicates: byId('duplicate'),
    falseClosures: byId('falseClosure'),
  };
}
