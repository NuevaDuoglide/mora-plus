import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { useState } from 'react';
import type { Run } from '../../domain/events';
import {
  interpret,
  prompts,
  recoveryLabels,
  viewCustomer,
  wib,
} from './customer-model';
import { personaSchema, personas, useCustomerSession } from './session';
import { chatPrompts } from '../../domain/lifecycle-contract';
import { getAction, reply } from './conversation';
import './customer.css';

type View = ReturnType<typeof viewCustomer>;
type Session = ReturnType<typeof useCustomerSession>;

export function Customer() {
  const session = useCustomerSession();
  const { episodeId } = useParams();
  const { pathname } = useLocation();
  const chat = pathname === '/customer/chat';
  const view = viewCustomer(
    session.run,
    session.persona,
    session.verified,
    episodeId,
  );
  const active = viewCustomer(session.run, session.persona, session.verified);
  const title = chat
    ? 'Percakapan layanan'
    : episodeId
      ? 'Detail kasus'
      : 'Layanan internet Anda';
  return (
    <div className="customer stack">
      <div className="customer-heading stack">
        <p className="disclosure">
          <Link to={`/demo/${session.scenario.toLowerCase()}`}>
            Simulasi alur layanan
          </Link>{' '}
          / Pelanggan · {session.scenario}
        </p>
        <h1>{title}</h1>
        {chat && <p>Simulasi percakapan kanal WhatsApp</p>}
        <nav aria-label="Menu pelanggan">
          <NavLink to="/customer" end>
            Layanan
          </NavLink>
          <NavLink to="/customer/chat">Percakapan</NavLink>
          {active.episode && (
            <NavLink to={`/customer/case/${active.episode.id}`}>
              Kasus aktif
            </NavLink>
          )}
        </nav>
      </div>
      {(session.recovered || session.storageBlocked) && (
        <p role="status" className="disclosure">
          {session.storageBlocked
            ? 'Penyimpanan tab tidak tersedia. Perubahan berlaku selama halaman ini terbuka.'
            : 'Sesi tersimpan tidak dapat dibaca. Simulasi dimulai kembali.'}
        </p>
      )}
      <section
        className="panel customer-select"
        aria-label="Identitas simulasi"
      >
        <label htmlFor="persona">Profil layanan demo</label>
        <select
          id="persona"
          value={session.persona}
          onChange={(event) =>
            session.choose(personaSchema.parse(event.target.value))
          }
        >
          {Object.entries(personas).map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
        {session.verified ? (
          <p className="disclosure">Verifikasi simulasi selesai</p>
        ) : (
          <button className="action" onClick={session.verify}>
            Verifikasi layanan demo
          </button>
        )}
      </section>
      {!session.verified ? (
        <p>
          Pilih profil fiktif dan verifikasi layanan untuk melihat status serta
          kasus. Gunakan data demo.
        </p>
      ) : episodeId ? (
        view.episode ? (
          <Case key={view.episode.id} view={view} session={session} />
        ) : (
          <section className="panel stack">
            <h2>Kasus tidak tersedia untuk profil ini</h2>
            <Link to="/customer">Kembali ke layanan</Link>
          </section>
        )
      ) : chat ? (
        <Chat
          key={`${session.id}-${session.persona}`}
          view={view}
          session={session}
        />
      ) : (
        <Overview view={view} session={session} />
      )}
      <footer className="customer-footer">
        <a href="https://www.myrepublic.co.id/help">Pusat Bantuan MyRepublic</a>
        <p className="disclosure">
          Gunakan koneksi lain, seperti data seluler, untuk membuka kanal resmi
          saat internet rumah terputus.
        </p>
        <button
          className="quiet-button"
          onClick={() => {
            if (
              window.confirm(
                'Hapus pilihan profil dan aktivitas simulasi pada tab ini?',
              )
            )
              session.clear();
          }}
        >
          Hapus sesi demo
        </button>
      </footer>
    </div>
  );
}

function Status({ view, run }: { view: View; run: Run }) {
  return (
    <div
      className="customer-status stack"
      data-state={view.episode?.recovery ?? 'unknown'}
    >
      <h2>{view.status}</h2>
      <p className="disclosure">Diperbarui {wib(run.at)} · Catatan simulasi</p>
      {view.facts?.explanation && <p>{view.facts.explanation}</p>}
      <p>
        {view.facts?.arrivalWindow ? (
          <>
            Kedatangan teknisi disetujui dalam simulasi,{' '}
            {wib(view.facts.arrivalWindow.start)} hingga{' '}
            {wib(view.facts.arrivalWindow.end)}. Pemeriksaan pemulihan mengikuti
            hasil pemeriksaan layanan.
          </>
        ) : (
          'Belum ada jadwal kedatangan teknisi yang berlaku'
        )}
      </p>
      <p className="disclosure">
        Belum ada estimasi pemulihan atau waktu pembaruan berikutnya yang
        terkonfirmasi
      </p>
    </div>
  );
}

function Overview({ view, session }: { view: View; session: Session }) {
  return (
    <div className="customer-grid">
      <section className="panel stack">
        <p className="disclosure">
          Layanan ••{session.persona.slice(-2)} · {view.service?.areaAlias} ·
          Paket demo FTTH
        </p>
        <Status view={view} run={session.run} />
        <div>
          <Link
            className="action"
            to={
              view.episode?.recovery === 'verified' &&
              !view.episode.customerConfirmedAt
                ? `/customer/case/${view.episode.id}`
                : '/customer/chat'
            }
          >
            {view.episode?.recovery === 'verified' &&
            !view.episode.customerConfirmedAt
              ? 'Konfirmasi pemulihan'
              : view.episode
                ? 'Buka percakapan'
                : 'Laporkan gangguan'}
          </Link>
        </div>
        <details>
          <summary>Riwayat tiket</summary>
          {view.history.length ? (
            <ul>
              {view.history.map((item) => (
                <li key={item.id}>
                  <Link to={`/customer/case/${item.id}`}>{item.id}</Link> ·{' '}
                  {item.closedAt ? 'Selesai' : 'Terbuka'}
                </li>
              ))}
            </ul>
          ) : (
            <p>Belum ada tiket untuk layanan ini.</p>
          )}
        </details>
      </section>
      <section className="panel stack" aria-labelledby="preferences-title">
        <h2 id="preferences-title">Preferensi layanan</h2>
        <label className="customer-check">
          <input
            type="checkbox"
            checked={view.optedIn}
            onChange={(event) =>
              session.dispatch({
                type: 'customer-consent',
                serviceId: session.persona,
                verified: true,
                optedIn: event.target.checked,
              })
            }
          />
          Izinkan pembaruan proaktif dalam simulasi
        </label>
        <p className="disclosure">
          Pilihan berlaku untuk pembaruan berikutnya. Anda tetap dapat meminta
          status.
        </p>
        <label>
          Gaya jawaban
          <select
            value={view.preference?.presentation ?? 'concise'}
            onChange={(event) =>
              session.dispatch({
                type: 'customer-preferences',
                serviceId: session.persona,
                verified: true,
                presentation:
                  event.target.value === 'detail' ? 'detail' : 'concise',
                usage: view.preference?.usage ?? 'unknown',
              })
            }
          >
            <option value="concise">Ringkas</option>
            <option value="detail">Terperinci</option>
          </select>
        </label>
        <label>
          Penggunaan internet (opsional)
          <select
            value={view.preference?.usage ?? 'unknown'}
            onChange={(event) => {
              const usage = event.target.value;
              if (
                usage === 'unknown' ||
                usage === 'WFH' ||
                usage === 'gaming' ||
                usage === 'streaming' ||
                usage === 'browsing'
              )
                session.dispatch({
                  type: 'customer-preferences',
                  serviceId: session.persona,
                  verified: true,
                  presentation: view.preference?.presentation ?? 'concise',
                  usage,
                });
            }}
          >
            <option value="unknown">Tidak dibagikan</option>
            <option value="WFH">Kerja dari rumah</option>
            <option value="gaming">Bermain gim</option>
            <option value="streaming">Streaming</option>
            <option value="browsing">Menjelajah web</option>
          </select>
        </label>
      </section>
    </div>
  );
}

function Chat({ session, view }: { session: Session; view: View }) {
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<
    { label: string; answer: string; at: string; ref?: string }[]
  >([]);
  function send(value: string) {
    if (!value.trim()) return;
    const { intent, urgent } = interpret(value);
    const action = getAction(intent, session, view);
    const result = action ? session.dispatch(action) : null;
    const next = result ? viewCustomer(result, session.persona, true) : view;
    const accepted = !!result && result.events.at(-1)?.type !== 'blocked';
    const answer =
      (urgent ? 'Kami memahami situasi ini mendesak. ' : '') +
      reply(intent, next, accepted);
    const detail =
      intent !== 'unsupported' && next.preference?.presentation === 'detail'
        ? ' Pembaruan ini memakai catatan simulasi pada waktu yang tercantum. Buka detail kasus untuk melihat riwayat pemeriksaan.'
        : '';
    setTurns((previous) =>
      [
        ...previous,
        {
          label:
            intent === 'unsupported'
              ? 'Pertanyaan lain'
              : intent in prompts
                ? prompts[intent as keyof typeof prompts]
                : chatPrompts[intent],
          answer: answer + detail,
          at: result?.at ?? session.run.at,
          ref: next.episode?.id,
        },
      ].slice(-24),
    );
    setDraft('');
  }
  return (
    <div className="customer-grid">
      <section className="panel customer-chat stack" aria-labelledby="chat-log">
        <h2 id="chat-log">Ruang bantuan Mora+</h2>
        <p className="disclosure">
          Asisten simulasi · Jawaban berdasarkan catatan skenario
        </p>
        <ol
          className="customer-messages"
          aria-label="Riwayat percakapan"
          aria-live="polite"
        >
          <li>
            <p>
              Saya dapat membantu mengecek status gangguan dan kasus layanan
              demo Anda.
            </p>
            <span className="disclosure">Asisten Mora+</span>
          </li>
          {view.receipt?.state === 'delivered' && (
            <li className="proactive">
              <p>
                Pembaruan proaktif · Gangguan area telah terkonfirmasi pada
                layanan demo Anda.
              </p>
              <span className="disclosure">
                Asisten Mora+ · {wib(view.receipt.at)}
              </span>
            </li>
          )}
          {view.handoff?.updateAt && (
            <li className="proactive">
              <p>
                Pembaruan petugas · Kasus Anda sedang ditangani dalam simulasi.
              </p>
              <span className="disclosure">
                Petugas Mora+ · {wib(view.handoff.updateAt)}
              </span>
            </li>
          )}
          {turns.map((turn, index) => (
            <li className="turn" key={index}>
              <div className="customer-message">
                <p>{turn.label}</p>
                <span className="disclosure">Anda · {wib(turn.at)}</span>
              </div>
              <div className="assistant-message">
                <p>{turn.answer}</p>
                <span className="disclosure">
                  Asisten Mora+ · {wib(turn.at)} · Simulasi{' '}
                  {turn.ref && (
                    <>
                      ·{' '}
                      <Link to={`/customer/case/${turn.ref}`}>{turn.ref}</Link>
                    </>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ol>
        <div className="customer-prompts" aria-label="Balasan cepat">
          {Object.values(prompts).map((text) => (
            <button
              className="quiet-button"
              key={text}
              onClick={() => send(text)}
            >
              {text}
            </button>
          ))}
        </div>
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
        >
          <label>
            Pertanyaan simulasi{' '}
            <input
              value={draft}
              maxLength={160}
              autoComplete="off"
              onChange={(event) => setDraft(event.target.value)}
              aria-describedby="input-note"
            />
          </label>
          <p id="input-note" className="disclosure">
            Maksimum 160 karakter. Hindari data pribadi. Pertanyaan di luar
            topik disamarkan.
          </p>
          <div>
            <button className="action" disabled={!draft.trim()}>
              Kirim simulasi
            </button>
          </div>
        </form>
      </section>
      <aside className="panel stack customer-context">
        <details>
          <summary>Detail status layanan</summary>
          <Status view={view} run={session.run} />
        </details>
        <details>
          <summary>Riwayat pemberitahuan</summary>
          <p>
            {view.receipt?.state === 'delivered'
              ? `Pembaruan simulasi tercatat pada ${wib(view.receipt.at)}`
              : 'Belum ada pembaruan proaktif yang dikirim'}
          </p>
        </details>
        {view.handoff && (
          <p>Permintaan bantuan tercatat pada {wib(view.handoff.at)}.</p>
        )}
        {view.episode && (
          <Link to={`/customer/case/${view.episode.id}`}>
            Lihat detail kasus
          </Link>
        )}
      </aside>
    </div>
  );
}

function Case({ view, session }: { view: View; session: Session }) {
  const [feedback, setFeedback] = useState('');
  const [result, setResult] = useState('');
  const episode = view.episode!;
  const activity = session.run.events
    .flatMap((event) => {
      let label: string | undefined;
      if (event.type === 'episode' && event.episode.id === episode.id) {
        if (event.episode.openedAt === event.at)
          label = event.episode.reportAt
            ? 'Laporan diterima'
            : 'Kasus terhubung ke gangguan area';
        else if (event.episode.customerConfirmedAt === event.at)
          label = 'Konfirmasi pelanggan diterima';
        else if (event.episode.closedAt === event.at)
          label = 'Kasus ditutup setelah verifikasi';
        else if (event.episode.recovery !== 'pending')
          label = recoveryLabels[event.episode.recovery];
      }
      if (
        event.type === 'incident' &&
        episode.incidentId === event.incident.id &&
        event.incident.status === 'restored'
      )
        label =
          'Area dinyatakan pulih. Pemeriksaan layanan individual menyusul.';
      if (event.type === 'handoff' && event.handoff.episodeId === episode.id)
        label = 'Permintaan bantuan diteruskan';
      if (event.type === 'work-order' && event.order.episodeId === episode.id) {
        const approved = event.order.windows.at(-1);
        label =
          approved?.approvedAt === event.at
            ? approved.reason === 'initial'
              ? 'Jadwal kedatangan disetujui'
              : 'Jadwal kedatangan diperbarui'
            : {
                requested: 'Pemeriksaan teknisi diminta',
                assigned: 'Teknisi simulasi ditugaskan',
                arrived: 'Kedatangan tercatat',
                checked: 'Pemeriksaan teknisi selesai',
              }[event.order.status];
      }
      return label ? [{ label, at: event.at, id: event.eventId }] : [];
    })
    .filter(
      (item, index, rows) =>
        index === 0 || item.label !== rows[index - 1]?.label,
    );
  function respond(intent: 'recovered' | 'residual') {
    const action = getAction(intent, session, view);
    if (!action) return;
    const updated = session.dispatch(action);
    setResult(
      updated
        ? reply(
            intent,
            viewCustomer(updated, session.persona, true, episode.id),
            true,
          )
        : 'Sesi ini tidak dapat mencatat pembaruan tambahan.',
    );
  }
  const original = view.order?.windows[0];
  return (
    <div className="customer-grid">
      <section className="panel stack">
        <p className="disclosure">
          Kasus {episode.id} · {episode.closedAt ? 'Selesai' : 'Terbuka'}
        </p>
        <Status view={view} run={session.run} />
        {view.facts?.arrivalWindow &&
          original &&
          (original.start !== view.facts.arrivalWindow.start ||
            original.end !== view.facts.arrivalWindow.end) && (
            <p>
              Jadwal awal {wib(original.start)} hingga {wib(original.end)}
            </p>
          )}
        <h2>Riwayat kasus</h2>
        {activity.at(-1) && (
          <p className="disclosure">
            Pembaruan kasus terakhir {wib(activity.at(-1)!.at)}
          </p>
        )}
        <ol className="trace">
          {activity.map((item) => (
            <li key={item.id}>
              {item.label}
              <span className="disclosure customer-time">{wib(item.at)}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel stack customer-context">
        <h2>Bagaimana koneksi Anda?</h2>
        <p>
          Jawaban Anda membantu pemeriksaan. Pemulihan jaringan dicatat secara
          terpisah.
        </p>
        <div className="customer-prompts">
          <button
            className="action"
            onClick={() => respond('recovered')}
            disabled={!!episode.customerConfirmedAt}
          >
            Sudah pulih
          </button>
          <button className="quiet-button" onClick={() => respond('residual')}>
            Masih bermasalah
          </button>
        </div>
        {episode.customerConfirmedAt && (
          <p>Konfirmasi pelanggan · {wib(episode.customerConfirmedAt)}</p>
        )}
        {view.order && <p>Pemeriksaan teknisi · {view.order.id}</p>}
        <p role="status">{result}</p>
        <details>
          <summary>Umpan balik tentang bantuan</summary>
          <div className="customer-prompts">
            <button
              className="quiet-button"
              onClick={() => setFeedback('Terima kasih atas umpan balik Anda.')}
            >
              Membantu
            </button>
            <button
              className="quiet-button"
              onClick={() =>
                setFeedback(
                  'Terima kasih. Kami mencatat pengalaman Anda dalam sesi ini.',
                )
              }
            >
              Perlu diperbaiki
            </button>
          </div>
          <p role="status">{feedback}</p>
        </details>
        <Link to="/customer/chat">Buka percakapan</Link>
      </section>
    </div>
  );
}
