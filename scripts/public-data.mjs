import { parseArgs } from 'node:util';
import { z } from 'zod';
import { acquisition, atomicWrite, encode, sha } from './acquisition-io.mjs';
import { fetchAtlas, fetchIoda, fetchReferences } from './public-sources.mjs';
import {
  publicDirectory,
  reportsDirectory,
  readJson,
  validateArtifacts,
  validateFiles,
} from './public-validation.mjs';

const cacheDirectory = '.data-cache';
const [operation, ...args] = process.argv.slice(2);
const { values } = parseArgs({
  args,
  options: {
    source: { type: 'string' },
    scope: { type: 'string' },
    from: { type: 'string' },
    to: { type: 'string' },
    offline: { type: 'boolean' },
  },
});
const owners = ['references', 'ioda', 'atlas'];
const defaultWindows = {
  ioda: ['2026-12-23T00:00:00Z', '2026-12-24T00:00:00Z'],
  atlas: ['2026-12-23T00:00:00Z', '2026-12-23T02:00:00Z'],
};

function windowFor(source, from, to, scope) {
  if (
    !defaultWindows[source] ||
    scope !== 'ID' ||
    !from ||
    !to ||
    !z.iso.datetime().safeParse(from).success ||
    !z.iso.datetime().safeParse(to).success
  ) {
    throw new Error('Use scope ID and an explicit UTC ISO start and end');
  }
  const start = Date.parse(from) / 1000;
  const end = Date.parse(to) / 1000;
  const step = source === 'ioda' ? 300 : 900;
  if (
    start % step ||
    end % step ||
    end <= start ||
    end > Date.now() / 1000 ||
    end - start > (source === 'ioda' ? 86400 : 21600)
  )
    throw new Error('Invalid or unaligned historical window');
  return {
    start,
    end,
    from: new Date(start * 1000).toISOString(),
    to: new Date(end * 1000).toISOString(),
  };
}

async function retrieve(source, options) {
  const attempts = [];
  let result;
  try {
    if (source === 'references') result = await fetchReferences(attempts);
    else {
      const get = acquisition(attempts);
      const window = windowFor(source, options.from, options.to, options.scope);
      result = await (source === 'ioda' ? fetchIoda : fetchAtlas)(get, window);
    }
  } catch (error) {
    result = {
      records: [],
      artifacts: {},
      failures: [{ source, reason: error.message.split('\n')[0] }],
    };
  }
  const args =
    source === 'references'
      ? ''
      : ` --from ${options.from} --to ${options.to} --scope ${options.scope}`;
  const evidence = {
    source,
    command: `npm run data:fetch -- --source ${source}${args}`,
    attempts,
    ...(result.counts ? { counts: result.counts } : {}),
    failures: result.failures ?? [],
  };
  // Only whitelisted structured statistics and provenance survive acquisition.
  await atomicWrite(
    `${cacheDirectory}/${source}.json`,
    encode({ records: result.records, artifacts: result.artifacts, evidence }),
  );
  console.log(
    encode({
      source,
      outcomes: result.records.map(({ sourceId, status, validCount }) => ({
        sourceId,
        status,
        validCount,
      })),
      ...evidence.counts,
      failures: evidence.failures,
    }).trim(),
  );
  return evidence.failures.length === 0;
}

async function normalize() {
  const cache = await Promise.all(
    owners.map((source) => readJson(`${cacheDirectory}/${source}.json`)),
  );
  const acquisition = {
    schema_version: 1,
    sources: cache.map(({ evidence }) => evidence),
  };
  // Write attempt evidence separately so a failed refresh cannot invalidate the pinned snapshot.
  await atomicWrite(`${cacheDirectory}/last-attempt.json`, encode(acquisition));
  if (cache.some(({ evidence }) => evidence.failures.length))
    throw new Error(
      'Refresh failed; pinned snapshot retained. See .data-cache/last-attempt.json.',
    );
  const artifacts = Object.assign({}, ...cache.map((item) => item.artifacts));
  const artifactBytes = Object.fromEntries(
    Object.entries(artifacts).map(([name, rows]) => [
      name,
      encode({ schema_version: 1, rows }),
    ]),
  );
  const sources = cache
    .flatMap(({ records }) => records)
    .map((source) => ({
      ...source,
      ...(source.file ? { outputSha256: sha(artifactBytes[source.file]) } : {}),
    }));
  const previous = await readJson(
    `${publicDirectory}/source-manifest.json`,
  ).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  });
  if (
    previous?.sources.some(
      (record) => record.file && !Object.hasOwn(artifactBytes, record.file),
    )
  ) {
    throw new Error(
      'Refresh has insufficient coverage for a pinned snapshot; pinned snapshot retained.',
    );
  }
  const manifest = { schema_version: 1, sources };
  const results = validateArtifacts(manifest, artifactBytes, acquisition);
  for (const [name, bytes] of Object.entries(artifactBytes))
    await atomicWrite(`${publicDirectory}/${name}`, bytes);
  await atomicWrite(
    `${publicDirectory}/source-manifest.json`,
    encode(manifest),
  );
  await atomicWrite(
    `${reportsDirectory}/public-acquisition.json`,
    encode(acquisition),
  );
  await atomicWrite(
    `${reportsDirectory}/source-validation.json`,
    encode({ status: 'PASS', mode: 'offline', results }),
  );
  console.log(encode(results).trim());
}

try {
  if (operation === 'discover' && args.length === 0) {
    let success = true;
    for (const source of owners) {
      const [from, to] = defaultWindows[source] ?? [];
      success = (await retrieve(source, { from, to, scope: 'ID' })) && success;
    }
    if (!success) process.exitCode = 1;
  } else if (
    operation === 'fetch' &&
    owners.includes(values.source) &&
    !values.offline
  ) {
    if (values.source === 'references') {
      if (args.length !== 2)
        throw new Error('References require only --source references');
    } else windowFor(values.source, values.from, values.to, values.scope);
    if (!(await retrieve(values.source, values))) process.exitCode = 1;
  } else if (operation === 'normalize' && !args.length) {
    await normalize();
  } else if (
    ['normalize', 'validate', 'report'].includes(operation) &&
    (!args.length || (args.length === 1 && values.offline))
  ) {
    const { results, acquisition } = await validateFiles();
    const report = { status: 'PASS', mode: 'offline', results };
    console.log(
      encode(
        operation === 'report' ? { ...report, acquisition } : report,
      ).trim(),
    );
  } else {
    throw new Error(
      'Use discover, fetch --source, normalize, validate or report. Offline mode reads the pinned snapshot.',
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
