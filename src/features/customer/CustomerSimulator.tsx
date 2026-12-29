import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { WhatsAppChat } from './WhatsAppChat';
import { useCustomerSession } from './session';
import { ScenarioController } from '../simulator/ScenarioController';
import { JourneyPanel } from '../simulator/JourneyPanel';
import './simulator.css';

const compactQuery = '(max-width: 939px)';
function subscribe(callback: () => void) {
  const query = window.matchMedia(compactQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}
const isCompact = () => window.matchMedia(compactQuery).matches;

function Drawer({
  dialogRef,
  label,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  label: string;
  children: ReactNode;
}) {
  return (
    <dialog
      className="sim-drawer"
      ref={dialogRef}
      aria-label={label}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="sim-drawer-inner">
        <button
          className="sim-secondary drawer-close"
          onClick={() => dialogRef.current?.close()}
        >
          Tutup
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function CustomerSimulator() {
  const session = useCustomerSession();
  const { resetLifecycle, run } = session;
  const compact = useSyncExternalStore(subscribe, isCompact);
  const scenario = useRef<HTMLDialogElement>(null);
  const evidence = useRef<HTMLDialogElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const [identityFocus, setIdentityFocus] = useState(false);
  useEffect(() => {
    if (!run.variant) resetLifecycle();
  }, [run.variant, resetLifecycle]);
  useEffect(() => {
    if (!compact || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const element = shell.current;
    const resize = () => {
      if (viewport.scale === 1)
        element?.style.setProperty('--sim-viewport', `${viewport.height}px`);
      else element?.style.removeProperty('--sim-viewport');
    };
    resize();
    viewport.addEventListener('resize', resize);
    return () => {
      viewport.removeEventListener('resize', resize);
      element?.style.removeProperty('--sim-viewport');
    };
  }, [compact, run.variant]);

  if (!run.variant) return <p role="status">Menyiapkan simulator…</p>;
  const controller = <ScenarioController key={run.id} session={session} />;
  const journey = <JourneyPanel session={session} />;
  return (
    <div className="sim-shell" ref={shell}>
      <header className="sim-top">
        <Link className="brand" to="/">
          <img src="/mora-plus-mark.svg" alt="" width="32" height="32" />
          Mora+
        </Link>
        <p>
          Prototipe hackathon <span aria-hidden="true">·</span> Bukan layanan
          resmi MyRepublic
        </p>
        <nav aria-label="Navigasi simulator">
          <Link to="/business">Dampak</Link>
          <Link to="/observed">Observasi publik</Link>
        </nav>
      </header>
      {(session.recovered || session.storageBlocked) && (
        <p role="status" className="sim-storage">
          {session.storageBlocked
            ? 'Penyimpanan tab tidak tersedia. Aktivitas berlaku selama halaman terbuka.'
            : 'Sesi tersimpan tidak terbaca. Sesi baru dibuka.'}
        </p>
      )}
      <div className="sim-layout">
        {!compact && (
          <aside className="sim-rail" aria-label="Kontrol skenario juri">
            {controller}
          </aside>
        )}
        <WhatsAppChat
          session={session}
          identityFocus={identityFocus}
          onSwitch={() => {
            setIdentityFocus(true);
            session.signOut();
          }}
          mobileActions={
            compact && (
              <div className="chat-drawer-actions">
                <button onClick={() => scenario.current?.showModal()}>
                  Skenario juri
                </button>
                <button onClick={() => evidence.current?.showModal()}>
                  Perjalanan &amp; bukti
                </button>
              </div>
            )
          }
        />
        {!compact && (
          <aside
            className="sim-rail"
            aria-label="Perjalanan dan bukti pelanggan"
          >
            {journey}
          </aside>
        )}
      </div>
      {compact && (
        <>
          <Drawer dialogRef={scenario} label="Kontrol skenario juri">
            {controller}
          </Drawer>
          <Drawer dialogRef={evidence} label="Perjalanan dan bukti pelanggan">
            {journey}
          </Drawer>
        </>
      )}
    </div>
  );
}
