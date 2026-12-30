import { lifecycleVersion } from '../domain/lifecycle-contract.ts';

export const demoCustomers = {
  '000001': { serviceId: 'A01', label: 'Kerja dari rumah', marketing: true },
  '000002': { serviceId: 'A02', label: 'Bermain gim', marketing: true },
  '000026': { serviceId: 'A26', label: 'Gangguan tersisa', marketing: true },
  '000027': {
    serviceId: 'A27',
    label: 'Tanpa izin notifikasi',
    marketing: false,
  },
  '000029': {
    serviceId: 'A29',
    label: 'Pemulihan belum diketahui',
    marketing: false,
  },
  '000101': {
    serviceId: 'B01',
    label: 'Di luar area gangguan',
    marketing: true,
  },
} as const;

export const demoPlans = {
  'fiber-100': { name: 'Mora Fiber 100', speed: 100, monthly: 299_000 },
  'fiber-200': { name: 'Mora Fiber 200', speed: 200, monthly: 379_000 },
} as const;

export const demoBilling = {
  version: lifecycleVersion,
  sourceKind: 'SYNTHETIC_SIMULATION',
  dueAt: '2026-12-26T16:59:59.000Z',
  reward: 10_000,
} as const;

export const mask = (id: string) => `••••${id.slice(-2)}`;
