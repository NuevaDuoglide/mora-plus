import { summarizeCommercial } from '../../domain/commercial';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { businessSnapshot } from '../../analytics/metrics';
import {
  download,
  formatCsv,
  metricEventEvidence,
} from '../../analytics/evidence';
import { nodes } from '../../domain/fixture';
import type { ScenarioFilter } from '../../analytics/scenario';
import { useCustomerSession } from '../customer/session';
import { wib } from '../customer/customer-model';
import { incidentLabels } from '../operations/operations-model';
import './dashboard.css';

type Snapshot = ReturnType<typeof businessSnapshot>;
type Row = Snapshot['metrics'][number];
const percent = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const recoveryLabels = {
  verified: 'Terverifikasi',
  residual: 'Masih terganggu',
  unknown: 'Belum diketahui',
  pending: 'Dalam pemeriksaan',
} as const;
const states = ['verified', 'residual', 'unknown', 'pending'] as const;

function MetricDetails({ row, snapshot }: { row: Row; snapshot: Snapshot }) {
  return (
    <details>
      <summary>Metode dan bukti</summary>
      <p>{row.formula}</p>
      <p>
        Pembilang {row.numerator ?? 'N/A'} · Penyebut {row.denominator ?? 'N/A'}{' '}
        · {row.maturity}
      </p>
      <p>
        {row.window} · {wib(snapshot.asOf)} ·{' '}
        {snapshot.variant ?? snapshot.scenarioId} · {snapshot.fixtureVersion}
      </p>
      {row.unavailable && <p>{row.unavailable}</p>}
      {row.evidence.length > 0 && (
        <details>
          <summary>Bukti terkait ({row.evidence.length})</summary>
          <p className="evidence-ids">{row.evidence.join(', ')}</p>
        </details>
      )}
    </details>
  );
}

function valueOf(row: Row) {
  return row.value === null
    ? 'N/A'
    : row.unit === 'ratio'
      ? percent.format(row.value)
      : String(row.value);
}

function exportSnapshot(snapshot: Snapshot, format: 'csv' | 'json') {
  const {
    metrics,
    events,
    filter,
    runId,
    scenarioId,
    variant,
    fixtureVersion,
    sourceKind,
    asOf,
    episodeIds,
    cutoffs,
  } = snapshot;
  const rows = metrics.map((row) => ({
    ...row,
    runId,
    scenarioId,
    ...(variant ? { variant } : {}),
    fixtureVersion,
    sourceKind,
    asOf,
    synthetic: true,
    cohort: filter.node ?? 'all',
    incidentStatus: filter.status ?? 'all',
    evidence: row.evidence.join(' | '),
    episodeIds: episodeIds.join(' | '),
  }));
  if (format === 'csv')
    download(
      `mora-plus-dampak-${variant ?? scenarioId}.csv`,
      formatCsv(rows),
      'text/csv;charset=utf-8',
    );
  else
    download(
      `mora-plus-dampak-${variant ?? scenarioId}.json`,
      JSON.stringify(
        { rows, windows: cutoffs, events: events.map(metricEventEvidence) },
        null,
        2,
      ),
      'application/json',
    );
}

