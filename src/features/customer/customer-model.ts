import { projectCustomerFacts } from '../../adapters/mock-agent';
import { project } from '../../domain/events';
import type { Run } from '../../domain/events';
import { chatPrompts } from '../../domain/lifecycle-contract';
import type { ChatIntent } from '../../domain/lifecycle-contract';
import { notificationEligibility } from '../../domain/engine';

export const prompts = {
  report: 'Internet saya mati',
  slow: 'Kenapa lambat?',
  eta: 'Kapan pulih?',
  status: 'Cek tiket',
  handoff: 'Hubungkan ke petugas',
  recovered: 'Sudah pulih',
  residual: 'Masih bermasalah',
} as const;
export type Intent = ChatIntent;

const variants: Partial<Record<Intent, RegExp>> = {
  report:
    /^(?:internet|wifi|wi-fi|koneksi)(?: saya| rumah)? (?:mati|putus|tidak tersambung|tidak bisa dipakai)$/,
  slow: /^(?:kenapa|mengapa) (?:(?:internet|wifi|wi-fi|koneksi)(?: saya)? )?(?:lambat|lemot)$/,
  eta: /^(?:kapan (?:internet |gangguan )?(?:pulih|selesai)|ada jadwal teknisi)$/,
  billing: /^(?:lihat tagihan|berapa tagihan(?: saya)? bulan ini)$/,
  upgrade: /^(?:mau|ingin) upgrade(?: paket)?$/,
  loyalty: /^ada (?:promo|hadiah) pelanggan lama$/,
  status:
    /^(?:cek|lihat|bagaimana) (?:status |perkembangan )?(?:tiket|kasus|layanan)(?: saya)?$/,
  handoff:
    /^(?:hubungkan (?:saya )?ke petugas|saya (?:ingin|mau) bicara dengan petugas)$/,
  recovered:
    /^(?:(?:internet|koneksi)(?: saya)? )?(?:sudah pulih|sudah normal|sudah tersambung)$/,
  residual:
    /^(?:(?:internet|koneksi)(?: saya)? )?(?:masih bermasalah|masih putus|belum pulih)$/,
};
function normalize(value: string) {
  return value
    .toLocaleLowerCase('id-ID')
    .trim()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
}
export function interpret(value: string): { intent: Intent; urgent: boolean } {
  if (value.length > 160) return { intent: 'unsupported', urgent: false };
  const text = normalize(value);
  const urgent = /^(?:mendesak|darurat)[,: ]+/.test(text);
  const clean = text.replace(/^(?:mendesak|darurat)[,: ]+/, '');
  if (!clean) return { intent: 'unsupported', urgent };
  const match = Object.entries({
    ...chatPrompts,
    ...prompts,
    restoration: chatPrompts.restoration,
  }).find(
    ([intent, phrase]) =>
      normalize(phrase) === clean ||
      variants[intent as Intent]?.test(clean) ||
      normalize(chatPrompts[intent as keyof typeof chatPrompts] ?? '') ===
        clean,
  );
  return {
    intent: (match?.[0] as Intent | undefined) ?? 'unsupported',
    urgent,
  };
}

const time = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  dateStyle: 'medium',
  timeStyle: 'short',
});
export const wib = (timestamp: string) =>
  `${time.format(new Date(timestamp))} WIB`;
export const recoveryLabels = {
  pending: 'Pemeriksaan layanan berjalan',
  verified: 'Pemulihan layanan terverifikasi',
  residual: 'Layanan masih terganggu',
  unknown: 'Pemulihan belum diketahui',
} as const;

export function viewCustomer(
  run: Run,
  serviceId: string,
  verified: boolean,
  caseId?: string,
) {
  const state = project(run.events);
  const service = verified
    ? run.fixture.services.find((row) => row.serviceId === serviceId)
    : undefined;
  const history = [...state.episodes.values()].filter(
    (row) => row.serviceId === service?.serviceId,
  );
  const episode = caseId
    ? history.find((row) => row.id === caseId)
    : (history.findLast((row) => !row.closedAt) ?? history.at(-1));
  const facts = episode
    ? projectCustomerFacts(run, serviceId, verified, episode.id)
    : null;
  const receipt = episode ? state.notifications.get(episode.id) : undefined;
  const order = [...state.orders.values()].findLast(
    (item) => item.episodeId === episode?.id,
  );
  const handoff = episode ? state.handoffs.get(episode.id) : undefined;
  const pendingReview = [...state.incidents.values()].some(
    (incident) =>
      incident.status === 'candidate' &&
      incident.evidenceServices?.includes(serviceId),
  );
  const status = episode?.closedAt
    ? 'Kasus ditutup setelah verifikasi'
    : facts?.incidentStatus === 'confirmed' && episode?.recovery === 'pending'
      ? 'Gangguan area terkonfirmasi'
      : episode
        ? pendingReview
          ? 'Laporan sedang ditinjau'
          : recoveryLabels[episode.recovery]
        : 'Tidak ada kasus aktif pada layanan demo ini';
  return {
    service,
    episode,
    facts,
    history,
    receipt,
    order,
    handoff,
    status,
    preference: service
      ? (state.preferences.get(serviceId) ??
        run.fixture.preferences.find((row) => row.serviceId === serviceId))
      : undefined,
    optedIn: service
      ? notificationEligibility(run, state, serviceId) === 'eligible'
      : false,
  };
}
