import { Link, useSearchParams } from 'react-router-dom';
import { manifestSchema, snapshotSchemas } from '../../data/provenance.mjs';
import { z } from 'zod';
import { SignalChart } from './SignalChart';
import '../business/dashboard.css';

const snapshots = import.meta.glob('../../data/public/*.json', {
  eager: true,
  import: 'default',
});
const snapshot = (file: string) => snapshots[`../../data/public/${file}`];
const manifest = manifestSchema.safeParse(snapshot('source-manifest.json'));
const observations = z
  .object({ rows: z.array(snapshotSchemas['network-observations.json']) })
  .safeParse(snapshot('network-observations.json'));
const products = z
  .object({ rows: z.array(snapshotSchemas['product-catalog.json']) })
  .safeParse(snapshot('product-catalog.json'));
const knowledge = z
  .object({ rows: z.array(snapshotSchemas['knowledge-references.json']) })
  .safeParse(snapshot('knowledge-references.json'));
const date = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});
const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });
const wib = (value: string) => date.format(new Date(value)) + ' WIB';

export function Observed() {
  const source = manifest.data?.sources.find(
    (item) => item.sourceId === 'atlas-id-1001' && item.status === 'accepted',
  );
  const [filters, setFilters] = useSearchParams();
  const provider = filters.get('source') === 'ioda' ? 'ioda' : 'atlas';
  const known = (observations.data?.rows ?? []).filter(
    (row) => row.source_id === source?.sourceId,
  );
  const starts = [...new Set(known.map((row) => row.bucket_start))].sort();
  const ends = [...new Set(known.map((row) => row.bucket_end))].sort();
  const from = starts.find((at) => at === filters.get('from')) ?? '';
  const to = ends.find((at) => at === filters.get('to')) ?? '';
  const rows = known.filter(
    (row) =>
      (!from || row.bucket_start >= from) && (!to || row.bucket_end <= to),
  );
  const missing = rows.filter((row) => row.value === null).length;
  function change(key: string, value: string) {
    const next = new URLSearchParams(filters);
    if (value) next.set(key, value);
    else next.delete(key);
    setFilters(next);
  }
  const ioda = manifest.data?.sources.find(
    (item) => item.sourceId === 'ioda-id-bgp',
  );
  return (
    <div className="stack observed-dashboard">
      <h1>Observasi jaringan publik historis</h1>
      <p>
        Pengukuran jaringan dari probe publik di Indonesia. Cakupannya terbatas
        pada sampel dan tujuan pengukuran RIPE Atlas. Atribusi operator tidak
        tersedia.
      </p>
      <div className="observed-controls">
        <label>
          Sumber observasi
          <select
            value={provider}
            onChange={(event) => change('source', event.target.value)}
          >
            <option value="atlas">RIPE Atlas · Sampel Indonesia</option>
            <option value="ioda">IODA · Indonesia</option>
          </select>
        </label>
        {provider === 'atlas' && starts.length > 0 && (
          <>
            <label>
              Mulai jendela
              <select
                value={from}
                onChange={(event) => change('from', event.target.value)}
              >
                <option value="">Awal snapshot</option>
                {starts.map((at) => (
                  <option key={at} value={at}>
                    {wib(at)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Akhir jendela
              <select
                value={to}
                onChange={(event) => change('to', event.target.value)}
              >
                <option value="">Akhir snapshot</option>
                {ends.map((at) => (
                  <option key={at} value={at}>
                    {wib(at)}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      {provider === 'ioda' ? (
        <section className="panel stack">
          <h2>IODA · Sinyal BGP Indonesia</h2>
          {ioda ? (
            <>
              <p>
                {ioda.validCount} nilai divalidasi · {ioda.missingCount} tidak
                tersedia
              </p>
              {ioda.observationStart && ioda.observationEnd && (
                <p className="disclosure">
                  {wib(ioda.observationStart)} sampai {wib(ioda.observationEnd)}
                </p>
              )}
              <p>
                Ketentuan sumber membatasi redistribusi seri. Lihat grafik pada
                dasbor resmi.
              </p>
              <a href="https://ioda.inetintel.cc.gatech.edu/country/ID">
                Buka IODA Indonesia
              </a>
            </>
          ) : (
            <p>Catatan validasi IODA belum tersedia.</p>
          )}
        </section>
      ) : source?.observationStart && source.observationEnd && known.length ? (
        <section className="panel stack section" aria-labelledby="atlas-title">
          <h2 id="atlas-title">RIPE Atlas · Jalur ke k.root-servers.net</h2>
          <p className="disclosure">
            {wib(source.observationStart)} sampai {wib(source.observationEnd)} ·
            Pengukuran 1001
          </p>
          <p>
            {rows.length - missing} / {rows.length} baris metrik tersedia pada
            jendela terpilih · {missing} tidak tersedia
          </p>
          {rows.length ? (
            <SignalChart rows={rows} />
          ) : (
            <p role="status">
              Tidak ada bucket pengukuran dalam jendela terpilih.
            </p>
          )}
          <details>
            <summary>Metode dan sumber</summary>
            <p>
              {source.scope.grain} · {source.sourceKind} ·{' '}
              {source.redistributionDecision}
            </p>
            <ul>
              {source.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="disclosure">
              SHA-256 paket:{' '}
              <code className="observed-hash">{source.outputSha256}</code>
            </p>
          </details>
          <p className="disclosure" id="observed-table-method">
            Agregat 15 menit · Minimal tiga probe per metrik · Diambil{' '}
            {wib(source.retrievedAt)}
          </p>
          <p
            className="disclosure observed-scroll-hint"
            id="observed-scroll-hint"
          >
            Geser tabel untuk melihat kolom sampel dan probe
          </p>
          <div
            className="data-table"
            tabIndex={0}
            role="region"
            aria-label="Tabel hasil RIPE Atlas"
            aria-describedby="observed-table-method"
          >
            <table>
              <caption className="observed-table-caption">
                Hasil pengukuran per bucket
              </caption>
              <thead>
                <tr>
                  <th scope="col">Waktu mulai</th>
                  <th scope="col">Metrik</th>
                  <th scope="col">Nilai</th>
                  <th scope="col">Sampel</th>
                  <th scope="col">Probe</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.observation_id}>
                    <th scope="row">{wib(row.bucket_start)}</th>
                    <td>
                      {row.metric_name === 'median_rtt'
                        ? 'Median RTT'
                        : 'Kehilangan paket'}
                    </td>
                    <td>
                      {row.value === null
                        ? 'Tidak tersedia'
                        : `${number.format(row.value)} ${row.unit}`}
                    </td>
                    <td>{row.valid_samples}</td>
                    <td>{row.distinct_probes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <a href="https://atlas.ripe.net/measurements/1001/">
              Sumber pengukuran RIPE Atlas
            </a>
          </p>
        </section>
      ) : (
        <p className="panel">
          Data observasi terverifikasi belum tersedia.{' '}
          <Link to="/demo">Buka simulasi layanan</Link>
        </p>
      )}
      {manifest.data?.sources.some(
        (item) => item.sourceId === 'ioda-id-bgp',
      ) && (
        <p>
          IODA menyediakan sinyal BGP Indonesia di{' '}
          <a href="https://ioda.inetintel.cc.gatech.edu/country/ID">
            dasbor IODA
          </a>
          .
        </p>
      )}
      <section
        className="panel stack section"
        aria-labelledby="references-title"
      >
        <h2 id="references-title">Referensi publik</h2>
        {products.data?.rows.map((row) => (
          <p key={row.reference_id}>
            <a href={row.url}>{row.name}</a> ·{' '}
            {number.format(row.advertised_speed_mbps)} Mbps sesuai katalog
          </p>
        ))}
        {knowledge.data?.rows.map((row) => (
          <p key={row.reference_id}>
            <a href={row.url}>{row.topic}</a> · {row.guidance}
          </p>
        ))}
      </section>
    </div>
  );
}
