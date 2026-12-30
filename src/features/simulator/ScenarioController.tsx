import { useState } from 'react';
import { Link } from 'react-router-dom';
import { project } from '../../domain/events';
import { wib } from '../customer/customer-model';
import type { useCustomerSession } from '../customer/session';
import {
  categories,
  planScenario,
  scenarioCatalog,
  scenarioMessage,
} from './ScenarioCatalog';
import type { ScenarioKey } from './ScenarioCatalog';

export function ScenarioController({
  session,
}: {
  session: ReturnType<typeof useCustomerSession>;
}) {
  const [selected, select] = useState<ScenarioKey>('N01');
  const [feedback, setFeedback] = useState('');
  const { run, persona, verified } = session;
  const scenario = scenarioCatalog[selected];
  const candidate = [...project(run.events).incidents.values()].find(
    (item) => item.status === 'candidate',
  );
  const plan = planScenario(selected, run, persona, verified);
  function apply() {
    const next = session.operateTimeline(plan.steps);
    setFeedback(
      next
        ? scenarioMessage(next, run, persona)
        : (plan.reason ??
            'Batas sesi tercapai. Mulai sesi baru untuk melanjutkan.'),
    );
  }
  return (
    <div className="scenario-controller">
      <div className="rail-title">
        <h2>Kontrol skenario</h2>
        <p>Panel juri · peristiwa fiktif</p>
      </div>
      <div className="sim-clock">
        <span>Jam simulasi</span>
        <time dateTime={run.at}>{wib(run.at)}</time>
      </div>
      <label htmlFor="stage8-scenario">Pilih skenario</label>
      <select
        id="stage8-scenario"
        value={selected}
        onChange={(event) => {
          const id = event.target.value;
          if (Object.hasOwn(scenarioCatalog, id)) select(id as ScenarioKey);
          setFeedback('');
        }}
      >
        {categories.map((category) => (
          <optgroup key={category} label={category}>
            {Object.entries(scenarioCatalog)
              .filter(([, row]) => row.category === category)
              .map(([id, row]) => (
                <option key={id} value={id}>
                  {id} · {row.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <div className="scenario-selection">
        <span>
          {selected} · {scenario.source}
        </span>
        <h3>{scenario.name}</h3>
        <p>{scenario.trigger}</p>
        <details>
          <summary>Kontrak skenario</summary>
          <dl>
            <dt>Lapisan / sistem</dt>
            <dd>{scenario.layer}</dd>
            <dt>Provenans</dt>
            <dd>Fiktif · {scenario.version}</dd>
            <dt>Kelayakan</dt>
            <dd>{scenario.eligibility}</dd>
            <dt>Kondisi awal</dt>
            <dd>{scenario.initial}</dd>
            <dt>Pengalaman pelanggan</dt>
            <dd>{scenario.experience}</dd>
            <dt>Peristiwa</dt>
            <dd>{scenario.events}</dd>
            <dt>Kondisi akhir</dt>
            <dd>{scenario.result}</dd>
          </dl>
        </details>
      </div>
      <button
        className="action run-scenario"
        onClick={apply}
        disabled={!plan.steps.length}
      >
        Jalankan {selected}
      </button>
      {plan.reason && <p className="sim-note">{plan.reason}</p>}
      {candidate && (
        <button
          className="sim-secondary"
          onClick={() => {
            const result = session.operate({
              type: 'review',
              incidentId: candidate.id,
              actor: 'NOC simulator',
              decision: 'approve',
              reason: 'verified-scope',
            });
            if (result) setFeedback(scenarioMessage(result, run, persona));
          }}
        >
          Setujui kandidat (NOC)
        </button>
      )}
      <p role="status" className="scenario-feedback">
        {feedback}
      </p>
      <div className="scenario-tools">
        <button
          className="sim-secondary"
          disabled={!run.events.length}
          onClick={() => {
            const next = session.replayLastOperation();
            setFeedback(
              next
                ? scenarioMessage(next, run, persona)
                : 'Belum ada perintah juri yang dapat diulang.',
            );
          }}
        >
          Ulangi perintah terakhir
        </button>
        <button
          className="sim-secondary"
          onClick={() => {
            if (
              window.confirm(
                'Mulai sesi demo baru dan hapus rangkaian peristiwa saat ini?',
              )
            )
              session.resetLifecycle();
          }}
        >
          Reset sesi demo
        </button>
      </div>
      <div className="scenario-navigation">
        <span>Skenario kanonis</span>
        <nav aria-label="Skenario kanonis">
          {['s1', 's2', 's3'].map((id) => (
            <Link key={id} to={`/demo/${id}`}>
              {id.toUpperCase()}
            </Link>
          ))}
        </nav>
        <span>Ruang kerja</span>
        <nav aria-label="Ruang kerja demo">
          <Link to="/ops">Operasi</Link>
          <Link to="/technician">Teknisi</Link>
          <Link to="/business">Dampak</Link>
          <Link to="/audit">Audit</Link>
        </nav>
      </div>
    </div>
  );
}
