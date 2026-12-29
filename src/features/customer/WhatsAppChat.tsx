import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { commercialAccount } from '../../domain/commercial';
import { chatPrompts } from '../../domain/lifecycle-contract';
import type { CommercialChange } from '../../domain/lifecycle-contract';
import type { ScenarioEvent } from '../../domain/events';
import { mask } from '../../data/lifecycle.v1';
import { interpret, viewCustomer, wib } from './customer-model';
import { getAction, reply } from './conversation';
import { CustomerIdentity } from './CustomerIdentity';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import {
  ProactiveNotification,
  HumanHandoffCard,
} from './ProactiveNotification';
import {
  BillingReminderCard,
  BillingSummary,
  ProductOfferCard,
} from './CommerceCards';
import type { CustomerAction, useCustomerSession } from './session';

type Session = ReturnType<typeof useCustomerSession>;
const date = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  dateStyle: 'full',
});
const suppressedReply: Record<string, string> = {
  'marketing-consent-required': 'Izin promosi untuk akun demo ini tidak aktif.',
  'unresolved-service-case':
    'Kami fokus menangani kendala layanan Anda. Penawaran tersedia setelah kasus selesai.',
  'no-relevant-upgrade':
    'Paket saat ini sudah sesuai dengan kebutuhan yang dipilih.',
  'verified-closed-journey-required':
    'Apresiasi ini tersedia setelah pemulihan layanan terverifikasi dan kasus ditutup.',
  'offer-already-presented':
    'Penawaran ini sudah tercatat di riwayat percakapan.',
  'marketing-frequency-cap': 'Batas pengiriman penawaran demo sudah tercapai.',
};

