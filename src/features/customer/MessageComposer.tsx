import { useState } from 'react';
import { chatPrompts } from '../../domain/lifecycle-contract';

export function MessageComposer({
  onSend,
  composerRef,
}: {
  onSend: (message: string) => void;
  composerRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [value, setValue] = useState('');
  return (
    <div className="chat-compose">
      <ul aria-label="Balasan cepat" className="chat-shortcuts">
        {(
          [
            [chatPrompts.status, 'Cek gangguan'],
            [chatPrompts.eta, 'Jadwal teknisi'],
            [chatPrompts.residual, 'Masih bermasalah'],
            [chatPrompts.recovered, 'Sudah pulih'],
            [chatPrompts.billing, 'Cek tagihan'],
            [chatPrompts.upgrade, 'Upgrade paket'],
            [chatPrompts.handoff, 'Bicara dengan petugas'],
          ] as const
        ).map(([message, label]) => (
          <li key={label}>
            <button type="button" onClick={() => onSend(message)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      <form
        aria-label="Tulis pesan demo"
        onSubmit={(event) => {
          event.preventDefault();
          if (!value.trim()) return;
          onSend(value);
          setValue('');
        }}
      >
        <label htmlFor="sim-message" className="sim-sr">
          Tulis pesan demo
        </label>
        <input
          id="sim-message"
          ref={composerRef}
          value={value}
          maxLength={160}
          autoComplete="off"
          placeholder="Tulis pesan demo"
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          className="action chat-send"
          aria-label="Kirim pesan"
          disabled={!value.trim()}
        >
          Kirim
        </button>
      </form>
      <p className="chat-input-note">Gunakan data fiktif</p>
    </div>
  );
}