export function Business() {
  const { run } = useCustomerSession();
  const [filter, setFilter] = useState<ScenarioFilter>({});
  const snapshot = businessSnapshot(run, filter);
  const metric = (id: Row['id']) =>
    snapshot.metrics.find((row) => row.id === id)!;
  const grossCohort = snapshot.recovery;
  const moments = new Map<
    string,
    { at: string; label: string; count: number }
  >();
  for (const event of snapshot.events) {
    const label =
      event.type === 'incident' && event.incident.status === 'confirmed'
        ? 'Gangguan terkonfirmasi'
        : event.type === 'incident' && event.incident.status === 'restored'
          ? 'Area dinyatakan pulih'
          : event.type === 'notification' &&
              event.notification.state === 'delivered'
            ? 'Pemberitahuan awal terkirim'
            : event.type === 'episode' && event.episode.verifiedAt === event.at
              ? 'Pemulihan layanan terverifikasi'
              : event.type === 'report'
                ? 'Laporan diterima'
                : null;
    if (!label) continue;
    const key = `${event.at}:${label}`;
    const previous = moments.get(key);
    moments.set(key, {
      at: event.at,
      label,
      count: (previous?.count ?? 0) + 1,
    });
  }
  const commercial = run.variant ? summarizeCommercial(run) : null;
  const timeline = [...moments.values()].slice(-12);
  return (
    <div className="dashboard stack">
      <header className="stack">
        <p className="disclosure">
          Simulasi alur layanan · {run.variant ?? run.scenarioId} ·{' '}
          {run.fixture.fixtureVersion} · {wib(run.at)}
        </p>
        <h1>Dampak layanan</h1>
        <p>
          Tinjau jangkauan pemberitahuan dan pemulihan per layanan pada sesi
          demo aktif.
        </p>
        <nav aria-label="Menu dampak">
          <Link to="/business/economics">Ekonomi pilot</Link>
          <Link to="/audit">Audit dan sumber</Link>
          <Link to="/observed">Konteks jaringan publik</Link>
        </nav>
      </header>
      <section className="panel stack" aria-labelledby="scope">
        <h2 id="scope">Cakupan sesi</h2>
        <div className="dash-actions">
          <label>
            Simpul
            <select
              value={filter.node ?? ''}
              onChange={(event) => {
                const node = nodes.find((item) => item === event.target.value);
                setFilter((previous) => ({ ...previous, node }));
              }}
            >
              <option value="">Semua simpul</option>
              {nodes.map((node) => (
                <option key={node}>{node}</option>
              ))}
            </select>
          </label>
          <label>
            Status insiden
            <select
              value={filter.status ?? ''}
              onChange={(event) => {
                const status = event.target.value;
                if (
                  status === '' ||
                  status === 'candidate' ||
                  status === 'confirmed' ||
                  status === 'restored' ||
                  status === 'rejected'
                )
                  setFilter((previous) => ({
                    ...previous,
                    status: status || undefined,
                  }));
              }}
            >
              <option value="">Semua status</option>
              {Object.entries(incidentLabels).map(([id, label]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button onClick={() => setFilter({})}>Reset filter</button>
        </div>
        <p className="disclosure">
          {filter.node ?? 'Semua simpul'} ·{' '}
          {filter.status ? incidentLabels[filter.status] : 'Semua status'} ·
          Satu sesi aktif
        </p>
      </section>
      <div className="metric-band">
        {(['affected', 'delivery', 'verified', 'residual'] as const).map(
          (id) => {
            const row = metric(id);
            return (
              <section className="panel stack" key={id}>
                <h2>
                  {id === 'residual'
                    ? 'Residual dan belum diketahui'
                    : row.label}
                </h2>
                <strong className="metric-number">
                  {id === 'residual'
                    ? `${snapshot.summary.residual} / ${snapshot.summary.unknown}`
                    : valueOf(row)}
                </strong>
                <p className="disclosure">
                  {id === 'affected'
                    ? `Dari ${row.denominator} layanan aktif dalam cakupan`
                    : id === 'residual'
                      ? `Dari ${grossCohort.total} episode terdampak`
                      : row.value === null
                        ? id === 'verified' && grossCohort.total
                          ? 'Belum matang'
                          : row.unavailable
                        : `${row.numerator} dari ${row.denominator} episode`}
                </p>
                <MetricDetails row={row} snapshot={snapshot} />
              </section>
            );
          },
        )}
      </div>
      <div className="dash-grid">
        <section className="panel stack" aria-labelledby="cohort-chart">
          <h2 id="cohort-chart">Status pemulihan per episode</h2>
          <p>
            Konfirmasi pemulihan area memulai pemeriksaan per layanan. Hasil
            pelanggan dicatat terpisah.
          </p>
          {grossCohort.total ? (
            <div className="recovery-bar" aria-hidden="true">
              {states
                .filter((key) => grossCohort[key] > 0)
                .map((key) => (
                  <div
                    key={key}
                    className={`recovery-${key}`}
                    style={{ flexGrow: grossCohort[key] }}
                    title={`${recoveryLabels[key]} · ${grossCohort[key]} · ${percent.format(grossCohort[key] / grossCohort.total)} · Simulasi`}
                  />
                ))}
            </div>
          ) : (
            <p>Belum ada episode pada cakupan ini.</p>
          )}
          <table>
            <thead>
              <tr>
                <th scope="col">Kondisi saat ini</th>
                <th scope="col">Episode</th>
                <th scope="col">Proporsi</th>
              </tr>
            </thead>
            <tbody>
              {states.map((key) => (
                <tr key={key}>
                  <th scope="row">
                    <span
                      className={`recovery-key recovery-${key}`}
                      aria-hidden="true"
                    />
                    {recoveryLabels[key]}
                  </th>
                  <td>{grossCohort[key]}</td>
                  <td>
                    {grossCohort.total
                      ? percent.format(grossCohort[key] / grossCohort.total)
                      : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Konfirmasi pelanggan · {snapshot.summary.customerConfirmed} /{' '}
            {grossCohort.total} episode terdampak
          </p>
          <MetricDetails row={metric('confirmed')} snapshot={snapshot} />
          <MetricDetails row={metric('unknown')} snapshot={snapshot} />
        </section>
        <section className="panel stack">
          <h2>Jalur pemberitahuan awal</h2>
          <dl className="dash-list">
            {Object.entries({
              'Episode terdampak': snapshot.journey.affected,
              'Keputusan kirim tercatat': snapshot.journey.evaluated,
              'Memenuhi syarat': snapshot.journey.eligible,
              Terkirim: snapshot.journey.delivered,
              Ditahan: snapshot.journey.suppressed,
              'Respons terhadap pemberitahuan': 'N/A',
            }).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="disclosure">
            Fixture belum menautkan respons pelanggan langsung ke tanda terima.
          </p>
        </section>
      </div>
      {commercial && (
        <section className="panel stack" aria-labelledby="commercial-outcomes">
          <h2 id="commercial-outcomes">Hasil komersial simulasi</h2>
          <p className="disclosure">
            Seluruh pelanggan di sesi aktif · Filter jaringan berlaku pada
            bagian layanan
          </p>
          <dl className="dash-list">
            <div>
              <dt>Pengingat tagihan terkirim</dt>
              <dd>{commercial.reminders}</dd>
            </div>
            <div>
              <dt>Tagihan dibayar</dt>
              <dd>{commercial.payments}</dd>
            </div>
            <div>
              <dt>Upgrade diaktifkan</dt>
              <dd>{commercial.upgrades}</dd>
            </div>
            <div>
              <dt>Apresiasi diterima</dt>
              <dd>{commercial.rewards}</dd>
            </div>
            <div>
              <dt>Pengiriman ditahan</dt>
              <dd>{commercial.suppressed}</dd>
            </div>
          </dl>
        </section>
      )}
      <section className="panel stack">
        <h2>Operasi dan kualitas data</h2>
        <dl className="dash-list">
          {snapshot.metrics.slice(6).map((row) => (
            <div key={row.id}>
              <dt>{row.label}</dt>
              <dd>
                {valueOf(row)}
                {(row.id === 'eta' || row.id === 'etaLatest') && row.denominator
                  ? ` · ${row.numerator}/${row.denominator}`
                  : ''}
              </dd>
              <dd className="dash-method">
                <MetricDetails row={row} snapshot={snapshot} />
              </dd>
            </div>
          ))}
        </dl>
        {snapshot.timing.samples === null &&
          !run.variant &&
          run.scenarioId === 'S1' && (
            <p className="disclosure">
              Waktu pembaruan tersedia pada{' '}
              <Link to="/demo/s1">langkah S1 alternatif berwaktu</Link>.
            </p>
          )}
        {snapshot.arrivals.timed === 1 && (
          <p className="disclosure">Sampel kedatangan satu perintah kerja.</p>
        )}
      </section>
      <section className="panel stack">
        <h2>Hipotesis pilot</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Indikator</th>
              <th scope="col">Target pilot</th>
              <th scope="col">Sesi demo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Pemulihan terverifikasi</th>
              <td>+10 poin persentase vs pembanding</td>
              <td>{valueOf(metric('verified'))}</td>
            </tr>
            <tr>
              <th scope="row">Kontak manusia berulang</th>
              <td>Turun 15–20% vs pembanding</td>
              <td>{valueOf(metric('repeat'))}</td>
            </tr>
            <tr>
              <th scope="row">Pembaruan berguna pertama</th>
              <td>Median turun 30% vs pembanding</td>
              <td>{valueOf(metric('firstUpdate'))}</td>
            </tr>
            <tr>
              <th scope="row">Jangkauan pengiriman</th>
              <td>90%</td>
              <td>{valueOf(metric('delivery'))}</td>
            </tr>
          </tbody>
        </table>
        <p className="disclosure">
          Pembanding operasional untuk mengevaluasi target belum tersedia.
        </p>
      </section>
      <section className="panel stack">
        <h2>Linimasa sesi dan ekspor</h2>
        {timeline.length ? (
          <ol className="dash-events">
            {timeline.map((item) => (
              <li key={`${item.at}:${item.label}`}>
                {wib(item.at)} · {item.label} · {item.count} kejadian
              </li>
            ))}
          </ol>
        ) : (
          <p>Belum ada kejadian terkait pada cakupan ini.</p>
        )}
        <div className="dash-actions">
          <button onClick={() => exportSnapshot(snapshot, 'csv')}>
            Unduh dampak CSV
          </button>
          <button onClick={() => exportSnapshot(snapshot, 'json')}>
            Unduh dampak JSON
          </button>
        </div>
      </section>
    </div>
  );
}
