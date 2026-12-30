import { demoBilling, demoCustomers, demoPlans } from '../data/lifecycle.v1.ts';
import { project } from './events.ts';
import type { Change, Run } from './events.ts';
import type { Command } from './commands.ts';
import type {
  CommercialChange,
  OfferKind,
  PackageId,
} from './lifecycle-contract.ts';

const hour = 3_600_000;
export const invoicePhase = (at: string) =>
  at > demoBilling.dueAt ? 'overdue' : 'upcoming';

export function commercialAccount(run: Run, serviceId: string) {
  const customer = Object.values(demoCustomers).find(
    (row) => row.serviceId === serviceId,
  );
  if (!run.variant || !customer) return null;
  const history = run.events.filter(
    (event) => event.type === 'commercial' && event.serviceId === serviceId,
  );
  const changes = history.flatMap((event) =>
    event.type === 'commercial' ? [event.commercial] : [],
  );
  const offer = (kind: OfferKind) =>
    changes.findLast(
      (change) => change.kind === 'offer' && change.offer === kind,
    ) as Extract<CommercialChange, { kind: 'offer' }> | undefined;
  const upgrade = offer('upgrade');
  const plan: PackageId =
    upgrade?.status === 'accepted'
      ? (upgrade.packageId ?? 'fiber-200')
      : 'fiber-100';
  const state = project(run.events);
  const episodes = [...state.episodes.values()].filter(
    (row) => row.serviceId === serviceId,
  );
  const active = episodes.some(
    (episode) => !episode.closedAt || episode.contradiction,
  );
  const recovered = episodes.some(
    (episode) =>
      episode.closedAt && episode.verifiedAt && episode.customerConfirmedAt,
  );
  const usage =
    state.preferences.get(serviceId)?.usage ??
    run.fixture.preferences.find((row) => row.serviceId === serviceId)?.usage;
  const nextPlan: PackageId | null =
    plan === 'fiber-100' &&
    (usage === 'WFH' || usage === 'gaming' || usage === 'streaming')
      ? 'fiber-200'
      : null;
  const marketing =
    customer.marketing &&
    !changes.some((change) => change.kind === 'marketing-opt-out');
  const payment = changes.findLast((change) =>
    ['payment-pending', 'payment-canceled', 'paid'].includes(change.kind),
  );
  return {
    plan,
    usage,
    nextPlan,
    marketing,
    active,
    recovered,
    invoice: {
      id: `INV-DEC-${serviceId}`,
      dueAt: demoBilling.dueAt,
      amount: demoPlans['fiber-100'].monthly,
      status: payment?.kind === 'paid' ? 'paid' : invoicePhase(run.at),
      pending: payment?.kind === 'payment-pending',
      reminded: changes.some((change) => change.kind === 'reminder'),
    },
    offer,
    lastMarketingAt: history.findLast(
      (event) =>
        event.type === 'commercial' &&
        event.commercial.kind === 'offer' &&
        event.commercial.proactive &&
        event.commercial.status === 'offered',
    )?.at,
  };
}

type CommercialCommand = Extract<
  Command,
  {
    type:
      | 'billing-reminder'
      | 'billing-action'
      | 'present-offer'
      | 'offer-action'
      | 'marketing-opt-out';
  }
>;

