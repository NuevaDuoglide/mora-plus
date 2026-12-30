import {
  lifecycleVersion,
  originLabels,
} from '../../domain/lifecycle-contract';
import type { NetworkOrigin } from '../../domain/lifecycle-contract';
import { demoBilling } from '../../data/lifecycle.v1';
import { commercialAccount } from '../../domain/commercial';
import { project } from '../../domain/events';
import type { Run } from '../../domain/events';
import type {
  OperatorAction,
  Persona,
  TimedOperation,
} from '../customer/session';
import { viewCustomer } from '../customer/customer-model';

export const categories = [
  'Gangguan jaringan',
  'Laporan pelanggan',
  'Pemulihan dan operasi',
  'Tagihan dan penawaran',
] as const;
type Category = (typeof categories)[number];

type Scenario = {
  name: string;
  category: Category;
  source: string;
  layer: string;
  eligibility: string;
  initial: string;
  trigger: string;
  experience: string;
  events: string;
  result: string;
  provenance: 'SYNTHETIC_SIMULATION';
  version: typeof lifecycleVersion;
};
type Details = Omit<Scenario, 'provenance' | 'version'>;
const scenario = (detail: Details): Scenario => ({
  ...detail,
  provenance: 'SYNTHETIC_SIMULATION',
  version: lifecycleVersion,
});
const network = (name: string, origin: NetworkOrigin) =>
  scenario({
    name,
    category: categories[0],
    source: 'NOC simulasi',
    layer: originLabels[origin],
    eligibility:
      'Layanan Zone A. Notifikasi mengikuti izin layanan tiap pelanggan.',
    initial:
      'Belum ada gangguan aktif di Zone A. Setiap varian jaringan dapat dipicu sekali per sesi.',
    trigger:
      'Konfirmasi kejadian dan proses pemberitahuan untuk layanan dalam cakupan.',
    experience:
      'Pemberitahuan gangguan di chat dan penjelasan penyebab yang dikonfirmasi.',
    events: 'incident, episode, notification',
    result:
      'Kejadian terkonfirmasi. Pemeriksaan per layanan masih menunggu pemulihan area.',
  });
const report = (name: string, layer: string, classified = false) =>
  scenario({
    name,
    category: categories[1],
    source: 'Pelanggan demo',
    layer,
    eligibility:
      'Pelanggan demo dengan identitas aktif. Diagnosis lokal membutuhkan kasus tanpa gangguan area.',
    initial: 'Layanan belum memiliki diagnosis ini.',
    trigger:
      'Catat laporan pelanggan' +
      (classified ? ' dan hasil diagnosis lokal.' : '.'),
    experience: classified
      ? 'Agen menjelaskan hasil pemeriksaan lokal saat status ditanyakan.'
      : 'Laporan diterima dan penyebab diperiksa.',
    events: classified
      ? 'report, episode (laporan dan diagnosis)'
      : 'report, episode',
    result: classified
      ? 'Kasus lokal dengan klasifikasi yang dicatat.'
      : 'Kasus terbuka, penyebab masih diperiksa.',
  });
