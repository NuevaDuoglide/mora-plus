import { readFile, readdir } from 'node:fs/promises';
import { isIP } from 'node:net';
import { z } from 'zod';
import {
  manifestSchema,
  snapshotSchemas,
  SourceKind,
  sha256Schema,
  publicHostnames,
} from '../src/data/provenance.mjs';
import { sha } from './acquisition-io.mjs';

export const publicDirectory = 'src/data/public';
export const reportsDirectory = 'reports';
export const readJson = async (path) =>
  JSON.parse(await readFile(path, 'utf8'));

const httpAttempt = z.strictObject({
  id: z.string(),
  url: z.url({ protocol: /^https$/ }).refine((value) => {
    const url = new URL(value);
    return (
      publicHostnames.includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.searchParams.has('probe_ids') &&
      !url.hash
    );
  }),
  attemptedAt: z.iso.datetime(),
  attempt: z.number().int().min(1).max(2),
  httpStatus: z.number().int().optional(),
  contentType: z.string().optional(),
  bytes: z.number().int().nonnegative().max(2_000_000).optional(),
  sha256: sha256Schema.optional(),
  renderedEvidenceSha256: sha256Schema.optional(),
  receivedAt: z.iso.datetime().optional(),
  error: z.string().optional(),
});
export const acquisitionSchema = z.strictObject({
  schema_version: z.literal(1),
  sources: z
    .array(
      z.strictObject({
        source: z.enum(['atlas', 'ioda', 'references']),
        command: z.string(),
        attempts: z.array(httpAttempt),
        counts: z.record(z.string(), z.number().int().nonnegative()).optional(),
        failures: z.array(
          z.strictObject({ source: z.string(), reason: z.string() }),
        ),
      }),
    )
    .length(3),
});

export function assertPublicSafety(value) {
  if (typeof value === 'string') {
    const candidate = value.replace(/\b[\da-f]{64}\b/gi, '');
    const words = candidate.match(/[\dA-Fa-f:.%]{3,}/g) ?? [];
    if (
      words.some((word) => isIP(word.replace(/[.:]$/, '')) || isIP(word)) ||
      /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+62|\b08)[ -]?\d(?:[ -]?\d){7,12}\b|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sk-(?:proj-)?)[\w-]{20,}/i.test(
        candidate,
      )
    )
      throw new Error('Public artifact includes a protected value');
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (
      /^(?:probe_ids?|prb_id|ip(?:_address)?|src_addr|dst_addr|from_ip|coordinates|latitude|longitude|address|subscriber_id|account(_ref|_id)?|service_id|phone|email|password|token|api_key)$/i.test(
        key,
      )
    ) {
      throw new Error(`Unexpected private field: ${key}`);
    }
    assertPublicSafety(child);
  }
}

