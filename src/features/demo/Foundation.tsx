import { useCustomerSession } from '../customer/session';
import { Link, NavLink } from 'react-router-dom';
import { computeScenario } from '../../analytics/scenario';
import { fixtureSchema, scenarios } from '../../domain/fixture';
import type { ScenarioId } from '../../domain/fixture';
import { runCanonical } from '../../domain/scenarios';
import fixtureInput from '../../data/fixture.v1.json';
import manifest from '../../data/scenario-manifest.v1.json' with { type: 'json' };

const fixture = fixtureSchema.parse(fixtureInput);
const idNumber = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
function requiredCheckpoint(
  scenario: ReturnType<typeof runCanonical>,
  label: string,
) {
  const checkpoint = scenario.find((step) => step.label === label);
  if (!checkpoint) throw new Error(`Missing scenario checkpoint: ${label}`);
  return computeScenario(checkpoint.run);
}

export function FoundationHome() {
  const recovery = runCanonical(fixture, 'S3');
  const notified = requiredCheckpoint(recovery, 'notified');
  const mature = requiredCheckpoint(recovery, 'mature');
  return (
    <div className="stack">
      <div className="hero">
        <section className="stack">
          <h1>Dari gangguan area hingga pemulihan tiap layanan</h1>
          <p>
            Ikuti pemeriksaan jaringan, pemberitahuan pelanggan, dan verifikasi
            koneksi layanan dalam simulasi Mora+.
          </p>
          <div className="hero-actions">
            <Link className="action" to="/demo">
              Mulai simulasi WhatsApp
            </Link>
            <Link className="secondary-action" to="/demo/s1">
              Lihat skenario layanan
            </Link>
            <Link className="secondary-action" to="/observed">
              Jelajahi data jaringan
            </Link>
          </div>
        </section>
        <section className="panel stack" aria-labelledby="trace-heading">
          <p className="disclosure">
            Simulasi alur layanan · Skenario S1 dan S3
          </p>
          <h2 id="trace-heading">Jejak gangguan hingga pemulihan</h2>
          <ol className="trace">
            <li>
              Gangguan area terkonfirmasi
              <output>{notified.affected} layanan terdampak</output>
            </li>
            <li>
              Pemberitahuan layanan
              <output>
                {notified.delivered} pemberitahuan terkirim dalam simulasi
              </output>
            </li>
            <li>
              Pemeriksaan tiap layanan setelah 24 jam
              <output>
                {mature.verified} dari {mature.affected} layanan terverifikasi
              </output>
            </li>
          </ol>
          <dl className="cohort">
            <div>
              <dt>Terverifikasi</dt>
              <dd>{mature.verified}</dd>
            </div>
            <div>
              <dt>Masih terganggu</dt>
              <dd>{mature.residual}</dd>
            </div>
            <div>
              <dt>Belum diketahui</dt>
              <dd>{mature.unknown}</dd>
            </div>
          </dl>
        </section>
      </div>
      <section className="demo-guide stack" aria-labelledby="demo-guide-title">
        <h2 id="demo-guide-title">Pilih alur demo</h2>
        <ul>
          {scenarios.map((scenario) => (
            <li key={scenario}>
              <Link to={`/demo/${scenario.toLowerCase()}`}>
                {manifest.scenarios[scenario]}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const descriptions: Record<string, string> = {
  initial: 'Kondisi awal',
  confirmed: 'Gangguan area terkonfirmasi',
  notified: 'Pemberitahuan diproses',
  'timed-notified': 'S1 alternatif · Pembaruan pertama berwaktu',
  replayed: 'Perintah yang sama diulang',
  'two-distinct': 'Dua layanan melapor',
  'before-review': 'Kandidat menunggu peninjauan NOC',
  'after-review': 'Kandidat disetujui NOC',
  'area-restored': 'Area dinyatakan pulih',
  checked: 'Pengecekan tiap layanan',
  'customer-confirmed': 'Pelanggan mengonfirmasi pemulihan',
  mature: 'Jendela verifikasi 24 jam selesai',
};
export function ScenarioPreview({ scenario }: { scenario: ScenarioId }) {
  const steps = runCanonical(fixture, scenario);
  const session = useCustomerSession();
  const live =
    !session.run.variant && session.scenario === scenario
      ? computeScenario(session.run)
      : null;
  return (
    <div className="stack">
      <p className="disclosure">
        Simulasi alur layanan · {fixture.fixtureVersion}
      </p>
      <h1>{manifest.scenarios[scenario]}</h1>
      <nav aria-label="Pilihan skenario">
        {scenarios.map((id) => (
          <NavLink key={id} to={`/demo/${id.toLowerCase()}`}>
            {id}
          </NavLink>
        ))}
      </nav>
      {live && (
        <p className="disclosure">
          Sesi pelanggan ·{' '}
          {descriptions[session.checkpoint] ?? 'Jadwal kedatangan disetujui'} ·{' '}
          {live.uniqueReports} layanan melapor · {live.delivered} pemberitahuan
          terkirim
        </p>
      )}
      <section className="panel stack" aria-labelledby="checkpoints">
        <h2 id="checkpoints">Hasil per langkah</h2>
        <p className="disclosure">
          Pilih langkah untuk membuka kondisi tersebut pada layanan pelanggan.
        </p>
        <ol className="trace">
          {steps.map(({ label, run }) => {
            const metric = computeScenario(run);
            const summary =
              scenario === 'S2'
                ? `${metric.uniqueReports} layanan melapor · ${metric.candidates} kandidat · ${metric.confirmed} gangguan terkonfirmasi`
                : scenario === 'S1'
                  ? `${metric.affected} terdampak · ${metric.delivered} terkirim · ${metric.suppressed} tidak dikirim`
                  : `${metric.verified} terverifikasi · ${metric.residual} masih terganggu · ${metric.unknown} belum diketahui`;
            return (
              <li key={label}>
                {descriptions[label] ?? 'Jadwal kedatangan disetujui'}
                {' · '}
                <Link
                  to="/customer"
                  onClick={() => session.load(scenario, label)}
                >
                  Buka layanan pada langkah ini
                </Link>
                <output>{summary}</output>
                {metric.vrc !== null && (
                  <output>
                    Verifikasi dalam 24 jam {idNumber.format(metric.vrc * 100)}%
                  </output>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
