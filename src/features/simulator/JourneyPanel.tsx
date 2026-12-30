import { Link } from 'react-router-dom';
import { commercialAccount } from '../../domain/commercial';
import { project } from '../../domain/events';
import { originLabels } from '../../domain/lifecycle-contract';
import { demoPlans, mask } from '../../data/lifecycle.v1';
import { viewCustomer, wib } from '../customer/customer-model';
import type { useCustomerSession } from '../customer/session';
import { rupiah } from '../customer/CommerceCards';

const stages = [
  'Deteksi atau laporan',
  'Konfirmasi dan pemberitahuan',
  'Diagnosis dan penjelasan',
  'Penanganan dan eskalasi',
  'Verifikasi per layanan',
  'Tindak lanjut pelanggan',
];
const usageLabels = {
  WFH: 'Kerja dari rumah',
  gaming: 'Bermain gim',
  streaming: 'Streaming',
  browsing: 'Penelusuran umum',
  unknown: 'Belum dinyatakan',
};

export function JourneyPanel({
  session,
}: {
  session: ReturnType<typeof useCustomerSession>;
}) {
  const { run, persona, verified } = session;
  const view = viewCustomer(run, persona, verified);
  const account = verified ? commercialAccount(run, persona) : null;
  const { service, episode, facts } = view;
  const state = project(run.events);
  const incident = episode?.incidentId
    ? state.incidents.get(episode.incidentId)
    : undefined;
  const classification = incident?.origin ?? episode?.origin;
  const flags = [
    Boolean(episode),
    Boolean(incident?.confirmedAt),
    Boolean(facts?.explanation && classification !== 'unclassified'),
    Boolean(view.order ?? view.handoff ?? episode?.evidenceAt),
    episode?.recovery === 'verified',
    Boolean(episode?.closedAt),
  ];
  const current = flags.findLastIndex(Boolean);
  return (
    <div className="journey-panel">
      <div className="rail-title">
        <h2>Perjalanan pelanggan</h2>
        <p>Bukti dan status layanan</p>
      </div>
      {service && account ? (
        <>
          <dl className="journey-facts">
            <div>
              <dt>Pelanggan fiktif</dt>
              <dd>
                {mask(persona)} · {service.areaAlias}
              </dd>
            </div>
            <div>
              <dt>Paket langganan</dt>
              <dd>
                {demoPlans[account.plan].name} ·{' '}
                {rupiah(demoPlans[account.plan].monthly)}/bulan
              </dd>
            </div>
            <div>
              <dt>Penggunaan dinyatakan</dt>
              <dd>{usageLabels[view.preference?.usage ?? 'unknown']}</dd>
            </div>
            <div>
              <dt>Status layanan</dt>
              <dd
                className={
                  episode?.recovery === 'verified'
                    ? 'journey-verified'
                    : undefined
                }
              >
                {view.status}
              </dd>
            </div>
            <div>
              <dt>Klasifikasi</dt>
              <dd>
                {classification
                  ? originLabels[classification]
                  : facts?.candidate
                    ? 'Kandidat gangguan area'
                    : episode
                      ? 'Penyebab sedang diperiksa'
                      : 'Belum ada insiden'}
              </dd>
            </div>
            {episode && (
              <div>
                <dt>Kasus</dt>
                <dd>
                  <Link to={`/customer/case/${episode.id}`}>{episode.id}</Link>
                </dd>
              </div>
            )}
          </dl>
        </>
      ) : (
        <p className="sim-note">
          Pilih nomor demo untuk melihat layanan, kasus, dan bukti pelanggan.
        </p>
      )}
      <ol className="journey-steps" aria-label="Tahap perjalanan layanan">
        {stages.map((label, index) => (
          <li
            key={label}
            aria-current={index === current ? 'step' : undefined}
            data-complete={flags[index]}
          >
            <span className="journey-marker" aria-hidden="true">
              {flags[index] ? '✓' : index + 1}
            </span>
            <span>
              {label}
              <span className="sim-sr">
                {' '}
                · {flags[index] ? 'tercatat' : 'belum tercatat'}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {account && (
        <>
          <EventEvidencePanel session={session} />
          <label className="journey-usage">
            Ubah penggunaan demo
            <select
              value={view.preference?.usage ?? 'unknown'}
              onChange={(event) => {
                const usage = event.target.value as keyof typeof usageLabels;
                if (Object.hasOwn(usageLabels, usage))
                  session.dispatch({
                    type: 'customer-preferences',
                    serviceId: persona,
                    verified: true,
                    usage,
                    presentation: view.preference?.presentation ?? 'concise',
                  });
              }}
            >
              {Object.entries(usageLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <section className="journey-block" aria-label="Hasil komersial demo">
            <h3>Hasil komersial</h3>
            <p>
              {account.invoice.status === 'paid'
                ? 'Tagihan lunas dalam simulasi'
                : account.invoice.status === 'overdue'
                  ? 'Tagihan melewati jatuh tempo'
                  : 'Tagihan demo belum dibayar'}
            </p>
            {account.offer('upgrade')?.status === 'accepted' && (
              <p>Upgrade paket aktif dalam simulasi</p>
            )}
            {account.offer('loyalty')?.status === 'accepted' && (
              <p>Apresiasi demo diterima</p>
            )}
            <button
              disabled={!account.marketing}
              className="sim-secondary"
              onClick={() =>
                session.dispatch({
                  type: 'marketing-opt-out',
                  serviceId: persona,
                  verified: true,
                })
              }
            >
              {account.marketing
                ? 'Hentikan promosi demo'
                : 'Promosi tidak aktif'}
            </button>
          </section>
        </>
      )}
    </div>
  );
}

function EventEvidencePanel({
  session,
}: {
  session: ReturnType<typeof useCustomerSession>;
}) {
  const { run, persona } = session;
  const view = viewCustomer(run, persona, session.verified);
  const events = run.events.filter(
    (row) =>
      (row.type === 'episode' && row.episode.serviceId === persona) ||
      (row.type === 'observation' && row.observation.serviceId === persona) ||
      (row.type === 'work-order' &&
        view.history.some((episode) => episode.id === row.order.episodeId)) ||
      (row.type === 'incident' &&
        row.incident.status !== 'candidate' &&
        view.episode?.incidentId === row.incident.id) ||
      (row.type === 'commercial' && row.serviceId === persona) ||
      (row.type === 'notification' && row.notification.serviceId === persona),
  );
  const evidence = events.findLast((event) => event.type === 'observation');
  const latest = events.at(-1);
  return (
    <section className="journey-block" aria-label="Bukti peristiwa">
      <h3>Bukti terbaru</h3>
      {evidence?.type === 'observation' ? (
        <>
          <p>
            {evidence.observation.health === 'HEALTHY'
              ? 'Sinyal layanan sehat'
              : evidence.observation.health === 'DEGRADED'
                ? 'Sinyal layanan terganggu'
                : 'Sinyal layanan belum diketahui'}
          </p>
          <p className="sim-note">
            {wib(evidence.observation.observedAt)} · Pemeriksaan jaringan
            simulasi
          </p>
        </>
      ) : (
        <p className="sim-note">Belum ada hasil pemeriksaan individual.</p>
      )}
      {latest && (
        <p className="sim-note">
          Peristiwa #{latest.sequence} · {wib(latest.at)} · {latest.actor}
        </p>
      )}
      <Link to="/audit">Lihat log audit</Link>
    </section>
  );
}
