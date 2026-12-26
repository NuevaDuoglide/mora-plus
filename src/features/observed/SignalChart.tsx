import { useState } from 'react';
import type { z } from 'zod';
import type { observationSchema } from '../../data/provenance.mjs';

type Observation = z.infer<typeof observationSchema>;
const names = {
  median_rtt: 'Median RTT',
  packet_loss: 'Kehilangan paket',
} as const;
const numeric = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });
const time = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export function SignalChart({ rows }: { rows: Observation[] }) {
  const [metric, setMetric] =
    useState<Observation['metric_name']>('median_rtt');
  const series = rows
    .filter((row) => row.metric_name === metric)
    .toSorted((a, b) => a.bucket_start.localeCompare(b.bucket_start));
  const displayUnit = metric === 'median_rtt' ? 'ms' : '%';
  const max = Math.max(0, ...series.map(({ value }) => value ?? 0));
  const limit =
    metric === 'median_rtt'
      ? Math.max(4, Math.ceil(max / 4) * 4)
      : Math.max(1, Math.ceil(max * 4) / 4);
  const begin = Date.parse(series[0]?.bucket_start ?? '');
  const finish = Date.parse(series.at(-1)?.bucket_end ?? '');
  const x = (index: number) => {
    const row = series[index]!;
    const middle =
      (Date.parse(row.bucket_start) + Date.parse(row.bucket_end)) / 2;
    return 60 + ((middle - begin) * 406) / (finish - begin);
  };
  const y = (value: number) => 164 - (value * 122) / limit;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <figure className="signal">
      <figcaption>
        <label>
          Metrik pengukuran
          <select
            value={metric}
            onChange={(event) =>
              setMetric(
                event.target.value === 'packet_loss'
                  ? 'packet_loss'
                  : 'median_rtt',
              )
            }
          >
            <option value="median_rtt">{names.median_rtt}</option>
            <option value="packet_loss">{names.packet_loss}</option>
          </select>
        </label>
      </figcaption>
      <svg
        className="signal-chart"
        viewBox="0 0 490 202"
        role="img"
        aria-label={
          names[metric] +
          ' per 15 menit, dengan nilai dan cakupan pada tabel di bawah'
        }
      >
        <text x="60" y="20">
          {displayUnit}
        </text>
        {ticks.map((step) => (
          <g key={step}>
            <line x1="60" x2="466" y1={y(limit * step)} y2={y(limit * step)} />
            <text x="53" y={y(limit * step) + 4} textAnchor="end">
              {numeric.format(limit * step)}
            </text>
          </g>
        ))}
        {series.map((row, index) => {
          const previous = series[index - 1]?.value;
          return (
            <g key={row.observation_id}>
              {row.value !== null && (
                <>
                  {previous !== null &&
                    previous !== undefined &&
                    series[index - 1]?.bucket_end === row.bucket_start && (
                      <line
                        className="signal-series"
                        x1={x(index - 1)}
                        x2={x(index)}
                        y1={y(previous)}
                        y2={y(row.value)}
                      />
                    )}
                  <circle cx={x(index)} cy={y(row.value)} r="4">
                    <title>
                      {time.format(new Date(row.bucket_start))} WIB ·{' '}
                      {numeric.format(row.value)} {displayUnit} ·{' '}
                      {row.distinct_probes} probe
                    </title>
                  </circle>
                </>
              )}
              {(index === 0 ||
                index === series.length - 1 ||
                (index % 2 === 0 && index < series.length - 2)) && (
                <text x={x(index)} y="188" textAnchor="middle">
                  {time.format(new Date(row.bucket_start))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
