import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { readBounded, encode, sha } from '../../scripts/acquisition-io.mjs';
import { aggregatePings } from '../../scripts/public-sources.mjs';
import {
  assertPublicSafety,
  readJson,
  validateArtifacts,
  validateFiles,
} from '../../scripts/public-validation.mjs';

describe('offline source verification', () => {
  it('validates the real snapshots, decision, scope and reported acquisition coverage', async () => {
    const result = await validateFiles();
    expect(result.results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'atlas-id-1001',
          status: 'accepted',
          records: 16,
        }),
        expect.objectContaining({
          source: 'ioda-id-bgp',
          status: 'partial',
          records: 288,
        }),
        expect.objectContaining({
          source: 'myrepublic-help',
          status: 'accepted',
          records: 1,
        }),
        expect.objectContaining({
          source: 'myrepublic-package',
          status: 'accepted',
          records: 1,
        }),
      ]),
    );
  });
  it('fails on hash drift, injected private fields or a simulated row even with a rewritten artifact hash', async () => {
    const root = 'src/data/public/';
    const manifest = await readJson(root + 'source-manifest.json');
    const acquisition = await readJson('reports/public-acquisition.json');
    const names = [
      'network-observations.json',
      'product-catalog.json',
      'knowledge-references.json',
    ];
    const bytes = Object.fromEntries(
      await Promise.all(
        names.map(async (f) => [f, await readFile(root + f, 'utf8')]),
      ),
    );
    const file = 'network-observations.json';
    const snapshot = JSON.parse(bytes[file] ?? '');
    snapshot.rows[0].source_kind = 'SYNTHETIC_SIMULATION';
    bytes[file] = encode(snapshot);
    expect(() => validateArtifacts(manifest, bytes, acquisition)).toThrow(
      /hash/,
    );
    const entry = manifest.sources.find(
      (source: { file: string }) => source.file === file,
    );
    entry.outputSha256 = sha(bytes[file]);
    expect(() => validateArtifacts(manifest, bytes, acquisition)).toThrow();
    expect(() => assertPublicSafety({ probe_id: 44 })).toThrow();
    expect(() =>
      assertPublicSafety({ value: 'connection 2001:db8::1' }),
    ).toThrow();
    expect(() =>
      assertPublicSafety({ value: 'connection 198.51.100.8' }),
    ).toThrow();
    expect(() =>
      assertPublicSafety({ value: 'customer@example.test' }),
    ).toThrow();
  });
  it('rejects over-limit responses', async () => {
    await expect(readBounded(new Response('abcdefghij'), 4)).rejects.toThrow(
      /cap/,
    );
  });
  it('computes packet-weighted loss and RTT with coverage and protects the scope', () => {
    const packet = (id: number, rtt: number, enough: boolean) => ({
      msm_id: 1001,
      timestamp: 120,
      prb_id: id,
      type: 'ping',
      af: 4,
      sent: enough ? 2 : 1,
      rcvd: 1,
      result: [{ rtt }],
    });
    const input = [
      packet(1, 10, true),
      packet(2, 20, false),
      packet(3, 30, false),
    ];
    const window = { start: 0, end: 900 };
    const result = aggregatePings(input, new Set([1, 2, 3]), window);
    expect(result.rows).toMatchObject([
      { value: 20, valid_samples: 3, distinct_probes: 3 },
      { value: 25, valid_samples: 4, distinct_probes: 3 },
    ]);
    expect(
      aggregatePings(input.slice(0, 2), new Set([1, 2]), window).rows.every(
        (row) => row.value === null,
      ),
    ).toBe(true);
    expect(() => aggregatePings(input, new Set([1, 2]), window)).toThrow(
      /scope/,
    );
  });
});
