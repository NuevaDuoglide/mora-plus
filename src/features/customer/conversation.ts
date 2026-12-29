import { answerMockAgent } from '../../adapters/mock-agent';
import type { Intent, viewCustomer } from './customer-model';
import type { CustomerAction } from './session';
type View = ReturnType<typeof viewCustomer>;

export function getAction(
  intent: Intent,
  session: { persona: string; verified: boolean },
  view: View,
): CustomerAction | undefined {
  const account = { serviceId: session.persona, verified: session.verified };
  const proposedHandoff =
    intent === 'handoff' &&
    answerMockAgent({
      intent: 'REQUEST_HANDOFF',
      facts: view.facts,
      verified: session.verified,
    }).action === 'REQUEST_HANDOFF';
  if (intent === 'report' || (proposedHandoff && !view.episode))
    return { ...account, type: 'report', requestHandoff: intent === 'handoff' };
  if (!view.episode) return undefined;
  const target = { ...account, episodeId: view.episode.id };
  if (proposedHandoff) return { ...target, type: 'customer-handoff' };
  if (intent === 'recovered' || intent === 'residual')
    return {
      ...target,
      type: 'respond',
      response: intent === 'recovered' ? 'recovered' : 'problem-persists',
    };
}

const agentIntents = {
  unsupported: 'UNSUPPORTED',
  eta: 'ARRIVAL_WINDOW',
  handoff: 'REQUEST_HANDOFF',
  slow: 'DIAGNOSIS',
  status: 'CHECK_STATUS',
} as const;

export function reply(intent: Intent, view: View, accepted: boolean) {
  switch (intent) {
    case 'unsupported':
    case 'eta':
    case 'handoff':
    case 'slow':
    case 'status':
      return answerMockAgent({
        intent: agentIntents[intent],
        facts: view.facts,
        verified: Boolean(view.service),
        language: 'id-ID',
        preference: view.preference?.presentation,
      }).text;
    case 'restoration':
      return 'Saat ini belum ada estimasi pemulihan yang terkonfirmasi.';
    case 'billing':
    case 'upgrade':
    case 'loyalty':
      return 'Buka simulator WhatsApp untuk mengakses tagihan dan penawaran demo.';
    case 'report':
      return accepted
        ? 'Laporan diterima. ' + view.status + '.'
        : 'Laporan sebelumnya masih tercatat. Cek kasus untuk pembaruan.';
    case 'recovered':
      return view.episode?.customerConfirmedAt
        ? 'Konfirmasi Anda tercatat. Pemeriksaan jaringan memiliki status tersendiri.'
        : 'Belum ada kasus yang dapat menerima konfirmasi pemulihan.';
    case 'residual':
      return view.episode?.contradiction
        ? 'Kendala berlanjut tercatat. Pemeriksaan individual diteruskan melalui kasus Anda.'
        : 'Laporkan gangguan terlebih dahulu agar pemeriksaan dapat dicatat.';
  }
}
