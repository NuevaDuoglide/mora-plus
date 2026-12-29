import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  assumptionKeys,
  calculateEconomics,
  parameters,
  presets,
} from '../../analytics/economics';
import { ProposalEconomics } from './ProposalEconomics';
import './dashboard.css';

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const qty = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
type Input = Record<(typeof assumptionKeys)[number], string>;
function fields(preset: (typeof presets)[number]): Input {
  return Object.fromEntries(
    assumptionKeys.map((key) => [key, String(preset.assumptions[key])]),
  ) as Input;
}
export function Economics() {
  const [search] = useSearchParams();
  return search.get('model') === 'v1' ? (
    <HistoricalEconomics />
  ) : (
    <ProposalEconomics />
  );
}

function HistoricalEconomics() {
  const [inputs, setInputs] = useState(fields(presets[0]));
  const [active, setActive] = useState<string | null>(presets[0].id);
  const result = calculateEconomics(
    Object.fromEntries(
      assumptionKeys.map((key) => [
        key,
        inputs[key].trim() ? Number(inputs[key]) : NaN,
      ]),
    ),
  );
  const waterfall = result
    ? [
        {
          label: 'Nilai yang dapat dihindari',
          start: 0,
          end: result.gross,
          value: result.gross,
        },
        {
          label: 'Balasan AI',
          start: result.gross,
          end: result.gross - result.ai,
          value: -result.ai,
        },
        {
          label: 'Pesan utilitas terpisah',
          start: result.gross - result.ai,
          end: result.gross - result.ai - result.utility,
          value: -result.utility,
        },
        {
          label: 'Biaya tetap',
          start: result.gross - result.ai - result.utility,
          end: result.net,
          value: -result.fixed,
        },
        { label: 'Hasil bersih', start: 0, end: result.net, value: result.net },
      ]
    : [];
  const low = Math.min(
    0,
    ...waterfall.flatMap(({ start, end }) => [start, end]),
  );
  const high = Math.max(
    0,
    ...waterfall.flatMap(({ start, end }) => [start, end]),
  );
  const span = high - low || 1;
  return (
    <div className="dashboard stack">
      <p className="disclosure">Asumsi ilustratif · Model historis v1</p>
      <h1>Ekonomi pilot layanan</h1>
      <p>
        Perkiraan per bulan dari asumsi proposal. Dampak kas dan tarif
        MyRepublic belum diukur.
      </p>
      <nav aria-label="Model ekonomi">
        <Link to="/business">Kembali ke dampak layanan</Link>
        <Link to="/business/economics">Model proposal v2</Link>
      </nav>
      <div className="dash-actions">
        {presets.map((preset) => (
          <button
            key={preset.id}
            aria-pressed={active === preset.id}
            onClick={() => {
              setInputs(fields(preset));
              setActive(preset.id);
            }}
          >
            {preset.name}
          </button>
        ))}
        <button
          onClick={() => {
            setInputs(fields(presets[0]));
            setActive(presets[0].id);
          }}
        >
          Reset asumsi
        </button>
      </div>
      <div className="dash-grid">
        <section className="panel stack">
          <h2>Proyeksi per bulan</h2>
          {result ? (
            <>
              <strong
                className={`metric-number ${result.net < 0 ? 'negative' : ''}`}
              >
                {money.format(result.net)}
              </strong>
              <div
                className="waterfall"
                aria-label="Komponen proyeksi biaya dan manfaat"
              >
                {waterfall.map((row) => (
                  <div key={row.label}>
                    <span>{row.label}</span>
                    <strong>{money.format(row.value)}</strong>
                    <div className="waterfall-track" aria-hidden="true">
                      <span
                        className="waterfall-zero"
                        style={{ left: `${(-low / span) * 100}%` }}
                      />
                      <span
                        className={
                          row.value < 0 ? 'waterfall-down' : 'waterfall-up'
                        }
                        style={{
                          left: `${((Math.min(row.start, row.end) - low) / span) * 100}%`,
                          width: `${(Math.abs(row.end - row.start) / span) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <dl className="dash-list">
                {Object.entries({
                  'Episode per bulan': qty.format(result.episodes),
                  'Kontak yang dapat dihindari': qty.format(
                    result.avoidedContacts,
                  ),
                  'Kunjungan yang dapat dihindari': qty.format(
                    result.avoidedDispatches,
                  ),
                  'Total biaya': money.format(result.cost),
                  'ROI ilustratif':
                    result.roi === null ? 'N/A' : percent.format(result.roi),
                  'Biaya variabel per episode': money.format(
                    result.variablePerEpisode,
                  ),
                  'Kontribusi per episode':
                    result.contribution === null
                      ? 'N/A'
                      : money.format(result.contribution),
                  'Titik impas episode per bulan':
                    result.breakEven === null
                      ? 'N/A'
                      : qty.format(result.breakEven),
                }).map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p role="status">
              Lengkapi asumsi dengan angka dalam rentang yang tersedia.
            </p>
          )}
          <details>
            <summary>Rumus dan batasan</summary>
            <p>
              Episode = layanan × angka episode per 1.000 ÷ 1.000. Nilai bruto =
              kapasitas kontak dan kunjungan yang dapat dihindari × biaya
              marginal terkait. Hasil bersih = nilai bruto dikurangi biaya AI,
              utilitas, dan operasional tetap. Titik impas memakai kontribusi
              positif per episode. Retensi, pajak, biaya pengembangan, dan
              pendapatan tambahan di luar model.
            </p>
          </details>
          <p className="disclosure">
            Pilot mengumpulkan bukti. Keputusan skala bergantung pada verifikasi
            mutu, keamanan, dan biaya marginal.
          </p>
        </section>
        <section className="panel stack">
          <h2>Asumsi yang dapat diubah</h2>
          <div className="economy-inputs">
            {assumptionKeys.map((key) => (
              <label key={key}>
                {parameters[key].label}
                <input
                  type="number"
                  min={0}
                  max={parameters[key].cap}
                  step={parameters[key].step}
                  value={inputs[key]}
                  onChange={(event) => {
                    setActive(null);
                    setInputs((previous) => ({
                      ...previous,
                      [key]: event.target.value,
                    }));
                  }}
                />
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
