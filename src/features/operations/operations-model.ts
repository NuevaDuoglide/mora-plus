import type { Run } from '../../domain/events';
import type { OperatorAction } from '../customer/session';

export const atOffset = (at: string, minutes: number) =>
  new Date(Date.parse(at) + minutes * 60_000).toISOString();

export const incidentLabels = {
  candidate: 'Menunggu review NOC',
  confirmed: 'Gangguan terkonfirmasi',
  rejected: 'Kandidat ditolak',
  restored: 'Area dinyatakan pulih',
};
export const orderLabels = {
  requested: 'Pemeriksaan diminta',
  assigned: 'Teknisi ditugaskan',
  arrived: 'Teknisi tiba',
  checked: 'Pemeriksaan selesai',
};
export const healthLabels = {
  HEALTHY: 'Sehat',
  DEGRADED: 'Terganggu',
  UNKNOWN: 'Belum diketahui',
} as const;

const blockedText: Record<string, string> = {
  'closure-gate': 'Kasus masih memerlukan verifikasi pemulihan.',
  'fresh-verification-required':
    'Penutupan memerlukan bukti terbaru yang memenuhi syarat.',
  'wrong-account': 'Pemberitahuan diblokir karena layanan tujuan berbeda.',
  'duplicate-notification': 'Pemberitahuan awal sudah diproses.',
  'duplicate-support-update': 'Pembaruan petugas sudah diproses.',
  'restoration-required': 'Verifikasi menunggu pemulihan area.',
  'invalid-evidence-time-or-scope':
    'Waktu atau cakupan bukti tidak memenuhi syarat.',
};
export function operationResult(run: Run | null) {
  const event = run?.events.at(-1);
  if (!event) return 'Perintah tidak dapat diproses dalam sesi ini.';
  if (event.type === 'blocked')
    return (
      blockedText[event.reason] ??
      'Perintah tidak memenuhi persyaratan status saat ini.'
    );
  if (
    event.type === 'support-update-suppressed' ||
    (event.type === 'notification' && event.notification.state === 'suppressed')
  )
    return 'Pembaruan tidak dikirim karena persetujuan proaktif tidak tersedia.';
  return 'Pembaruan simulasi tercatat.';
}

export type Operate = (action: OperatorAction, at?: string) => void;