function recovery(
  name: string,
  source: string,
  layer: string,
  initial: string,
  trigger: string,
  experience: string,
  events: string,
  result: string,
) {
  return scenario({
    name,
    source,
    layer,
    initial,
    trigger,
    experience,
    events,
    result,
    category: categories[2],
    eligibility:
      'Kasus aktif milik pelanggan demo. Notifikasi mengikuti izin layanan.',
  });
}
function commercial(
  name: string,
  source: string,
  layer: string,
  eligibility: string,
  initial: string,
  trigger: string,
  experience: string,
  events: string,
  result: string,
) {
  return scenario({
    name,
    source,
    layer,
    eligibility,
    initial,
    trigger,
    experience,
    events,
    result,
    category: categories[3],
  });
}
export const scenarioCatalog = {
  N01: network('Gangguan jaringan inti', 'core'),
  N02: network('Degradasi agregasi atau uplink', 'aggregation'),
  N03: network('Putus akses optik', 'optical'),
  N04: network('Latensi atau kehilangan paket', 'performance'),
  N05: network('Pemeliharaan terjadwal', 'maintenance'),
  C01: report('Laporan internet mati', 'Penyebab sedang diperiksa'),
  C02: report('Kendala modem atau ONT', 'Perangkat pelanggan', true),
  C03: report('Wi-Fi lokal lambat', 'Wi-Fi lokal', true),
  C04: scenario({
    name: 'Laporan dari tiga layanan',
    category: categories[1],
    source: 'Pelanggan demo dan telemetri NOC simulasi',
    layer: 'Zone A, penyebab dalam peninjauan',
    eligibility:
      'A01, A02 dan A03 adalah tiga layanan uji terpisah. Cakupan Zone A.',
    initial:
      'Zone A belum memiliki insiden. Ada sinyal penurunan kualitas yang baru.',
    trigger:
      'Masukkan tiga laporan, lalu tinjau kandidat dengan tombol persetujuan NOC.',
    experience:
      'Laporan diterima. Konfirmasi area dan pemberitahuan baru tersedia setelah persetujuan.',
    events:
      'observation, report, episode, incident, notification setelah persetujuan',
    result:
      'Satu kandidat menunggu keputusan NOC, kemudian satu gangguan terkonfirmasi bila disetujui.',
  }),
  R01: recovery(
    'Penugasan teknisi',
    'Tim teknisi simulasi',
    'Perintah kerja',
    'Kasus terbuka tanpa pemulihan terverifikasi.',
    'Buat atau gunakan perintah kerja aktif dan setujui jadwal awal.',
    'Penugasan dan jendela kedatangan muncul di chat.',
    'work-order, service-update',
    'Teknisi ditugaskan dengan jendela kedatangan pertama.',
  ),
  R02: recovery(
    'Perubahan jadwal kedatangan',
    'Tim teknisi simulasi',
    'Perintah kerja',
    'Teknisi sudah ditugaskan dan punya jadwal awal.',
    'Setujui revisi jadwal kedatangan.',
    'Pelanggan melihat jendela yang baru.',
    'work-order, service-update',
    'Jadwal terbaru tercatat bersama jadwal pertama.',
  ),
  R03: recovery(
    'Pemulihan area',
    'NOC simulasi',
    'Cakupan gangguan',
    'Ada gangguan area yang terkonfirmasi.',
    'Nyatakan area pulih.',
    'Chat mengabarkan pemulihan area dan pemeriksaan tiap layanan.',
    'incident, service-update',
    'Area pulih, verifikasi individual masih diperlukan.',
  ),
  R04: recovery(
    'Layanan masih terganggu',
    'Telemetri simulasi',
    'Pemeriksaan layanan',
    'Area pulih dan layanan terhubung ke kasus tersebut.',
    'Catat bukti layanan masih terganggu.',
    'Pelanggan menerima pembaruan pemeriksaan individual.',
    'observation, episode, service-update',
    'Kasus tetap terbuka dengan status gangguan tersisa.',
  ),
  R05: recovery(
    'Pemulihan individual terverifikasi',
    'Teknisi dan telemetri simulasi',
    'Pemeriksaan layanan',
    'Area pulih. Kasus lokal atau laporan kontradiktif memerlukan teknisi yang sudah ditugaskan.',
    'Periksa layanan dan, bila ditugaskan, catat kedatangan serta hasil inspeksi.',
    'Pelanggan dapat mengonfirmasi koneksi setelah verifikasi.',
    'work-order bila ada, observation, episode, service-update',
    'Bukti sehat terverifikasi. Penutupan memakai kebijakan verifikasi yang berlaku.',
  ),
  R06: recovery(
    'Eskalasi ke petugas',
    'Dukungan pelanggan simulasi',
    'Antrean dukungan',
    'Pelanggan demo dipilih.',
    'Teruskan riwayat kasus ke petugas.',
    'Chat menampilkan kartu serah terima.',
    'handoff, dan report / episode bila belum ada kasus',
    'Satu permintaan petugas terhubung ke kasus.',
  ),
  B01: commercial(
    'Pengingat sebelum jatuh tempo',
    'Penagihan simulasi',
    'Faktur',
    'Izin layanan aktif, faktur belum dibayar dan belum diingatkan.',
    'Faktur dalam tiga hari sebelum jatuh tempo.',
    'Kirim pengingat sebelum tenggat.',
    'Pelanggan dapat melihat ringkasan faktur.',
    'commercial.reminder atau suppressed',
    'Satu pengingat per faktur.',
  ),
  B02: commercial(
    'Tagihan lewat jatuh tempo',
    'Penagihan simulasi',
    'Faktur',
    'Izin layanan aktif, faktur belum dibayar dan belum diingatkan.',
    'Faktur fiktif masih terbuka.',
    'Majukan jam demo melewati tenggat dan proses pengingat.',
    'Tampilkan status lewat jatuh tempo.',
    'commercial.reminder atau suppressed',
    'Faktur tetap belum dibayar sampai konfirmasi pelanggan.',
  ),
  B03: commercial(
    'Selesaikan pembayaran simulasi',
    'Pelanggan demo',
    'Pembayaran fiktif',
    'Identitas aktif dan faktur belum dibayar.',
    'Faktur tersedia.',
    'Buka ringkasan, pilih simulasi pembayaran dan konfirmasi di chat.',
    'Pelanggan melihat bukti bayar simulasi.',
    'commercial.invoice-viewed, payment-pending, paid',
    'Lunas. Pengingat berikutnya diblokir.',
  ),
  B04: commercial(
    'Upgrade berdasarkan kebutuhan',
    'Katalog fiktif',
    'Langganan',
    'Izin promosi, kebutuhan yang cocok, dan tanpa kasus belum selesai.',
    'Paket dasar masih aktif.',
    'Evaluasi dan tawarkan paket berdasarkan penggunaan.',
    'Chat menampilkan paket, selisih harga dan konfirmasi aktivasi.',
    'commercial.offer atau suppressed',
    'Paket berubah setelah konfirmasi pelanggan.',
  ),
  B05: commercial(
    'Apresiasi pelanggan lama',
    'Retensi simulasi',
    'Hadiah loyalitas',
    'Izin promosi, batas frekuensi tersedia dan pemulihan terverifikasi dan dikonfirmasi.',
    'Kasus berhasil ditutup.',
    'Evaluasi dan tawarkan apresiasi fiktif.',
    'Chat menampilkan penawaran apresiasi.',
    'commercial.offer atau suppressed',
    'Pelanggan dapat menerima atau menolak apresiasi.',
  ),
} satisfies Record<string, Scenario>;

