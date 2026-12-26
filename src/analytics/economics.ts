import { z } from 'zod';

export const parameters = {
  services: { label: 'Layanan yang dicakup', cap: 1_000_000, step: 1 },
  episodeRate: {
    label: 'Episode per 1.000 layanan per bulan',
    cap: 1_000,
    step: 1,
  },
  humanSessions: { label: 'Kontak berulang per episode', cap: 20, step: 0.01 },
  avoidableContact: {
    label: 'Fraksi kontak yang dapat dihindari',
    cap: 1,
    step: 0.01,
  },
  contactCost: {
    label: 'Biaya marginal per kontak (Rp)',
    cap: 10_000_000,
    step: 1,
  },
  dispatchRate: { label: 'Kunjungan awal per episode', cap: 20, step: 0.01 },
  avoidableDispatch: {
    label: 'Fraksi kunjungan yang dapat dihindari',
    cap: 1,
    step: 0.01,
  },
  dispatchCost: {
    label: 'Biaya marginal per kunjungan (Rp)',
    cap: 10_000_000,
    step: 1,
  },
  aiReplies: { label: 'Balasan AI berbayar per episode', cap: 30, step: 0.01 },
  replyCost: {
    label: 'Asumsi biaya per balasan AI (Rp)',
    cap: 100_000,
    step: 0.01,
  },
  utilityMessages: {
    label: 'Pesan utilitas berbayar terpisah per episode',
    cap: 30,
    step: 0.01,
  },
  utilityCost: {
    label: 'Biaya per pesan utilitas (Rp)',
    cap: 100_000,
    step: 0.01,
  },
  fixed: {
    label: 'Biaya operasional tetap per bulan (Rp)',
    cap: 1_000_000_000,
    step: 1,
  },
};
type Parameter = keyof typeof parameters;
const keys = Object.keys(parameters) as Parameter[];
const shape = Object.fromEntries(
  keys.map((key) => {
    const range = z.number().finite().min(0).max(parameters[key].cap);
    return [key, key === 'services' ? range.int() : range];
  }),
) as Record<Parameter, z.ZodNumber>;
export const economicsSchema = z.strictObject(shape);
export type Assumptions = z.infer<typeof economicsSchema>;

const base: Assumptions = {
  services: 10_000,
  episodeRate: 40,
  humanSessions: 0.5,
  avoidableContact: 0.2,
  contactCost: 12_000,
  dispatchRate: 0.1,
  avoidableDispatch: 0.1,
  dispatchCost: 120_000,
  aiReplies: 2,
  replyCost: 742.5,
  utilityMessages: 2,
  utilityCost: 350,
  fixed: 1_000_000,
};
const scale = { ...base, services: 100_000, fixed: 3_000_000 };
export const presets = [
  { id: 'pilot-base', name: 'Pilot dasar', assumptions: base },
  {
    id: 'pilot-lower-ai',
    name: 'Pilot dengan lebih sedikit balasan AI',
    assumptions: { ...base, aiReplies: 0.5 },
  },
  { id: 'scale-base', name: 'Skala dasar', assumptions: scale },
  {
    id: 'scale-lower-ai',
    name: 'Skala dengan lebih sedikit balasan AI',
    assumptions: { ...scale, aiReplies: 0.5 },
  },
  {
    id: 'stress',
    name: 'Skenario tekanan biaya',
    assumptions: { ...scale, aiReplies: 3 },
  },
] as const;
export const assumptionKeys = keys;
export function calculateEconomics(input: unknown) {
  const values = economicsSchema.safeParse(input);
  if (!values.success) return null;
  const a = values.data;
  const episodes = (a.services * a.episodeRate) / 1_000;
  const contactUnit = a.humanSessions * a.avoidableContact * a.contactCost;
  const dispatchUnit = a.dispatchRate * a.avoidableDispatch * a.dispatchCost;
  const avoidedContacts = episodes * a.humanSessions * a.avoidableContact;
  const avoidedDispatches = episodes * a.dispatchRate * a.avoidableDispatch;
  const gross = episodes * (contactUnit + dispatchUnit);
  const aiUnit = a.aiReplies * a.replyCost;
  const utilityUnit = a.utilityMessages * a.utilityCost;
  const ai = episodes * aiUnit;
  const utility = episodes * utilityUnit;
  const cost = ai + utility + a.fixed;
  const net = gross - cost;
  const grossPerEpisode = episodes ? gross / episodes : null;
  const contribution =
    grossPerEpisode === null ? null : grossPerEpisode - aiUnit - utilityUnit;
  return {
    episodes,
    avoidedContacts,
    avoidedDispatches,
    gross,
    ai,
    utility,
    fixed: a.fixed,
    cost,
    net,
    roi: cost > 0 ? net / cost : null,
    grossPerEpisode,
    variablePerEpisode: aiUnit + utilityUnit,
    contribution,
    breakEven:
      contribution !== null && contribution > 0
        ? Math.ceil(a.fixed / contribution)
        : null,
  };
}