export function decideCommercial(
  run: Run,
  cmd: CommercialCommand,
  utilityEligible: boolean,
): Change[] {
  const account = commercialAccount({ ...run, at: cmd.at }, cmd.serviceId);
  const blocked = (reason: string): Change[] => [{ type: 'blocked', reason }];
  if (!account || ('verified' in cmd && !cmd.verified))
    return blocked('identity-unverified');
  const emit = (commercial: CommercialChange): Change[] => [
    { type: 'commercial', serviceId: cmd.serviceId, commercial },
  ];
  const suppress = (purpose: 'utility' | 'marketing', reason: string) =>
    emit({ kind: 'suppressed', purpose, reason });
  const invoiceId = account.invoice.id;
  if (cmd.type === 'marketing-opt-out')
    return account.marketing
      ? emit({ kind: 'marketing-opt-out' })
      : blocked('marketing-disabled');
  if (cmd.type === 'billing-reminder') {
    if (!utilityEligible)
      return suppress('utility', 'notification-consent-required');
    if (account.invoice.status === 'paid')
      return suppress('utility', 'invoice-paid');
    if (account.invoice.reminded)
      return suppress('utility', 'duplicate-invoice-reminder');
    if (
      account.invoice.status !== cmd.timing ||
      (cmd.timing === 'upcoming' &&
        Date.parse(account.invoice.dueAt) - Date.parse(cmd.at) > 72 * hour)
    )
      return suppress('utility', 'outside-reminder-window');
    return emit({ kind: 'reminder', invoiceId, timing: cmd.timing });
  }
  if (cmd.type === 'billing-action') {
    if (cmd.action === 'view')
      return emit({ kind: 'invoice-viewed', invoiceId });
    if (account.invoice.status === 'paid') return blocked('invoice-paid');
    if (cmd.action === 'simulate')
      return account.invoice.pending
        ? blocked('payment-already-pending')
        : emit({ kind: 'payment-pending', invoiceId });
    if (!account.invoice.pending)
      return blocked('payment-confirmation-required');
    return emit({
      kind: cmd.action === 'confirm' ? 'paid' : 'payment-canceled',
      invoiceId,
    });
  }
  const current = account.offer(cmd.offer);
  if (
    cmd.type === 'offer-action' &&
    cmd.action === 'decline' &&
    (current?.status === 'offered' || current?.status === 'confirming')
  )
    return emit({
      ...current,
      kind: 'offer',
      status: 'declined',
      proactive: false,
    });
  const eligibility = !account.marketing
    ? 'marketing-consent-required'
    : account.active
      ? 'unresolved-service-case'
      : cmd.offer === 'loyalty' && !account.recovered
        ? 'verified-closed-journey-required'
        : cmd.offer === 'upgrade' && !account.nextPlan
          ? 'no-relevant-upgrade'
          : null;
  if (eligibility) return suppress('marketing', eligibility);
  if (cmd.type === 'present-offer') {
    if (current) return suppress('marketing', 'offer-already-presented');
    if (
      cmd.proactive &&
      account.lastMarketingAt &&
      Date.parse(cmd.at) - Date.parse(account.lastMarketingAt) < 24 * hour
    )
      return suppress('marketing', 'marketing-frequency-cap');
    return emit({
      kind: 'offer',
      offer: cmd.offer,
      status: 'offered',
      proactive: cmd.proactive,
      ...(cmd.offer === 'upgrade' &&
      account.nextPlan &&
      (account.usage === 'WFH' ||
        account.usage === 'gaming' ||
        account.usage === 'streaming')
        ? { packageId: account.nextPlan, usage: account.usage }
        : {}),
    });
  }
  if (
    !current ||
    (cmd.action === 'accept'
      ? current.status !== 'offered'
      : current.status !== 'confirming')
  )
    return blocked('offer-confirmation-required');
  if (cmd.offer === 'upgrade' && current.usage !== account.usage)
    return blocked('offer-usage-changed');
  return emit({
    ...current,
    kind: 'offer',
    proactive: false,
    status:
      cmd.action === 'accept'
        ? 'confirming'
        : cmd.action === 'confirm'
          ? 'accepted'
          : 'offered',
  });
}

export function summarizeCommercial(run: Run) {
  const events = run.events.flatMap((event) =>
    event.type === 'commercial' ? [event.commercial] : [],
  );
  return {
    reminders: events.filter((event) => event.kind === 'reminder').length,
    payments: events.filter((event) => event.kind === 'paid').length,
    upgrades: events.filter(
      (event) =>
        event.kind === 'offer' &&
        event.offer === 'upgrade' &&
        event.status === 'accepted',
    ).length,
    rewards: events.filter(
      (event) =>
        event.kind === 'offer' &&
        event.offer === 'loyalty' &&
        event.status === 'accepted',
    ).length,
    suppressed: events.filter((event) => event.kind === 'suppressed').length,
  };
}