export type ScenarioKey = keyof typeof scenarioCatalog;
const origins = {
  N01: 'core',
  N02: 'aggregation',
  N03: 'optical',
  N04: 'performance',
  N05: 'maintenance',
} as const;
const plus = (at: string, minutes: number) =>
  new Date(Date.parse(at) + minutes * 60_000).toISOString();
type Plan = { steps: TimedOperation[]; reason?: string };
const halt = (reason: string): Plan => ({ steps: [], reason });

export function planScenario(
  id: ScenarioKey,
  run: Run,
  persona: Persona,
  verified: boolean,
): Plan {
  const at = plus(run.at, 1);
  const plan = (...actions: OperatorAction[]): Plan => ({
    steps: actions.map((action) => ({ action, at })),
  });
  if (id in origins) {
    return plan({
      type: 'confirm-area',
      node: 'PON-A',
      origin: origins[id as keyof typeof origins],
    });
  }
  if (id === 'C04') {
    const incidents = project(run.events).incidents;
    if ([...incidents.values()].some((incident) => incident.node === 'PON-A'))
      return halt(
        'Zone A sudah memiliki riwayat insiden. Mulai sesi baru untuk mengulang korelasi.',
      );
    return plan(
      { type: 'observe', node: 'PON-A', health: 'DEGRADED', observedAt: at },
      ...['A01', 'A02', 'A03'].map((serviceId): OperatorAction => ({
        type: 'report',
        serviceId,
        verified: true,
      })),
    );
  }
  if (!verified) return halt('Pilih nomor pelanggan demo terlebih dahulu.');
  const view = viewCustomer(run, persona, verified);
  const { episode, order, service } = view;
  if (!service) return halt('Layanan demo tidak tersedia.');
  const reportAction = {
    type: 'report',
    serviceId: persona,
    verified: true,
  } as const;
  const account = { serviceId: persona, verified: true } as const;
  if (id === 'C01' || id === 'C02' || id === 'C03') {
    if (id === 'C01') return plan(reportAction);
    if (episode?.incidentId && !episode.closedAt)
      return halt('Selesaikan kasus area sebelum menguji diagnosis lokal.');
    const diagnosis = {
      type: 'diagnose-local',
      serviceId: persona,
      origin: id === 'C02' ? 'premises' : 'wifi',
    } as const;
    return episode && !episode.closedAt
      ? plan(diagnosis)
      : plan(reportAction, diagnosis);
  }
  if (id === 'R06')
    return episode && !episode.closedAt
      ? plan({ type: 'customer-handoff', episodeId: episode.id, ...account })
      : plan({ ...reportAction, requestHandoff: true });
  if (id === 'B01' || id === 'B02') {
    return {
      steps: [
        {
          action: {
            type: 'billing-reminder',
            serviceId: persona,
            timing: id === 'B02' ? 'overdue' : 'upcoming',
          },
          at:
            id === 'B02' && at <= demoBilling.dueAt
              ? plus(demoBilling.dueAt, 1)
              : at,
        },
      ],
    };
  }
  if (id === 'B03')
    return plan({ type: 'billing-action', ...account, action: 'view' });
  if (id === 'B04' || id === 'B05')
    return plan({
      type: 'present-offer',
      ...account,
      offer: id === 'B04' ? 'upgrade' : 'loyalty',
      proactive: true,
    });
  if (!episode || episode.closedAt)
    return halt('Buka kasus layanan sebelum meneruskan pemulihan.');
  const incident = episode.incidentId
    ? project(run.events).incidents.get(episode.incidentId)
    : undefined;
  const episodeId = episode.id;
  if (id === 'R03')
    return incident?.status === 'confirmed'
      ? plan({ type: 'restore-area', incidentId: incident.id })
      : halt('Pilih layanan yang berada dalam gangguan area terkonfirmasi.');
  if (id === 'R01' || id === 'R02') {
    if (episode.recovery === 'verified')
      return halt('Layanan sudah terverifikasi pulih.');
    if (id === 'R02' && (order?.status !== 'assigned' || !order.windows.length))
      return halt('Tugaskan teknisi dan setujui jadwal awal terlebih dahulu.');
    if (id === 'R01' && order?.status === 'assigned' && order.windows.length)
      return halt(
        'Jadwal awal sudah disetujui. Gunakan R02 untuk mengubahnya.',
      );
    const active =
      order?.status === 'assigned' || order?.status === 'requested'
        ? order
        : undefined;
    if (order?.status === 'arrived') return halt('Teknisi sudah tiba.');
    const orderId = active?.id ?? `WO-${project(run.events).orders.size + 1}`;
    return plan(
      ...(!active ? [{ type: 'request-order', episodeId } as const] : []),
      ...(active?.status !== 'assigned'
        ? [{ type: 'assign-order', orderId } as const]
        : []),
      {
        type: 'approve-window',
        orderId,
        reason: active?.windows.length ? 'schedule-change' : 'initial',
        start: plus(at, id === 'R02' ? 180 : 120),
        end: plus(at, id === 'R02' ? 300 : 240),
      },
    );
  }
  if (episode.incidentId && !incident?.restoredAt)
    return halt('Simulasikan pemulihan area terlebih dahulu.');
  const observe = {
    type: 'observe',
    node: service.nodeId,
    serviceId: persona,
    observedAt: at,
  } as const;
  if (id === 'R04')
    return episode.incidentId
      ? plan(
          { ...observe, health: 'DEGRADED' },
          { type: 'verify-recovery', episodeId },
        )
      : halt('R04 membutuhkan kasus area yang sudah dipulihkan.');
  if (episode.recovery === 'verified')
    return halt(
      'Pemulihan sudah terverifikasi. Konfirmasikan koneksi di chat.',
    );
  if (
    (!episode.incidentId || episode.contradiction) &&
    order?.status !== 'assigned' &&
    order?.status !== 'arrived'
  )
    return halt('Gunakan R01 untuk menugaskan teknisi sebelum verifikasi ini.');
  const arrivalAt =
    order?.status === 'assigned' &&
    order.windows.at(-1)?.start &&
    order.windows.at(-1)!.start > at
      ? order.windows.at(-1)!.start
      : at;
  return {
    steps: [
      ...(order?.status === 'assigned'
        ? [
            {
              action: { type: 'arrive', orderId: order.id } as const,
              at: arrivalAt,
            },
          ]
        : []),
      ...(order?.status === 'assigned' || order?.status === 'arrived'
        ? [
            {
              action: {
                type: 'inspect',
                orderId: order.id,
                health: 'HEALTHY',
              } as const,
              at: arrivalAt,
            },
          ]
        : []),
      {
        action: { ...observe, health: 'HEALTHY', observedAt: arrivalAt },
        at: arrivalAt,
      },
      { action: { type: 'verify-recovery', episodeId }, at: arrivalAt },
    ],
  };
}

