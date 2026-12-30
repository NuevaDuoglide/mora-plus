import type { Run, ScenarioEvent } from '../../domain/events';
import { networkExplanations } from '../../domain/lifecycle-contract';
import { wib } from './customer-model';

const updates = {
  'area-restored':
    'Area dinyatakan pulih. Kami masih memeriksa koneksi tiap pelanggan.',
  residual:
    'Pemeriksaan menunjukkan layanan Anda masih terganggu. Kami akan melanjutkan penanganan.',
  verified:
    'Pemeriksaan jaringan memverifikasi bahwa layanan Anda pulih. Apakah koneksi sudah kembali normal?',
  closed:
    'Kasus Anda telah ditutup setelah pemulihan terverifikasi. Terima kasih sudah mengonfirmasi koneksi Anda.',
  assigned: 'Teknisi simulasi ditugaskan untuk memeriksa layanan Anda.',
  arrived:
    'Kedatangan teknisi telah dicatat. Pemeriksaan layanan sedang berlangsung.',
  support: 'Petugas simulasi meninjau riwayat kasus Anda.',
};

export function ProactiveNotification({
  event,
  run,
  send,
}: {
  event: Extract<ScenarioEvent, { type: 'notification' | 'service-update' }>;
  run: Run;
  send: (message: string) => void;
}) {
  if (event.type === 'notification') {
    const episode = run.events.findLast(
      (row) =>
        row.type === 'episode' &&
        row.sequence < event.sequence &&
        row.episode.id === event.notification.episodeId,
    );
    const incident =
      episode?.type === 'episode'
        ? run.events.findLast(
            (row) =>
              row.type === 'incident' &&
              row.sequence < event.sequence &&
              row.incident.id === episode.episode.incidentId,
          )
        : undefined;
    const origin =
      incident?.type === 'incident' ? incident.incident.origin : undefined;
    return (
      <div className="message-template">
        <span className="message-type">Pemberitahuan layanan</span>
        <strong>
          {origin === 'maintenance'
            ? 'Pekerjaan jaringan terjadwal'
            : 'Gangguan area terkonfirmasi'}
        </strong>
        <p>
          {origin
            ? networkExplanations[origin]
            : 'Tim jaringan mengonfirmasi gangguan pada area layanan Anda.'}
        </p>
        <p>Referensi {event.notification.episodeId}</p>
        <div className="message-actions">
          <button onClick={() => send('Apakah ada gangguan di daerah saya?')}>
            Cek status gangguan
          </button>
        </div>
      </div>
    );
  }
  const { update } = event;
  return (
    <div className="message-template">
      <span className="message-type">Pembaruan layanan</span>
      {update.kind === 'arrival-window' ? (
        <>
          <strong>
            {update.revised
              ? 'Jadwal kedatangan diperbarui'
              : 'Jadwal kedatangan disetujui'}
          </strong>
          <p>
            {wib(update.start)} hingga {wib(update.end)}. Estimasi pemulihan
            belum tersedia.
          </p>
        </>
      ) : (
        <p>{updates[update.kind]}</p>
      )}
    </div>
  );
}

export function HumanHandoffCard({ caseId }: { caseId: string }) {
  return (
    <div className="message-template">
      <span className="message-type">Dukungan manusia</span>
      <strong>Diteruskan ke petugas simulasi</strong>
      <p>Petugas menerima riwayat dan bukti pemeriksaan kasus {caseId}.</p>
    </div>
  );
}
