import { demoBilling, demoPlans } from '../../data/lifecycle.v1';
import type { CommercialChange } from '../../domain/lifecycle-contract';
import type { commercialAccount } from '../../domain/commercial';
import type { CustomerAction } from './session';
import { wib } from './customer-model';

export const rupiah = (value: number) => 'Rp' + value.toLocaleString('id-ID');
type Account = NonNullable<ReturnType<typeof commercialAccount>>;
type Dispatch = (action: CustomerAction) => void;

export const recommendationReasons = {
  WFH: 'Kapasitas tambahan untuk rapat video dan unggahan berkas saat koneksi digunakan bersama.',
  gaming:
    'Kapasitas tambahan untuk unduhan gim dan perangkat yang berbagi koneksi. Latensi bergantung pada kondisi jaringan.',
  streaming:
    'Kapasitas tambahan untuk menonton di beberapa perangkat sekaligus.',
};

export function BillingReminderCard({
  change,
  account,
  serviceId,
  dispatch,
}: {
  change: Extract<CommercialChange, { kind: 'reminder' }>;
  account: Account;
  serviceId: string;
  dispatch: Dispatch;
}) {
  return (
    <div className="message-template">
      <span className="message-type">Pemberitahuan tagihan</span>
      <strong>
        {change.timing === 'overdue'
          ? 'Tagihan melewati jatuh tempo'
          : 'Tagihan segera jatuh tempo'}
      </strong>
      <p>
        {change.invoiceId} · {rupiah(account.invoice.amount)}
      </p>
      <p>Jatuh tempo {wib(account.invoice.dueAt)}. Tagihan demo.</p>
      <div className="message-actions">
        <button
          onClick={() =>
            dispatch({
              type: 'billing-action',
              serviceId,
              verified: true,
              action: 'view',
            })
          }
        >
          Lihat tagihan
        </button>
      </div>
    </div>
  );
}
export function BillingSummary({
  account,
  serviceId,
  dispatch,
  actionable,
}: {
  account: Account;
  serviceId: string;
  dispatch: Dispatch;
  actionable: boolean;
}) {
  const { invoice } = account;
  const send = (
    action: Extract<CustomerAction, { type: 'billing-action' }>['action'],
  ) => dispatch({ type: 'billing-action', serviceId, verified: true, action });
  return (
    <div className="message-template">
      <span className="message-type">Tagihan fiktif</span>
      <strong>{invoice.id}</strong>
      <p>
        {demoPlans['fiber-100'].name} · {rupiah(invoice.amount)}
      </p>
      <p>
        {invoice.status === 'paid'
          ? 'Lunas'
          : invoice.status === 'overdue'
            ? 'Belum dibayar · Lewat jatuh tempo'
            : 'Belum dibayar'}
      </p>
      <p>Jatuh tempo {wib(invoice.dueAt)}</p>
      {invoice.pending && actionable && (
        <p>Konfirmasi pembayaran fiktif sebesar {rupiah(invoice.amount)}.</p>
      )}
      {actionable && invoice.status !== 'paid' && (
        <div className="message-actions">
          {invoice.pending ? (
            <>
              <button onClick={() => send('confirm')}>
                Konfirmasi pembayaran simulasi
              </button>
              <button onClick={() => send('cancel')}>
                Batalkan pembayaran
              </button>
            </>
          ) : (
            <button onClick={() => send('simulate')}>
              Simulasikan pembayaran
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function ProductOfferCard({
  change,
  account,
  serviceId,
  dispatch,
  actionable,
}: {
  change: Extract<CommercialChange, { kind: 'offer' }>;
  account: Account;
  serviceId: string;
  dispatch: Dispatch;
  actionable: boolean;
}) {
  const base = demoPlans['fiber-100'];
  const plan = change.packageId && demoPlans[change.packageId];
  const send = (
    action: Extract<CustomerAction, { type: 'offer-action' }>['action'],
  ) =>
    dispatch({
      type: 'offer-action',
      serviceId,
      verified: true,
      offer: change.offer,
      action,
    });
  const available =
    actionable &&
    account.marketing &&
    !account.active &&
    (change.offer === 'loyalty'
      ? account.recovered
      : change.usage === account.usage);
  return (
    <div className="message-template">
      <span className="message-type">
        {change.offer === 'upgrade'
          ? 'Rekomendasi paket fiktif'
          : 'Apresiasi fiktif'}
      </span>
      {plan && change.usage ? (
        <>
          <strong>{plan.name}</strong>
          <p>
            Saat ini {base.name} · {rupiah(base.monthly)}/bulan
          </p>
          <p>
            Hingga {plan.speed} Mbps · {rupiah(plan.monthly)}/bulan (+
            {rupiah(plan.monthly - base.monthly)})
          </p>
          <p>{recommendationReasons[change.usage]}</p>
        </>
      ) : (
        <>
          <strong>Apresiasi pelanggan lama</strong>
          <p>
            Bonus simulasi {rupiah(demoBilling.reward)} setelah pemulihan
            layanan terverifikasi.
          </p>
        </>
      )}
      {change.status === 'accepted' && (
        <p>
          {plan
            ? 'Paket demo berhasil diaktifkan.'
            : 'Apresiasi demo diterima.'}
        </p>
      )}
      {change.status === 'declined' && <p>Penawaran ditolak.</p>}
      {available &&
        (change.status === 'offered' || change.status === 'confirming') && (
          <div className="message-actions">
            {change.status === 'offered' ? (
              <>
                <button onClick={() => send('accept')}>Terima penawaran</button>
                <button onClick={() => send('decline')}>Tolak penawaran</button>
              </>
            ) : (
              <>
                <button onClick={() => send('confirm')}>
                  {plan
                    ? 'Konfirmasi aktivasi simulasi'
                    : 'Konfirmasi apresiasi simulasi'}
                </button>
                <button onClick={() => send('cancel')}>
                  Kembali ke penawaran
                </button>
              </>
            )}
          </div>
        )}
    </div>
  );
}