export function scenarioMessage(result: Run, previous: Run, persona: Persona) {
  const events = result.events.slice(previous.events.length);
  const last = events.at(-1);
  if (last?.type === 'blocked')
    return 'Tindakan ditahan oleh kebijakan simulasi. Lihat log audit.';
  const commercial = last?.type === 'commercial' ? last.commercial : null;
  if (commercial?.kind === 'suppressed')
    return 'Pesan ditahan oleh kebijakan pengiriman. Lihat bukti di log audit.';
  if (last?.type === 'episode' && last.episode.recovery === 'verified')
    return 'Pemulihan terverifikasi. Minta konfirmasi pelanggan di chat.';
  if (
    events.some(
      (event) =>
        event.type === 'incident' && event.incident.status === 'candidate',
    )
  )
    return 'Kandidat siap ditinjau NOC.';
  const notices = events.flatMap((event) =>
    event.type === 'notification' ? [event.notification] : [],
  );
  if (notices.length) {
    const delivered = notices.filter(
      (notice) => notice.state === 'delivered',
    ).length;
    return `${notices.length} terdampak · ${delivered} terkirim · ${notices.length - delivered} ditahan`;
  }
  if (commercialAccount(result, persona)?.invoice.pending)
    return 'Pembayaran menunggu konfirmasi di chat.';
  return 'Peristiwa dicatat pada sesi ini.';
}