export function WhatsAppChat({
  session,
  identityFocus,
  onSwitch,
  mobileActions,
}: {
  session: Session;
  identityFocus: boolean;
  onSwitch: () => void;
  mobileActions: ReactNode;
}) {
  const { run, persona, verified } = session;
  const view = viewCustomer(run, persona, verified);
  const account = verified ? commercialAccount(run, persona) : null;
  const list = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLInputElement>(null);
  const focusAccount = useRef(false);
  const actions = { serviceId: persona, verified: true } as const;
  const messages = verified
    ? run.events.filter((event) => belongsInChat(event, persona))
    : [];
  const latest = messages.at(-1)?.eventId;
  const newestInvoice = messages.findLast(
    (event) => event.type === 'commercial' && isInvoiceAction(event.commercial),
  );
  const focusedService = verified ? persona : null;
  useLayoutEffect(() => {
    const history = list.current;
    if (history) history.scrollTop = history.scrollHeight;
  }, [focusedService, latest]);
  useEffect(() => {
    if (verified && focusAccount.current) {
      composer.current?.focus({ preventScroll: true });
      focusAccount.current = false;
    }
  }, [verified, persona]);

  function send(message: string) {
    const { intent } = interpret(message);
    const task = getAction(intent, { persona, verified }, view);
    const commands: CustomerAction[] = [];
    if (task) commands.push(task);
    if (intent === 'residual' && !view.episode)
      commands.push({ type: 'report', ...actions });
    if (intent === 'billing')
      commands.push({ type: 'billing-action', ...actions, action: 'view' });
    if (intent === 'upgrade' || intent === 'loyalty')
      commands.push({
        type: 'present-offer',
        ...actions,
        offer: intent,
        proactive: false,
      });
    if (
      intent === 'recovered' &&
      view.episode?.recovery === 'verified' &&
      !view.episode.closedAt
    )
      commands.push({
        type: 'customer-close',
        ...actions,
        episodeId: view.episode.id,
      });
    session.dispatchMany([
      { type: 'chat-intent', ...actions, intent, phase: 'request' },
      ...commands,
      { type: 'chat-intent', ...actions, intent, phase: 'reply' },
    ]);
  }

  function dispatch(action: CustomerAction) {
    session.dispatch(action);
    if (action.type === 'billing-action' || action.type === 'offer-action')
      list.current?.focus({ preventScroll: true });
  }
  function renderEvent(event: ScenarioEvent) {
    const here = {
      ...run,
      at: event.at,
      events: run.events.slice(0, event.sequence),
    };
    if (event.type === 'notification' || event.type === 'service-update')
      return (
        <MessageBubble at={event.at}>
          <ProactiveNotification event={event} run={run} send={send} />
        </MessageBubble>
      );
    if (event.type === 'handoff')
      return (
        <MessageBubble at={event.at}>
          <HumanHandoffCard caseId={event.handoff.episodeId} />
        </MessageBubble>
      );
    if (event.type === 'commercial' && account) {
      const change = event.commercial;
      if (change.kind === 'reminder')
        return (
          <MessageBubble at={event.at}>
            <BillingReminderCard
              change={change}
              account={account}
              serviceId={persona}
              dispatch={dispatch}
            />
          </MessageBubble>
        );
      if (isInvoiceAction(change)) {
        const atTime = commercialAccount(here, persona);
        const actionable = event === newestInvoice;
        return (
          <MessageBubble at={event.at}>
            {change.kind === 'paid' && <p>Pembayaran simulasi berhasil.</p>}
            {atTime && (
              <BillingSummary
                account={actionable ? account : atTime}
                serviceId={persona}
                dispatch={dispatch}
                actionable={actionable}
              />
            )}
          </MessageBubble>
        );
      }
      if (
        change.kind === 'offer' &&
        (!change.proactive
          ? change.status !== 'offered' ||
            !messages.some(
              (row) =>
                row.type === 'chat-intent' &&
                row.sequence === event.sequence + 1 &&
                row.intent === change.offer,
            )
          : true)
      ) {
        return (
          <MessageBubble at={event.at}>
            <ProductOfferCard
              change={change}
              account={account}
              serviceId={persona}
              dispatch={dispatch}
              actionable={latestOfferEvent(messages, change.offer) === event}
            />
          </MessageBubble>
        );
      }
      return change.kind === 'marketing-opt-out' ? (
        <MessageBubble at={event.at}>
          <p>Promosi untuk akun demo ini dihentikan.</p>
        </MessageBubble>
      ) : null;
    }
    if (event.type !== 'chat-intent') return null;
    if (event.phase === 'request')
      return (
        <MessageBubble at={event.at} outgoing>
          <p>
            {event.intent === 'unsupported'
              ? 'Pertanyaan di luar menu demo'
              : chatPrompts[event.intent]}
          </p>
        </MessageBubble>
      );
    const current = viewCustomer(here, persona, true);
    const preceding = run.events[event.sequence - 2];
    const { intent } = event;
    let response: ReactNode = reply(
      intent,
      current,
      preceding?.type !== 'blocked',
    );
    if (
      intent === 'billing' ||
      (intent === 'handoff' && preceding?.type === 'handoff')
    )
      return null;
    if (intent === 'slow' && !current.facts?.explanation)
      response =
        'Penyebab kendala masih kami periksa. Anda dapat melaporkan gangguan agar pemeriksaan tercatat.';
    if (intent === 'eta' && current.facts?.arrivalWindow) {
      const arrival = current.facts.arrivalWindow;
      response = `Jendela kedatangan teknisi: ${wib(arrival.start)} hingga ${wib(arrival.end)}. Estimasi pemulihan belum tersedia.`;
    }
    if (
      intent === 'residual' &&
      !current.episode?.contradiction &&
      current.episode
    )
      response =
        'Kendala sudah dicatat untuk pemeriksaan layanan. Penyebab masih diselidiki.';
    if (intent === 'upgrade' || intent === 'loyalty') {
      const result =
        preceding?.type === 'commercial' ? preceding.commercial : undefined;
      response =
        result?.kind === 'offer' && account ? (
          <ProductOfferCard
            change={result}
            account={account}
            serviceId={persona}
            dispatch={dispatch}
            actionable={latestOfferEvent(messages, result.offer) === preceding}
          />
        ) : result?.kind === 'suppressed' ? (
          (suppressedReply[result.reason] ??
          'Penawaran belum tersedia untuk akun demo ini.')
        ) : (
          'Penawaran belum tersedia untuk akun demo ini.'
        );
    }
    if (intent === 'recovered' && current.episode?.contradiction)
      response =
        'Terima kasih. Konfirmasi Anda tercatat. Pemeriksaan masih menunjukkan kendala, jadi kasus tetap terbuka.';
    return (
      <MessageBubble at={event.at}>
        {typeof response === 'string' ? <p>{response}</p> : response}
      </MessageBubble>
    );
  }

  const loginAt = messages[0]?.at ?? run.fixture.origin;
  const day = date.format(new Date(loginAt));
  const displayed = messages.flatMap((event) => {
    const content = renderEvent(event);
    return content
      ? [{ event, content, day: date.format(new Date(event.at)) }]
      : [];
  });
  return (
    <section className="whatsapp-chat" aria-labelledby="sim-chat-title">
      <header className="chat-header">
        <img src="/mora-plus-mark.svg" alt="" width="40" height="40" />
        <div>
          <h1 id="sim-chat-title">Asisten Mora+</h1>
          <p>Simulasi WhatsApp · akun bisnis demo</p>
        </div>
        {verified && (
          <button className="chat-switch" onClick={onSwitch}>
            Ganti akun
          </button>
        )}
      </header>
      {mobileActions}
      {verified && account ? (
        <>
          <div
            className="chat-history"
            ref={list}
            role="log"
            aria-label="Riwayat percakapan"
            tabIndex={0}
          >
            <p className="chat-date">
              <time dateTime={loginAt}>{day}</time>
            </p>
            <MessageBubble at={loginAt}>
              <p>
                Halo, layanan demo {mask(persona)} sudah dipilih. Saya bisa
                membantu mengecek gangguan, jadwal teknisi, dan tagihan Anda.
              </p>
            </MessageBubble>
            {displayed.map(({ event, content, day: currentDay }, index) => {
              const newDay = currentDay !== (displayed[index - 1]?.day ?? day);
              return (
                <div className="chat-entry" key={event.eventId}>
                  {newDay && (
                    <p className="chat-date">
                      <time dateTime={event.at}>{currentDay}</time>
                    </p>
                  )}
                  {content}
                </div>
              );
            })}
          </div>
          <MessageComposer key={persona} onSend={send} composerRef={composer} />
        </>
      ) : (
        <div className="chat-history chat-login">
          <CustomerIdentity
            onIdentify={(id) => {
              focusAccount.current = true;
              session.authenticate(id);
            }}
            restoreFocus={identityFocus}
          />
        </div>
      )}
    </section>
  );
}

function isInvoiceAction(change: CommercialChange) {
  return (
    change.kind === 'invoice-viewed' ||
    change.kind === 'payment-pending' ||
    change.kind === 'payment-canceled' ||
    change.kind === 'paid'
  );
}
function latestOfferEvent(
  events: ScenarioEvent[],
  offer: 'upgrade' | 'loyalty',
) {
  return events.findLast(
    (event) =>
      event.type === 'commercial' &&
      event.commercial.kind === 'offer' &&
      event.commercial.offer === offer,
  );
}
function belongsInChat(event: ScenarioEvent, serviceId: string) {
  if (event.type === 'notification')
    return (
      event.notification.serviceId === serviceId &&
      event.notification.state === 'delivered'
    );
  if (event.type === 'service-update')
    return event.serviceId === serviceId && event.eligibility === 'eligible';
  if (event.type === 'handoff')
    return event.handoff.serviceId === serviceId && !event.action;
  return (
    (event.type === 'chat-intent' || event.type === 'commercial') &&
    event.serviceId === serviceId
  );
}
