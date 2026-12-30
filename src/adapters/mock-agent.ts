import { z } from 'zod';
import { project } from '../domain/events.ts';
import type { Run } from '../domain/events.ts';
import {
  localExplanations,
  networkExplanations,
} from '../domain/lifecycle-contract.ts';
import kbInput from '../data/kb.v1.json' with { type: 'json' };

const knowledgeSchema = z.strictObject({
  fixtureVersion: z.literal('mora-plus-fixture-v1'),
  sourceKind: z.literal('SYNTHETIC_SIMULATION'),
  entries: z
    .array(
      z.strictObject({
        id: z.string().min(1),
        causeCode: z.literal('AREA_LINK'),
        version: z.number().int().positive(),
        approvedAt: z.iso.datetime(),
        approvalScope: z.literal('scenario-only'),
        explanation: z.string().min(1),
        allowedActions: z.array(z.enum(['CHECK_STATUS', 'REQUEST_HANDOFF'])),
        escalationRule: z.string().min(1),
      }),
    )
    .length(1),
});
export const mockKnowledge = knowledgeSchema.parse(kbInput);

export function projectCustomerFacts(
  run: Run,
  serviceId: string,
  verified: boolean,
  episodeId: string,
) {
  if (!verified) return null;
  const state = project(run.events);
  const episode = state.episodes.get(episodeId);
  if (episode?.serviceId !== serviceId) return null;
  const incident = episode.incidentId
    ? state.incidents.get(episode.incidentId)
    : undefined;
  const knowledge = mockKnowledge.entries.find(
    (entry) => entry.approvedAt <= run.at,
  );
  const order = [...state.orders.values()].find(
    (item) => item.episodeId === episode.id && item.status === 'assigned',
  );
  const window = order?.windows.at(-1);
  const candidate = [...state.incidents.values()].some(
    (item) =>
      item.status === 'candidate' && item.evidenceServices?.includes(serviceId),
  );
  return {
    candidate,
    restoredAt: incident?.restoredAt ?? null,
    closed: Boolean(episode.closedAt),
    contradiction: episode.contradiction,
    customerConfirmed: Boolean(episode.customerConfirmedAt),
    handoff: state.handoffs.has(episode.id),
    caseRef: episode.id,
    asOf: run.at,
    sourceKind: 'SYNTHETIC_SIMULATION' as const,
    status: episode.recovery,
    incidentStatus: incident?.status ?? null,
    explanation: incident?.origin
      ? networkExplanations[incident.origin]
      : !run.variant && incident?.status === 'confirmed' && knowledge
        ? knowledge.explanation
        : episode.origin
          ? localExplanations[episode.origin]
          : null,
    knowledgeId:
      incident?.origin || episode.origin
        ? (run.variant ?? null)
        : !run.variant && incident?.status === 'confirmed'
          ? (knowledge?.id ?? null)
          : null,
    arrivalWindow:
      window && window.approvedAt <= run.at && window.end >= run.at
        ? { start: window.start, end: window.end }
        : null,
  };
}

export type FactsProjection = ReturnType<typeof projectCustomerFacts>;

export interface AgentRequest {
  intent:
    | 'CHECK_STATUS'
    | 'DIAGNOSIS'
    | 'ARRIVAL_WINDOW'
    | 'REQUEST_HANDOFF'
    | 'UNSUPPORTED';
  facts: FactsProjection;
  verified?: boolean;
  language?: 'id-ID';
  preference?: 'concise' | 'detail';
  urgent?: boolean;
}

export interface AgentResponse {
  simulated: true;
  provider: 'Mora+ deterministic simulator';
  text: string;
  action: 'REQUEST_HANDOFF' | null;
  sourceRefs: string[];
}

export const noVerifiedAnswer =
  'Kami belum memiliki informasi terverifikasi untuk menjawab itu. Saya dapat membantu mengecek status atau menghubungkan Anda dengan petugas.';

function statusAnswer(facts: NonNullable<FactsProjection>) {
  if (facts.contradiction || facts.status === 'residual')
    return 'Layanan Anda masih mengalami kendala. Pemeriksaan individual dilanjutkan melalui kasus Anda.';
  if (facts.status === 'verified')
    return facts.closed
      ? 'Kasus ditutup setelah pemulihan layanan terverifikasi.'
      : 'Pemulihan layanan terverifikasi berdasarkan pemeriksaan jaringan.';
  if (facts.status === 'unknown')
    return 'Kami belum memiliki bukti yang cukup untuk memverifikasi pemulihan layanan Anda.';
  if (facts.restoredAt)
    return 'Gangguan area telah dinyatakan pulih. Pemeriksaan individual masih berjalan. Apakah koneksi Anda sudah kembali normal?';
  if (facts.candidate)
    return 'Laporan sedang ditinjau. Saat ini belum ada konfirmasi gangguan area.';
  if (facts.incidentStatus === 'confirmed')
    return (
      facts.explanation ??
      'Gangguan area terkonfirmasi. Penyebabnya masih diperiksa.'
    );
  return (
    facts.explanation ?? 'Kasus tercatat. Pemeriksaan layanan masih berjalan.'
  );
}

export function answerMockAgent({
  intent,
  facts,
  verified = Boolean(facts),
  preference,
  urgent,
}: AgentRequest): AgentResponse {
  let text: string;
  if (!verified)
    text = 'Verifikasi layanan demo sebelum membuka informasi kasus.';
  else if (intent === 'UNSUPPORTED') text = noVerifiedAnswer;
  else if (intent === 'ARRIVAL_WINDOW') {
    text =
      (facts?.arrivalWindow
        ? 'Jadwal kedatangan teknisi yang disetujui tersedia di detail kasus. '
        : '') + 'Saat ini belum ada estimasi pemulihan yang terkonfirmasi.';
  } else if (intent === 'REQUEST_HANDOFF') {
    text = facts?.handoff
      ? 'Permintaan diteruskan ke petugas simulasi dengan riwayat kasus.'
      : 'Petugas simulasi dapat menerima riwayat kasus Anda.';
  } else if (intent === 'DIAGNOSIS') {
    text = facts?.explanation ?? noVerifiedAnswer;
  } else {
    text = facts
      ? statusAnswer(facts)
      : 'Tidak ada kasus aktif pada layanan demo ini.';
  }
  const usesFacts = verified && facts && intent !== 'UNSUPPORTED';
  return {
    simulated: true,
    provider: 'Mora+ deterministic simulator',
    text:
      (urgent && verified ? 'Kami memahami situasi ini mendesak. ' : '') +
      text +
      (usesFacts && preference === 'detail'
        ? ' Buka detail kasus untuk melihat waktu dan sumber pembaruan.'
        : ''),
    action: verified && intent === 'REQUEST_HANDOFF' ? 'REQUEST_HANDOFF' : null,
    sourceRefs: usesFacts
      ? [
          facts.caseRef,
          ...(facts.knowledgeId &&
          (intent === 'CHECK_STATUS' || intent === 'DIAGNOSIS')
            ? [facts.knowledgeId]
            : []),
        ]
      : [],
  };
}
