import { Link } from 'react-router-dom';
import {
  calculateProposal,
  projectThreeYears,
  proposalAssumptions,
  proposalTiers,
} from '../../analytics/proposal-economics';

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
const amount = (value: number) =>
  `${value < 0 ? '−' : ''}Rp${number.format(Math.abs(value))}`;
export function ProposalEconomics() {
  const model = proposalAssumptions;
  const plans = proposalTiers.map((tier) => ({
    tier,
    result: calculateProposal(tier),
  }));
  const projection = projectThreeYears();
  return (
    <div className="dashboard stack">
      <p className="disclosure">Asumsi ilustratif · Model proposal v2</p>
      <h1>Ekonomi pilot layanan</h1>
      <p>
        {model.source}. Proyeksi biaya dan manfaat per bulan berdasarkan asumsi
        perencanaan. Dampak kas dan tarif MyRepublic belum diukur.
      </p>
      <nav aria-label="Model ekonomi">
        <Link to="/business">Dampak layanan</Link>
        <Link to="/business/economics?model=v1">Model historis v1</Link>
      </nav>
      <section className="panel stack">
        <h2>Kontribusi bersih per bulan</h2>
        <div
          className="data-table"
          role="region"
          tabIndex={0}
          aria-label="Proyeksi per cakupan"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Komponen</th>
                {plans.map(({ tier }) => (
                  <th scope="col" key={tier.services}>
                    {number.format(tier.services)} layanan
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  [
                    'Pemulihan jaringan',
                    (row: ReturnType<typeof calculateProposal>) =>
                      row.recovery.net,
                  ],
                  [
                    'Pengingat tagihan',
                    (row: ReturnType<typeof calculateProposal>) =>
                      row.reminder.net,
                  ],
                  [
                    'Retensi',
                    (row: ReturnType<typeof calculateProposal>) =>
                      row.retention.net,
                  ],
                  [
                    'Upgrade berbayar',
                    (row: ReturnType<typeof calculateProposal>) =>
                      row.upgrade.net,
                  ],
                  [
                    'Operasional tetap',
                    (row: ReturnType<typeof calculateProposal>) => -row.fixed,
                  ],
                  [
                    'Kontribusi bersih',
                    (row: ReturnType<typeof calculateProposal>) => row.net,
                  ],
                ] satisfies [
                  string,
                  (row: ReturnType<typeof calculateProposal>) => number,
                ][]
              ).map(([label, selector]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {plans.map(({ tier, result }) => (
                    <td key={tier.services}>{amount(selector(result))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="disclosure">
          Pilot 10.000 layanan mencakup pemulihan saja. Biaya tetap mengikuti
          asumsi Bagian 7.2.
        </p>
        <details>
          <summary>Asumsi dan cara hitung</summary>
          <p>
            Kurs {amount(model.exchangeRate)}/USD. Balasan AI{' '}
            {amount(model.replyCost)} per ekuivalen, sebanyak 1 per episode
            pilot dan 0,5 per episode skala.
          </p>
          <p>
            Pemulihan menggunakan 40 episode per 1.000 layanan, 0,75 kontak
            berulang per episode dan potensi penurunan 20% dengan biaya marginal
            Rp12.000. Potensi penurunan kunjungan 10% dari tingkat awal 10%
            dengan biaya marginal Rp120.000. Biaya utilitas 3,4 pesan per
            episode seharga Rp400 per pesan.
          </p>
          <p>
            Pengingat menjangkau 3% layanan dengan 0,05 kontak tagihan terhindar
            dan 0,05 ekuivalen balasan AI per penerima. Nilai faktur berada di
            luar kontribusi.
          </p>
          <p>
            Retensi menjangkau 1% layanan dengan kenaikan 3 poin persentase
            bulan berbayar dan margin Rp70.000 per bulan tertahan. Ekspektasi
            biaya hadiah 5% × Rp10.000 per penerima.
          </p>
          <p>
            Upgrade menjangkau 2% layanan dengan kenaikan 4 poin persentase
            aktivasi berbayar dan margin inkremental Rp30.000 per aktivasi
            setelah biaya marginal dan diskon. Retensi dan upgrade masing-masing
            menggunakan satu pesan Rp1.000 dan 0,1 ekuivalen balasan AI per
            penerima.
          </p>
          <p>
            Kontak teknis dan kontak tagihan dihitung terpisah. Model
            menggunakan kelompok retensi dan upgrade yang terpisah.
          </p>
        </details>
      </section>
      <section className="panel stack">
        <h2>NPV tiga tahun</h2>
        <strong className="metric-number">{amount(projection.npv)}</strong>
        <p>
          Investasi awal {amount(model.investment)} dan diskonto tahunan{' '}
          {model.discount * 100}%. Arus kas didiskontokan pada akhir setiap
          tahun sesuai Bagian 7.4.
        </p>
        <dl className="dash-list">
          {projection.years.map((year) => (
            <div key={year.year}>
              <dt>
                Tahun {year.year} ·{' '}
                {year.phases
                  .map(
                    ({ months, tier }) =>
                      `${months} bulan pada ${number.format(tier.services)} layanan`,
                  )
                  .join(' + ')}
              </dt>
              <dd>{amount(year.annual)}</dd>
            </div>
          ))}
        </dl>
        <p className="disclosure">
          Proyeksi sebelum pajak, dengan investasi awal dan tanpa nilai
          terminal.
        </p>
      </section>
    </div>
  );
}