export function validateArtifacts(
  manifestInput,
  artifactBytes,
  acquisitionInput,
) {
  const manifest = manifestSchema.parse(manifestInput);
  const acquisition = acquisitionSchema.parse(acquisitionInput);
  assertPublicSafety(manifest);
  assertPublicSafety(acquisition);
  const entries = acquisition.sources.flatMap(({ attempts }) => attempts);
  const seen = new Set();
  const fileNames = new Set();
  const results = [];

  for (const source of manifest.sources) {
    if (seen.has(source.sourceId)) throw new Error('Duplicate provenance ID');
    seen.add(source.sourceId);
    if (
      source.sourceEvidenceIds.some(
        (id) =>
          !entries.some(
            (entry) =>
              entry.id === id &&
              entry.httpStatus === 200 &&
              entry.sha256 &&
              entry.receivedAt &&
              entry.attemptedAt <= entry.receivedAt &&
              entry.contentType?.startsWith(
                id.startsWith('myrepublic-') ? 'text/html' : 'application/json',
              ),
          ),
      )
    ) {
      throw new Error(
        `Missing successful HTTP evidence for ${source.sourceId}`,
      );
    }
    if (
      !entries.some(
        (entry) =>
          entry.sha256 === source.inputSha256 &&
          entry.url === source.sourceUrl &&
          entry.receivedAt === source.retrievedAt &&
          source.sourceEvidenceIds.includes(entry.id),
      )
    ) {
      throw new Error(
        `Input hash and source evidence mismatch for ${source.sourceId}`,
      );
    }
    if (!source.file) {
      results.push({
        source: source.sourceId,
        status: source.status,
        records: source.recordCount,
        missing: source.missingCount,
      });
      continue;
    }
    const bytes = artifactBytes[source.file];
    if (
      !bytes ||
      fileNames.has(source.file) ||
      sha(bytes) !== source.outputSha256
    )
      throw new Error(`Output hash mismatch for ${source.file}`);
    fileNames.add(source.file);
    const snapshot = z
      .strictObject({
        schema_version: z.literal(1),
        rows: z.array(snapshotSchemas[source.file]).min(1).max(288),
      })
      .parse(JSON.parse(bytes));
    assertPublicSafety(snapshot);
    const rows = snapshot.rows;
    const missing = rows.filter(({ value }) => value === null).length;
    if (rows.length !== source.recordCount || missing !== source.missingCount)
      throw new Error('Snapshot counts disagree with manifest');
    const ids = new Set();
    for (const row of rows) {
      const id = row.observation_id ?? row.reference_id;
      if (
        ids.has(id) ||
        row.source_id !== source.sourceId ||
        row.provenance_id !== source.sourceId ||
        row.source_kind !== source.sourceKind
      )
        throw new Error('Duplicate ID or mixed modes');
      ids.add(id);
    }
    if (source.sourceKind === SourceKind.DERIVED_PUBLIC_OBSERVED) {
      const start = Date.parse(source.observationStart);
      const end = Date.parse(source.observationEnd);
      const bucket = 900_000;
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        ((end - start) / bucket) * 2 !== rows.length
      )
        throw new Error('Incomplete observation window');
      const series = new Set();
      for (const row of rows) {
        const at = Date.parse(row.bucket_start);
        const close = Date.parse(row.bucket_end);
        const key = `${at}:${row.metric_name}`;
        if (
          at < start ||
          close > end ||
          close - at !== bucket ||
          (at - start) % bucket ||
          series.has(key) ||
          row.distinct_probes > 24 ||
          source.units[row.metric_name] !== row.unit
        )
          throw new Error('Invalid bucket coverage or metric units');
        series.add(key);
      }
      const evidence = acquisition.sources.find(
        ({ source }) => source === 'atlas',
      )?.counts;
      if (
        !evidence ||
        evidence.input !==
          evidence.valid +
            evidence.missing +
            evidence.identicalKeys +
            evidence.endBoundary ||
        evidence.contributingProbes > evidence.selectedProbes ||
        evidence.selectedProbes > 24 ||
        rows.some((row) => row.distinct_probes > evidence.contributingProbes)
      )
        throw new Error('RIPE Atlas row counts do not reconcile');
    } else if (
      source.sourceKind !== SourceKind.PUBLIC_REFERENCE ||
      rows.some((row) => row.url !== source.sourceUrl)
    ) {
      throw new Error('Reference URL or source kind mismatch');
    }
    results.push({
      source: source.sourceId,
      status: source.status,
      artifact: source.file,
      records: rows.length,
      missing,
      sha256: source.outputSha256,
    });
  }
  if (Object.keys(artifactBytes).some((name) => !fileNames.has(name)))
    throw new Error('Unregistered public artifact');
  return results;
}

export async function validateFiles() {
  const manifest = await readJson(`${publicDirectory}/source-manifest.json`);
  const acquisition = await readJson(
    `${reportsDirectory}/public-acquisition.json`,
  );
  const artifactBytes = {};
  for (const name of await readdir(publicDirectory)) {
    if (name !== 'source-manifest.json')
      artifactBytes[name] = await readFile(
        `${publicDirectory}/${name}`,
        'utf8',
      );
  }
  return {
    results: validateArtifacts(manifest, artifactBytes, acquisition),
    acquisition,
  };
}
