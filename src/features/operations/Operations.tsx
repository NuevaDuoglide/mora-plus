import { useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { computeScenario } from '../../analytics/scenario';
import { originLabels } from '../../domain/lifecycle-contract';
import { notificationEligibility } from '../../domain/engine';
import { project } from '../../domain/events';
import type { Episode, Incident, Run } from '../../domain/events';
import { nodes } from '../../domain/fixture';
import type { Health } from '../../domain/commands';
import { recoveryLabels, viewCustomer, wib } from '../customer/customer-model';
import { useCustomerSession } from '../customer/session';
import type { OperatorAction } from '../customer/session';
import {
  atOffset,
  healthLabels,
  incidentLabels,
  operationResult,
} from './operations-model';
import type { Operate } from './operations-model';
import './operations.css';

export function Operations() {
  const session = useCustomerSession();
  const { pathname } = useLocation();
  const { incidentId } = useParams();
  const [notice, setNotice] = useState<{ path: string; text: string }>();
  const status = (text: string) => setNotice({ path: pathname, text });
  const screen = pathname.endsWith('/handoffs')
    ? 'handoffs'
    : incidentId
      ? 'incident'
      : 'home';
  const operate: Operate = (action, at) =>
    status(operationResult(session.operate(action, at)));
  const batch = (actions: OperatorAction[]) =>
    status(operationResult(session.operateMany(actions)));
  const state = project(session.run.events);
  const incident = incidentId ? state.incidents.get(incidentId) : undefined;
  return (
    <div className="ops stack">
      <p className="disclosure">
        <Link to={`/demo/${session.scenario.toLowerCase()}`}>
          Simulasi alur layanan
        </Link>{' '}
        / Operasi · {session.scenario} · {wib(session.run.at)}
      </p>
      <h1>
        {screen === 'handoffs'
          ? 'Meja bantuan'
          : screen === 'incident'
            ? 'Detail gangguan'
            : 'Operasi jaringan'}
      </h1>
      <nav aria-label="Menu operasi">
        <NavLink to="/ops" end>
          Ikhtisar
        </NavLink>
        <NavLink to="/ops/handoffs">Alih tangan</NavLink>
        <NavLink to="/technician">Teknisi</NavLink>
        <NavLink to="/customer">Layanan pelanggan</NavLink>
      </nav>
      <p className="ops-result" role="status">
        {notice?.path === pathname ? notice.text : null}
      </p>
      {screen === 'home' && (
        <Overview
          run={session.run}
          operate={operate}
          choose={(scenario, step) => {
            session.restart(scenario, step);
            status('Skenario simulasi dimulai.');
          }}
        />
      )}
      {screen === 'handoffs' && (
        <Handoffs run={session.run} operate={operate} />
      )}
      {screen === 'incident' &&
        (incident ? (
          <IncidentDetail
            key={incident.id}
            incident={incident}
            run={session.run}
            operate={operate}
            batch={batch}
          />
        ) : (
          <section className="panel stack">
            <p>Gangguan ini tidak tersedia dalam sesi.</p>
            <Link to="/ops">Kembali ke ikhtisar</Link>
          </section>
        ))}
    </div>
  );
}

function Overview({
  run,
  operate,
  choose,
}: {
  run: Run;
  operate: Operate;
  choose: (scenario: 'S1' | 'S2' | 'S3', step: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const metrics = computeScenario(run);
  const state = project(run.events);
  const incidents = [...state.incidents.values()].sort(
    (a, b) =>
      Number(b.status === 'candidate') - Number(a.status === 'candidate') ||
      (b.restoredAt ?? b.confirmedAt ?? '').localeCompare(
        a.restoredAt ?? a.confirmedAt ?? '',
      ),
  );
  const queue = [...state.handoffs.values()].filter(
    (item) => !state.episodes.get(item.episodeId)?.closedAt,
  );
  const milestones = run.events
    .flatMap((event) => {
      if (event.type === 'incident')
        return [
          {
            id: event.eventId,
            at: event.at,
            label: `${event.incident.id} · ${incidentLabels[event.incident.status]}`,
          },
        ];
      if (event.type === 'report')
        return [
          {
            id: event.eventId,
            at: event.at,
            label: `Laporan layanan ${event.serviceId}`,
          },
        ];
      if (
        event.type === 'notification' &&
        event.notification.state === 'delivered'
      )
        return [
          {
            id: event.eventId,
            at: event.at,
            label: `Pemberitahuan terkirim · ${event.notification.episodeId}`,
          },
        ];
      return [];
    })
    .slice(-8)
    .reverse();
  const visible = incidents.filter((item) => {
    const episodes = [...state.episodes.values()].filter(
      (row) => row.incidentId === item.id,
    );
    const match = [item.id, ...episodes.map((row) => row.id)].some((id) =>
      id.toLowerCase().includes(query.toLowerCase().trim()),
    );
    return (
      match &&
      (filter === 'all' ||
        filter === item.status ||
        (filter === 'residual' &&
          episodes.some((row) => !row.closedAt && row.recovery === 'residual')))
    );
  });
  return (
    <>
      <section
        className="ops-controls panel stack"
        aria-labelledby="scenario-settings"
      >
        <h2 id="scenario-settings">Skenario operasi</h2>
        <div className="ops-actions">
          <button onClick={() => choose('S1', 'initial')}>
            Mulai S1 · Gangguan area
          </button>
          <button onClick={() => choose('S2', 'before-review')}>
            Mulai S2 · Review kandidat
          </button>
          <button onClick={() => choose('S3', 'replayed')}>
            Mulai S3 · Pemulihan
          </button>
          {run.scenarioId !== 'S2' && !incidents.length && (
            <button
              className="action"
              onClick={() => operate({ type: 'confirm-area', node: 'PON-A' })}
            >
              Konfirmasi gangguan PON-A
            </button>
          )}
        </div>
        <p>
          <Link to="/ops/handoffs">
            {queue.length} kasus dalam antrean bantuan
          </Link>
        </p>
      </section>
      <dl className="panel ops-metrics" aria-label="Ringkasan snapshot sesi">
        {[
          ['Layanan aktif', metrics.active],
          [
            'Gangguan aktif',
            incidents.filter((item) => item.status === 'confirmed').length,
          ],
          ['Kandidat menunggu', metrics.candidates],
          [
            'Episode terdampak',
            [...state.episodes.values()].filter((item) => item.incidentId)
              .length,
          ],
          [
            'Residual / belum diketahui',
            `${metrics.residual} / ${metrics.unknown}`,
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="ops-grid">
        <section className="panel stack">
          <h2>Gangguan dan kandidat</h2>
          <label>
            Cari ID gangguan atau kasus
            <input
              value={query}
              maxLength={36}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            Status
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">Semua status</option>
              {Object.entries(incidentLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
              <option value="residual">Residual terbuka</option>
            </select>
          </label>
          {visible.length ? (
            <ul className="ops-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link to={`/ops/incidents/${item.id}`}>{item.id}</Link>
                  <span>
                    {incidentLabels[item.status]} · {item.node}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Tidak ada gangguan yang sesuai.</p>
          )}
        </section>
        <section className="panel stack">
          <h2>Cakupan per simpul demo</h2>
          <p className="disclosure">
            Skema logis jaringan fiktif · Layanan terdampak per simpul
          </p>
          <ul className="ops-list">
            {nodes.map((node) => {
              const observation = state.observations.get(node);
              const scoped = incidents.find(
                (item) => item.node === node && item.status !== 'rejected',
              );
              const ids = new Set(
                incidents
                  .filter((item) => item.node === node)
                  .map((item) => item.id),
              );
              const count = new Set(
                [...state.episodes.values()]
                  .filter((row) => row.incidentId && ids.has(row.incidentId))
                  .map((row) => row.serviceId),
              ).size;
              const total = run.fixture.services.filter(
                (row) => row.nodeId === node,
              ).length;
              return (
                <li key={node}>
                  <span>
                    {scoped ? (
                      <Link to={`/ops/incidents/${scoped.id}`}>{node}</Link>
                    ) : (
                      node
                    )}{' '}
                    · {count} / {total} layanan
                  </span>
                  <meter
                    min={0}
                    max={total}
                    value={count}
                    aria-label={`Jumlah layanan terdampak pada ${node}`}
                  />
                  <small>
                    {observation
                      ? `${healthLabels[observation.health]} · ${wib(observation.observedAt)}`
                      : 'Belum ada observasi simpul'}
                  </small>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <section className="panel stack" aria-labelledby="ops-timeline">
        <h2 id="ops-timeline">Linimasa operasi terakhir</h2>
        {milestones.length ? (
          <ol className="ops-list">
            {milestones.map((item) => (
              <li key={item.id}>
                {item.label}
                <small>{wib(item.at)}</small>
              </li>
            ))}
          </ol>
        ) : (
          <p>Belum ada kejadian pada sesi ini.</p>
        )}
      </section>
    </>
  );
}

function IncidentDetail({
  incident,
  run,
  operate,
  batch,
}: {
  incident: Incident;
  run: Run;
  operate: Operate;
  batch: (actions: OperatorAction[]) => void;
}) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [health, setHealth] = useState<Health>('HEALTHY');
  const [service, setService] = useState('');
  const state = project(run.events);
  const cohort = [...state.episodes.values()].filter(
    (row) => row.incidentId === incident.id,
  );
  const episode = cohort.find((row) => row.id === service) ?? cohort[0];
  const evidence = state.observations.get(incident.node);
  const ownEvidence = episode
    ? state.observations.get(episode.serviceId)
    : undefined;
  const notices = cohort.flatMap((row) => {
    const receipt = state.notifications.get(row.id);
    return receipt ? [receipt] : [];
  });
  const eligible = cohort.filter(
    (row) => notificationEligibility(run, state, row.serviceId) === 'eligible',
  ).length;
  const rows = cohort.filter(
    (row) =>
      (filter === 'all' || row.recovery === filter) &&
      row.id.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const events = run.events.filter(
    (event) =>
      (event.type === 'incident' && event.incident.id === incident.id) ||
      (event.type === 'report' && event.node === incident.node) ||
      (event.type === 'notification' &&
        cohort.some((row) => row.id === event.notification.episodeId)) ||
      (event.type === 'blocked' &&
        (event.target?.incidentId === incident.id ||
          cohort.some((row) => row.id === event.target?.episodeId) ||
          (event.reason === 'duplicate-report' &&
            incident.evidenceServices?.includes(
              event.target?.serviceId ?? '',
            )))),
  );
  return (
    <>
      <section className="panel stack">
        <p className="disclosure">
          {incident.id} · {incident.node} · Cakupan revisi{' '}
          {incident.scopeVersion} · {run.fixture.fixtureVersion}
        </p>
        <h2>{incidentLabels[incident.status]}</h2>
        {incident.confirmedAt && (
          <p>
            Konfirmasi NOC · {wib(incident.confirmedAt)} ·{' '}
            {incident.origin
              ? originLabels[incident.origin]
              : run.variant
                ? 'Penyebab sedang diperiksa'
                : 'Kode penyebab simulasi AREA_LINK'}
          </p>
        )}
        {incident.restoredAt && (
          <p>
            Pemulihan area · {wib(incident.restoredAt)}. Verifikasi tiap layanan
            masih diperlukan.
          </p>
        )}
        <p>
          {cohort.length} episode terdampak · {eligible} memenuhi syarat saat
          ini · {notices.filter((item) => item.state === 'delivered').length}{' '}
          terkirim ·{' '}
          {notices.filter((item) => item.state === 'suppressed').length} ditahan
        </p>
        <p>
          {evidence
            ? `Bukti simpul: ${healthLabels[evidence.health]} · ${wib(evidence.observedAt)}`
            : 'Bukti kesehatan simpul belum tercatat'}
        </p>
        {incident.evidenceServices && (
          <p>
            Laporan unik dalam jendela korelasi lima menit:{' '}
            {incident.evidenceServices.join(', ')}. Kandidat memerlukan tiga
            layanan dan bukti simpul terganggu yang segar saat pembentukan.
          </p>
        )}
        {incident.reviewReason && (
          <p>
            Alasan review:{' '}
            {incident.reviewReason === 'verified-scope'
              ? 'Cakupan diverifikasi'
              : 'Bukti belum mencukupi'}
          </p>
        )}
        <div className="ops-actions">
          {incident.status === 'candidate' && (
            <>
              <button
                className="action"
                onClick={() =>
                  operate({
                    type: 'review',
                    incidentId: incident.id,
                    actor: 'NOC simulator',
                    decision: 'approve',
                    reason: 'verified-scope',
                  })
                }
              >
                Setujui cakupan terverifikasi
              </button>
              <button
                onClick={() =>
                  operate({
                    type: 'review',
                    incidentId: incident.id,
                    actor: 'NOC simulator',
                    decision: 'reject',
                    reason: 'insufficient-evidence',
                  })
                }
              >
                Tolak karena bukti belum cukup
              </button>
            </>
          )}
          {incident.status === 'confirmed' && (
            <>
              <button
                onClick={() =>
                  batch(
                    cohort.map((row) => ({
                      type: 'notify',
                      episodeId: row.id,
                      intendedService: row.serviceId,
                    })),
                  )
                }
              >
                Proses pemberitahuan awal
              </button>
              <button
                className="action"
                onClick={() =>
                  operate(
                    { type: 'restore-area', incidentId: incident.id },
                    run.scenarioId === 'S3' &&
                      run.at < atOffset(run.fixture.origin, 120)
                      ? atOffset(run.fixture.origin, 120)
                      : run.at,
                  )
                }
              >
                Simulasikan pemulihan area
              </button>
              {episode && (
                <button
                  onClick={() =>
                    operate({
                      type: 'notify',
                      episodeId: episode.id,
                      intendedService:
                        episode.serviceId === 'B01' ? 'A01' : 'B01',
                    })
                  }
                >
                  Uji blokir tujuan berbeda
                </button>
              )}
            </>
          )}
        </div>
      </section>
      {incident.status === 'restored' && episode && (
        <section className="panel stack">
          <h2>Pemeriksaan layanan individual</h2>
          <label>
            Layanan terdampak
            <select
              value={episode.id}
              onChange={(event) => setService(event.target.value)}
            >
              {cohort.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.serviceId}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hasil kesehatan
            <select
              value={health}
              onChange={(event) => setHealth(event.target.value as Health)}
            >
              {Object.entries(healthLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="disclosure">
            {ownEvidence
              ? `${healthLabels[ownEvidence.health]} · ${wib(ownEvidence.observedAt)}`
              : 'Belum ada bukti pemeriksaan layanan'}
          </p>
          <div className="ops-actions">
            <button
              onClick={() => {
                const at = atOffset(run.at, 1);
                operate(
                  {
                    type: 'observe',
                    node: incident.node,
                    serviceId: episode.serviceId,
                    health,
                    observedAt: at,
                  },
                  at,
                );
              }}
            >
              Catat bukti pemeriksaan
            </button>
            <button
              onClick={() =>
                operate({ type: 'verify-recovery', episodeId: episode.id })
              }
            >
              Verifikasi pemulihan
            </button>
            <button
              onClick={() => operate({ type: 'close', episodeId: episode.id })}
            >
              Ajukan penutupan kasus
            </button>
            <button
              onClick={() => operate({ type: 'advance' }, atOffset(run.at, 16))}
            >
              Majukan jam 16 menit
            </button>
            {episode.recovery === 'residual' &&
              !state.handoffs.has(episode.id) && (
                <button
                  onClick={() =>
                    operate({
                      type: 'request-residual-handoff',
                      episodeId: episode.id,
                    })
                  }
                >
                  Teruskan kasus residual
                </button>
              )}
          </div>
        </section>
      )}
      {!!cohort.length && (
        <section className="panel stack">
          <h2>Episode layanan</h2>
          <div className="ops-actions">
            <label>
              Cari episode
              <input
                value={query}
                maxLength={36}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
              />
            </label>
            <label>
              Hasil verifikasi
              <select
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value);
                  setPage(0);
                }}
              >
                <option value="all">Semua hasil</option>
                {Object.entries(recoveryLabels).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div
            className="data-table"
            role="region"
            aria-label="Tabel episode layanan"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th>Kasus</th>
                  <th>Pemulihan</th>
                  <th>Konfirmasi pelanggan</th>
                  <th>Pemberitahuan</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(page * 10, page * 10 + 10).map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.id}</th>
                    <td>{recoveryLabels[row.recovery]}</td>
                    <td>
                      {row.customerConfirmedAt
                        ? wib(row.customerConfirmedAt)
                        : 'Belum diterima'}
                    </td>
                    <td>
                      {state.notifications.get(row.id)?.state === 'delivered'
                        ? 'Terkirim'
                        : state.notifications.has(row.id)
                          ? 'Ditahan'
                          : 'Belum diproses'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ops-actions">
            <button disabled={page === 0} onClick={() => setPage(page - 1)}>
              Sebelumnya
            </button>
            <span>{rows.length} hasil</span>
            <button
              disabled={(page + 1) * 10 >= rows.length}
              onClick={() => setPage(page + 1)}
            >
              Berikutnya
            </button>
          </div>
        </section>
      )}
      <section className="panel stack">
        <h2>Linimasa audit simulasi</h2>
        {events.length ? (
          <ol className="ops-list">
            {events.slice(-36).map((event) => (
              <li key={event.eventId}>
                <span>
                  {wib(event.at)} · {event.actor}
                </span>
                <span>
                  {event.type === 'incident'
                    ? incidentLabels[event.incident.status]
                    : event.type === 'report'
                      ? `Laporan ${event.serviceId}`
                      : event.type === 'notification'
                        ? `${event.notification.episodeId} · ${event.notification.state === 'delivered' ? 'Terkirim' : 'Ditahan'}`
                        : event.type === 'blocked'
                          ? `Diblokir · ${event.reason}`
                          : ''}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p>Belum ada aktivitas untuk gangguan ini.</p>
        )}
      </section>
    </>
  );
}

function Handoffs({ run, operate }: { run: Run; operate: Operate }) {
  const state = project(run.events);
  const requests = [...state.handoffs.values()].filter(
    (item) => !state.episodes.get(item.episodeId)?.closedAt,
  );
  const [selected, setSelected] = useState('');
  const handoff =
    requests.find((item) => item.episodeId === selected) ?? requests[0];
  if (!handoff)
    return (
      <p className="panel">Belum ada permintaan alih tangan dalam sesi ini.</p>
    );
  const view = viewCustomer(run, handoff.serviceId, true, handoff.episodeId);
  const episode: Episode | undefined = view.episode;
  const updates = run.events.filter(
    (event) =>
      (event.type === 'handoff' &&
        event.handoff.episodeId === handoff.episodeId) ||
      (event.type === 'support-update-suppressed' &&
        event.episodeId === handoff.episodeId),
  );
  return (
    <div className="ops-grid">
      <section className="panel stack">
        <h2>Antrean bantuan · {requests.length}</h2>
        <ul className="ops-list">
          {requests.map((item) => (
            <li key={item.episodeId}>
              <button
                aria-pressed={item.episodeId === handoff.episodeId}
                onClick={() => setSelected(item.episodeId)}
              >
                {item.episodeId} ·{' '}
                {item.claimedAt ? 'Ditangani' : 'Menunggu petugas'}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel stack">
        <h2>{handoff.episodeId}</h2>
        <p>
          Layanan {handoff.serviceId} ·{' '}
          {handoff.reason === 'residual'
            ? 'Kendala masih berlanjut'
            : 'Pelanggan meminta petugas'}
        </p>
        <p>
          Dibuat {wib(handoff.at)} · Usia{' '}
          {Math.floor((Date.parse(run.at) - Date.parse(handoff.at)) / 60000)}{' '}
          menit simulasi
        </p>
        {episode?.incidentId && (
          <Link to={`/ops/incidents/${episode.incidentId}`}>
            {episode.incidentId}
          </Link>
        )}
        <p>
          {view.status} ·{' '}
          {view.optedIn
            ? 'Pembaruan proaktif diizinkan'
            : 'Pembaruan proaktif tidak diizinkan'}
        </p>
        <p>
          {handoff.claimedAt
            ? 'Penanggung jawab: Petugas simulasi'
            : 'Menunggu penanggung jawab'}
        </p>
        {view.facts?.arrivalWindow && (
          <p>
            Jendela kedatangan {wib(view.facts.arrivalWindow.start)} –{' '}
            {wib(view.facts.arrivalWindow.end)}
          </p>
        )}
        {view.order && (
          <Link to={`/technician/work-order/${view.order.id}`}>
            {view.order.id}
          </Link>
        )}
        <div className="ops-actions">
          <button
            disabled={!!handoff.claimedAt}
            onClick={() =>
              operate({
                type: 'handle-handoff',
                action: 'claim',
                episodeId: handoff.episodeId,
              })
            }
          >
            Ambil kasus
          </button>
          <button
            disabled={!handoff.claimedAt || !!handoff.updateAt}
            onClick={() =>
              operate({
                type: 'handle-handoff',
                action: 'send-update',
                episodeId: handoff.episodeId,
              })
            }
          >
            Kirim pembaruan simulasi
          </button>
          <button
            disabled={!handoff.claimedAt || !!handoff.examiningAt}
            onClick={() =>
              operate({
                type: 'handle-handoff',
                action: 'continue-check',
                episodeId: handoff.episodeId,
              })
            }
          >
            Lanjutkan pemeriksaan
          </button>
        </div>
        <h3>Riwayat penanganan</h3>
        <ol className="ops-list">
          {updates.map((event) => (
            <li key={event.eventId}>
              {wib(event.at)} ·{' '}
              {event.type === 'support-update-suppressed'
                ? 'Pembaruan ditahan karena persetujuan'
                : event.type === 'handoff'
                  ? event.action
                    ? {
                        claim: 'Kasus diambil petugas',
                        'send-update': 'Pembaruan terkirim',
                        'continue-check': 'Pemeriksaan dilanjutkan',
                      }[event.action]
                    : 'Permintaan tercatat'
                  : ''}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
