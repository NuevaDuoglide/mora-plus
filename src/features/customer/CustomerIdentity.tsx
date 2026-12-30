import { useEffect, useRef, useState } from 'react';
import { demoCustomers } from '../../data/lifecycle.v1';
import type { Persona } from './session';

export function demoIdentity(value: string) {
  const id = value.trim();
  return Object.hasOwn(demoCustomers, id)
    ? demoCustomers[id as keyof typeof demoCustomers].serviceId
    : null;
}

export function CustomerIdentity({
  onIdentify,
  restoreFocus,
}: {
  onIdentify: (persona: Persona) => void;
  restoreFocus: boolean;
}) {
  const [input, setInput] = useState('');
  const [invalid, setInvalid] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (restoreFocus) field.current?.focus({ preventScroll: true });
  }, [restoreFocus]);
  return (
    <div className="identity">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const identity = demoIdentity(input);
          if (identity) onIdentify(identity);
          else setInvalid(true);
        }}
      >
        <h2>Masukkan nomor pelanggan demo</h2>
        <p id="identity-help">Gunakan salah satu nomor fiktif di bawah.</p>
        <label className="sim-sr" htmlFor="demo-identity">
          Masukkan nomor pelanggan demo
        </label>
        <div className="identity-input">
          <input
            ref={field}
            id="demo-identity"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            placeholder="000000"
            value={input}
            aria-invalid={invalid}
            aria-describedby={
              invalid ? 'identity-error identity-help' : 'identity-help'
            }
            onChange={(event) => {
              setInput(event.target.value);
              setInvalid(false);
            }}
          />
          <button className="action">Mulai chat</button>
        </div>
        {invalid && (
          <p id="identity-error" role="alert">
            Nomor demo tidak dikenal.
          </p>
        )}
      </form>
      <ul aria-label="Pilihan nomor fiktif">
        {Object.entries(demoCustomers).map(([id, customer]) => (
          <li key={id}>
            <button onClick={() => onIdentify(customer.serviceId)}>
              <span>{id}</span> <span>{customer.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
