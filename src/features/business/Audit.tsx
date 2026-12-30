import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auditTrail, download, formatCsv } from '../../analytics/evidence';
import {
  businessSnapshot,
  reconciliationValues,
} from '../../analytics/metrics';
import { runCanonical } from '../../domain/scenarios';
import expected from '../../data/expected_kpis.v1.json';
import { scenarios } from '../../domain/fixture';
import sourceInput from '../../data/public/source-manifest.json';
import { manifestSchema } from '../../data/provenance.mjs';
import { useCustomerSession } from '../customer/session';
import { wib } from '../customer/customer-model';
import { mockKnowledge } from '../../adapters/mock-agent';
import './dashboard.css';

const sources = manifestSchema.parse(sourceInput);
const pageSize = 15;
export function Audit() {
  const { run } = useCustomerSession();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const events = auditTrail(run.events);
  const types = [...new Set(events.map((item) => item.type))].sort();
  const filtered = events.filter(
    (item) =>
      (!type || item.type === type) &&
      [
        item.actor,
        item.type,
        item.id,
        item.reference,
        item.outcome,
        item.idempotencyKey,
      ].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const detail = filtered.find((item) => item.id === selected);
  const checks = scenarios.flatMap((scenario) =>
    runCanonical(run.fixture, scenario).flatMap(({ label, run: canonical }) => {
      const wanted = Object.entries(expected[scenario]).find(
        ([key]) => key === label,
      )?.[1];
      if (!wanted) return [];
      const observed = reconciliationValues(businessSnapshot(canonical));
      return Object.entries(wanted).flatMap(([key, value]) =>
        key in observed
          ? [
              {
                scenario,
                label,
                metric: key,
                expected: value,
                actual: observed[key as keyof typeof observed],
              },
            ]
          : [],
      );
    }),
  );
  const matched = checks.filter((check) =>
    Object.is(check.actual, check.expected),
  ).length;
  return (
    <div className="dashboard stack">
      <p className="disclosure">
        Simulasi alur layanan · {run.variant ?? run.scenarioId} ·{' '}
        {run.fixture.fixtureVersion} · {wib(run.at)}
      </p>
      <h1>Audit dan sumber data</h1>
      <p>
        Telusuri kejadian pada satu sesi. Register sumber publik tercantum
        terpisah.
      </p>
      <nav aria-label="Menu bukti">
        <Link to="/business">Dampak layanan</Link>
        <Link to="/observed">Observasi jaringan publik</Link>
      </nav>
      <section className="panel stack">
        <h2>Log kejadian simulasi</h2>
        <div className="dash-actions">
          <label>
            Cari kejadian
            <input
              maxLength={64}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
            />
          </label>
          <label>
            Jenis kejadian
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(0);
              }}
            >
              <option value="">Semua jenis</option>
              {types.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="disclosure">
          {filtered.length} dari {events.length} kejadian · ID sesi {run.id}
        </p>
        <div
          className="data-table"
          role="region"
          aria-label="Tabel audit simulasi"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Waktu</th>
                <th scope="col">Pelaku</th>
                <th scope="col">Kejadian</th>
                <th scope="col">Rujukan</th>
                <th scope="col">Hasil</th>
                <th scope="col">Detail</th>
              </tr>
            </thead>
            <tbody>
              {filtered
                .slice(page * pageSize, (page + 1) * pageSize)
                .map((item) => (
                  <tr key={item.id}>
                    <th scope="row">{wib(item.at)}</th>
                    <td>{item.actor}</td>
                    <td>{item.type}</td>
                    <td>{item.reference || '—'}</td>
                    <td>{item.outcome}</td>
                    <td>
                      <button
                        aria-label={`Detail kejadian ${item.sequence}`}
                        aria-pressed={selected === item.id}
                        onClick={() => setSelected(item.id)}
                      >
                        #{item.sequence}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="dash-actions">
          <button disabled={page === 0} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>
            Halaman {page + 1} /{' '}
            {Math.max(1, Math.ceil(filtered.length / pageSize))}
          </span>
          <button
            disabled={(page + 1) * pageSize >= filtered.length}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
        {detail && (
          <aside className="audit-detail stack" aria-label="Detail jejak audit">
            <h3>Kejadian {detail.sequence}</h3>
            <p>
              {detail.type} · {detail.reference || 'Sesi'} ·{' '}
              {detail.before ? `${detail.before} → ` : ''}
              {detail.outcome}
            </p>
            <p className="evidence-ids">
              ID {detail.id} · Kunci idempotensi {detail.idempotencyKey}
            </p>
          </aside>
        )}
        <div className="dash-actions">
          <button
            disabled={!filtered.length}
            onClick={() =>
              download(
                'mora-plus-audit.csv',
                formatCsv(filtered),
                'text/csv;charset=utf-8',
              )
            }
          >
            Unduh audit CSV
          </button>
          <button
            disabled={!filtered.length}
            onClick={() =>
              download(
                'mora-plus-audit.json',
                JSON.stringify(filtered, null, 2),
                'application/json',
              )
            }
          >
            Unduh audit JSON
          </button>
        </div>
      </section>
      <section className="panel stack">
        <h2>Rekonsiliasi fixture</h2>
        <p>
          {matched} / {checks.length} nilai checkpoint kanonis sesuai. Dihitung
          ulang dari fixture simulasi saat halaman dibuka.
        </p>
        <details>
          <summary>Nilai harapan dan hasil</summary>
          <div
            className="data-table"
            tabIndex={0}
            role="region"
            aria-label="Nilai rekonsiliasi"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Langkah</th>
                  <th scope="col">Metrik</th>
                  <th scope="col">Harapan</th>
                  <th scope="col">Aktual</th>
                </tr>
              </thead>
              <tbody>
                {checks.map((check) => (
                  <tr key={`${check.scenario}-${check.label}-${check.metric}`}>
                    <th scope="row">
                      {check.scenario} · {check.label}
                    </th>
                    <td>{check.metric}</td>
                    <td>{String(check.expected ?? 'N/A')}</td>
                    <td>{check.actual ?? 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <p>
          Pengetahuan agen · {mockKnowledge.entries[0]?.id} · persetujuan
          skenario. Integrasi layanan resmi menunggu otorisasi.
        </p>
      </section>
      <section className="panel stack">
        <h2>Register sumber publik</h2>
        <p>
          Observasi historis, agregat publik, dan referensi publik memakai
          catatan sumber tersendiri. Skenario layanan adalah simulasi. Model
          ekonomi memakai asumsi ilustratif.
        </p>
        <ul className="dash-events">
          {sources.sources.map((source) => (
            <li key={source.sourceId}>
              <a
                href={
                  source.sourceId === 'atlas-id-1001'
                    ? 'https://atlas.ripe.net/measurements/1001/'
                    : source.sourceUrl
                }
              >
                {source.datasetName}
              </a>
              <p>
                {source.sourceKind} · {source.redistributionDecision} ·{' '}
                {source.validCount ?? 'N/A'} nilai valid ·{' '}
                {source.missingCount ?? 'N/A'} tidak tersedia
              </p>
              <p className="disclosure">
                {wib(source.retrievedAt)} · {source.scope.grain}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
