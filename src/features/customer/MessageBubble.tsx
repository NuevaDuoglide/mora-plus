import type { ReactNode } from 'react';

const time = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
});
export const chatTime = (at: string) =>
  time.format(new Date(at)).replace('.', ':');

export function MessageBubble({
  at,
  outgoing,
  children,
}: {
  at: string;
  outgoing?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      className={outgoing ? 'chat-bubble outgoing' : 'chat-bubble incoming'}
    >
      <span className="sim-sr">
        {outgoing ? 'Pelanggan demo' : 'Asisten Mora+'}
      </span>
      {children}
      <div className="chat-time">
        <time dateTime={at}>{chatTime(at)} WIB</time>
        {outgoing && <span aria-hidden="true">✓✓</span>}
      </div>
    </article>
  );
}
