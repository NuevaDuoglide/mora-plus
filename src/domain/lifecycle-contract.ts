export const lifecycleVersion = 'mora-plus-lifecycle-v1';
export const networkOrigins = [
  'core',
  'aggregation',
  'optical',
  'performance',
  'maintenance',
] as const;
export const localOrigins = ['unclassified', 'premises', 'wifi'] as const;
export type NetworkOrigin = (typeof networkOrigins)[number];
export type LocalOrigin = (typeof localOrigins)[number];

export const originLabels = {
  core: 'Jaringan inti',
  aggregation: 'Agregasi / uplink',
  optical: 'Akses optik / serat',
  performance: 'Penurunan kualitas jaringan',
  maintenance: 'Pemeliharaan terjadwal',
  premises: 'Modem / ONT pelanggan',
  wifi: 'Wi-Fi lokal',
  unclassified: 'Penyebab sedang diperiksa',
} satisfies Record<NetworkOrigin | LocalOrigin, string>;
export const networkExplanations = {
  core: 'Gangguan terkonfirmasi pada jaringan inti yang meneruskan koneksi internet di area Anda.',
  aggregation:
    'Sambungan yang menghubungkan jaringan di area Anda sedang mengalami penurunan kualitas.',
  optical:
    'Gangguan pada jalur serat optik yang melayani area Anda telah dikonfirmasi.',
  performance:
    'Tim jaringan mengonfirmasi keterlambatan dan kehilangan paket pada koneksi di area Anda.',
  maintenance:
    'Tim jaringan mengonfirmasi pekerjaan pemeliharaan terjadwal yang memengaruhi layanan di area Anda.',
} satisfies Record<NetworkOrigin, string>;
export const localExplanations = {
  unclassified: 'Penyebab kendala masih diperiksa.',
  premises:
    'Pemeriksaan simulasi menemukan kendala pada modem atau ONT di tempat Anda.',
  wifi: 'Pemeriksaan simulasi menemukan kendala pada jaringan Wi-Fi di tempat Anda.',
} satisfies Record<LocalOrigin, string>;

export const chatPrompts = {
  report: 'Internet saya mati',
  slow: 'Kenapa Wi-Fi saya lambat?',
  status: 'Apakah ada gangguan di daerah saya?',
  restoration: 'Kapan internet saya kembali normal?',
  eta: 'Kapan teknisi datang?',
  residual: 'Saya masih belum bisa internetan',
  recovered: 'Sudah pulih',
  billing: 'Cek tagihan saya',
  upgrade: 'Saya ingin upgrade paket',
  loyalty: 'Ada promo untuk pelanggan lama?',
  handoff: 'Saya ingin bicara dengan petugas',
} as const;
export const chatIntents = [
  'unsupported',
  ...(Object.keys(chatPrompts) as (keyof typeof chatPrompts)[]),
] as const;
export type ChatIntent = (typeof chatIntents)[number];

export const offerKinds = ['upgrade', 'loyalty'] as const;
export type OfferKind = (typeof offerKinds)[number];
export type OfferStatus = 'offered' | 'confirming' | 'accepted' | 'declined';
export type PackageId = 'fiber-100' | 'fiber-200';
export type CommercialChange =
  | { kind: 'reminder'; invoiceId: string; timing: 'upcoming' | 'overdue' }
  | {
      kind: 'invoice-viewed' | 'payment-pending' | 'payment-canceled' | 'paid';
      invoiceId: string;
    }
  | {
      kind: 'offer';
      offer: OfferKind;
      status: OfferStatus;
      proactive?: boolean;
      packageId?: PackageId;
      usage?: 'WFH' | 'gaming' | 'streaming';
    }
  | { kind: 'marketing-opt-out' }
  | { kind: 'suppressed'; purpose: 'utility' | 'marketing'; reason: string };
export type ServiceUpdate =
  | {
      kind:
        | 'area-restored'
        | 'residual'
        | 'verified'
        | 'closed'
        | 'assigned'
        | 'arrived'
        | 'support';
    }
  | { kind: 'arrival-window'; start: string; end: string; revised: boolean };
