import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Health } from '../../domain/commands';
import { arrivalPerformance } from '../../analytics/scenario';
import { project } from '../../domain/events';
import { wib } from '../customer/customer-model';
import { useCustomerSession } from '../customer/session';
import {
  atOffset,
  healthLabels,
  operationResult,
  orderLabels,
} from './operations-model';
import type { Operate } from './operations-model';
import './operations.css';

export function Technician() {
  const { orderId } = useParams();
  const { run, operate: dispatch } = useCustomerSession();
  const [message, setMessage] = useState('');
  const [outcome, setOutcome] = useState<Health>('DEGRADED');
  const [offset, setOffset] = useState('120');
  const [filter, setFilter] = useState('all');
  const state = project(run.events);
  const order = orderId ? state.orders.get(orderId) : undefined;
  const operate: Operate = (action, at) =>
    setMessage(operationResult(dispatch(action, at)));
  const latest = order?.windows.at(-1);
  const first = order?.windows[0];
  const events = run.events.filter(
    (event) => event.type === 'work-order' && event.order.id === orderId,
  );
  const updatedAt = new Map(
    run.events.flatMap((event) =>
      event.type === 'work-order' ? [[event.order.id, event.at] as const] : [],
    ),
  );
  const orders = [...state.orders.values()];
  const arrivals = arrivalPerformance(orders);
  const visible = orders.filter(
    (item) => filter === 'all' || item.status === filter,
  );
  return (
    <div className="ops stack">
      <p className="disclosure">
        <Link to="/ops">Operasi</Link> / Teknisi · Simulasi alur layanan ·{' '}
        {run.variant ?? run.scenarioId} · {wib(run.at)}
      </p>
      <h1>{orderId ? 'Detail pemeriksaan teknisi' : 'Pemeriksaan teknisi'}</h1>
      <p className="ops-result" role="status">
        {message}
      </p>
      {!orderId && (
        <section className="panel stack">
          <h2>Daftar penugasan</h2>
          <dl className="ops-metrics" aria-label="Ringkasan perintah kerja">
            <div>
              <dt>Menunggu penugasan</dt>
              <dd>
                {orders.filter((item) => item.status === 'requested').length}
              </dd>
            </div>
            <div>
              <dt>Ditugaskan atau tiba</dt>
              <dd>
                {
                  orders.filter(
                    (item) =>
                      item.status === 'assigned' || item.status === 'arrived',
                  ).length
                }
              </dd>
            </div>
            <div>
              <dt>Selesai diperiksa</dt>
              <dd>
                {orders.filter((item) => item.status === 'checked').length}
              </dd>
            </div>
            <div>
              <dt>Tepat jendela awal</dt>
              <dd>
                {arrivals.timed ? `${arrivals.first}/${arrivals.timed}` : 'N/A'}
              </dd>
            </div>
          </dl>
          <label>
            Status penugasan
            <select
              onChange={(event) => setFilter(event.target.value)}
              value={filter}
            >
              <option value="all">Semua status</option>
              {Object.entries(orderLabels).map(([id, label]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {visible.length ? (
            <ul className="ops-list">
              {visible.map((item) => {
                const window = item.windows.at(-1);
                return (
                  <li key={item.id}>
                    <Link to={`/technician/work-order/${item.id}`}>
                      {item.id} · {item.episodeId}
                    </Link>
                    <span>
                      {orderLabels[item.status]}
                      {item.outcome ? ` · ${healthLabels[item.outcome]}` : ''}
                    </span>
                    {updatedAt.has(item.id) && (
                      <span className="disclosure">
                        Pembaruan terakhir · {wib(updatedAt.get(item.id)!)}
                      </span>
                    )}

                    <span className="disclosure">
                      {window
                        ? `${wib(window.start)} – ${wib(window.end)}`
                        : 'Jendela kedatangan belum disetujui'}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>Tidak ada perintah kerja yang sesuai dengan filter.</p>
          )}
        </section>
      )}
      {orderId && !order && (
        <div className="panel stack">
          <p>Perintah kerja ini tidak tersedia dalam sesi.</p>
          <Link to="/technician">Kembali ke daftar</Link>
        </div>
      )}
      {order && (
        <section className="panel stack">
          <p className="disclosure">
            {order.id} · {order.episodeId}
          </p>
          <h2>{orderLabels[order.status]}</h2>
          {first && (
            <p>
              Jendela kedatangan pertama · {wib(first.start)} – {wib(first.end)}
            </p>
          )}
          {latest && latest !== first && (
            <p>
              Jendela kedatangan terbaru · {wib(latest.start)} –{' '}
              {wib(latest.end)} · Penyesuaian jadwal
            </p>
          )}
          {latest && (
            <p className="disclosure">
              Disetujui {wib(latest.approvedAt)} ·{' '}
              {latest.end < run.at
                ? 'Jendela telah berakhir'
                : 'Jendela masih berlaku'}
            </p>
          )}
          {!latest && <p>Jadwal kedatangan belum disetujui.</p>}
          {order.arrivalAt && (
            <p>Kedatangan tercatat · {wib(order.arrivalAt)}</p>
          )}
          {order.outcome && (
            <p>
              Hasil pemeriksaan · {healthLabels[order.outcome]} · Bukti teknisi
              simulasi
            </p>
          )}
          {order.status === 'requested' && (
            <div>
              <button
                className="action"
                onClick={() =>
                  operate({ type: 'assign-order', orderId: order.id })
                }
              >
                Tugaskan teknisi simulasi
              </button>
            </div>
          )}
          {order.status === 'assigned' && (
            <div className="stack">
              <label>
                Mulai jendela kedatangan
                <select
                  value={offset}
                  onChange={(event) => setOffset(event.target.value)}
                >
                  <option value="60">Dalam 1 jam</option>
                  <option value="120">Dalam 2 jam</option>
                  <option value="180">Dalam 3 jam</option>
                </select>
              </label>
              <div className="ops-actions">
                <button
                  className="action"
                  onClick={() =>
                    operate({
                      type: 'approve-window',
                      orderId: order.id,
                      start: atOffset(run.at, Number(offset)),
                      end: atOffset(run.at, Number(offset) + 120),
                      reason: latest ? 'schedule-change' : 'initial',
                    })
                  }
                >
                  {latest
                    ? 'Setujui revisi jadwal'
                    : 'Setujui jendela kedatangan'}
                </button>
                <button
                  onClick={() => operate({ type: 'arrive', orderId: order.id })}
                >
                  Catat kedatangan pada jam simulasi
                </button>
                {latest && latest.start > run.at && (
                  <button
                    onClick={() => operate({ type: 'advance' }, latest.start)}
                  >
                    Majukan jam ke awal jendela
                  </button>
                )}
              </div>
            </div>
          )}
          {order.status === 'arrived' && (
            <div className="stack">
              <label>
                Bukti hasil pemeriksaan
                <select
                  value={outcome}
                  onChange={(event) => setOutcome(event.target.value as Health)}
                >
                  {Object.entries(healthLabels).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <button
                  className="action"
                  onClick={() =>
                    operate({
                      type: 'inspect',
                      orderId: order.id,
                      health: outcome,
                    })
                  }
                >
                  Catat hasil pemeriksaan
                </button>
              </div>
            </div>
          )}
          <h3>Linimasa penugasan</h3>
          <ol className="ops-list">
            {events.flatMap((event, index) => {
              if (event.type !== 'work-order') return [];
              const previous = events[index - 1];
              const label =
                previous?.type === 'work-order' &&
                event.order.windows.length > previous.order.windows.length
                  ? event.order.windows.length === 1
                    ? 'Jendela kedatangan disetujui'
                    : 'Revisi jadwal disetujui'
                  : orderLabels[event.order.status];
              return [
                <li key={event.eventId}>
                  {label} · {wib(event.at)}
                </li>,
              ];
            })}
          </ol>
          <Link to="/technician">Kembali ke daftar penugasan</Link>
        </section>
      )}
    </div>
  );
}
