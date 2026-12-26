import { z } from 'zod';
import { SourceKind } from '../src/data/provenance.mjs';
import { sha, encode } from './acquisition-io.mjs';

const iodaRoot = 'https://api.ioda.inetintel.cc.gatech.edu/v2/';
const atlasRoot = 'https://atlas.ripe.net/api/v2/';
const scope = (grain) => ({
  geography: 'Indonesia',
  verifiedAttribution: false,
  grain,
});
const whole = z.number().int().nonnegative();
const probe = z.object({
  id: whole,
  country_code: z.literal('ID'),
  is_public: z.literal(true),
});
const measure = z.object({
  id: z.literal(1001),
  is_public: z.literal(true),
  type: z.literal('ping'),
  af: z.literal(4),
  target: z.literal('k.root-servers.net'),
  start_time: whole,
  stop_time: whole.nullable(),
});
const seriesSchema = z.object({
  entityType: z.literal('country'),
  entityCode: z.literal('ID'),
  datasource: z.literal('bgp'),
  from: whole,
  until: whole,
  step: z.literal(300),
  values: z.array(whole.nullable()).max(289),
});
const envelope = (type, data) =>
  z.object({ type: z.literal(type), error: z.null(), data });

function endpoint(root, path, params = {}) {
  const url = new URL(path, root);
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, String(value));
  return url.href;
}

function record({
  id,
  publisher,
  datasetName,
  result,
  grain,
  window,
  ...fields
}) {
  return {
    sourceId: id,
    publisher,
    datasetName,
    sourceUrl: result.attempt.url,
    retrievedAt: result.attempt.receivedAt,
    inputSha256: result.attempt.sha256,
    scope: scope(grain),
    units: {},
    transformations: [],
    ...(window
      ? { observationStart: window.from, observationEnd: window.to }
      : {}),
    ...fields,
  };
}

export async function fetchIoda(get, window) {
  const entity = { entityType: 'country', entityCode: 'ID' };
  const timing = { from: window.start, until: window.end };
  const [lookup, sources] = await Promise.all([
    get(
      'ioda-entity',
      endpoint(iodaRoot, 'entities/query', { ...entity, limit: 1 }),
    ),
    get('ioda-datasources', endpoint(iodaRoot, 'datasources/')),
  ]);
  const identity = envelope(
    'entities.lookup',
    z
      .array(
        z.object({
          code: z.literal('ID'),
          type: z.literal('country'),
          name: z.literal('Indonesia'),
        }),
      )
      .length(1),
  );
  identity.parse(lookup.data);
  const datasources = envelope(
    'datasources',
    z.array(z.object({ datasource: z.string(), units: z.string() })).max(50),
  ).parse(sources.data);
  if (
    !datasources.data.some(
      (item) => item.datasource === 'bgp' && item.units === 'Visible /24s',
    )
  )
    throw new Error('IODA BGP unit unverified');

  const raw = await get(
    'ioda-bgp',
    endpoint(iodaRoot, 'signals/raw/country/ID', {
      ...timing,
      datasource: 'bgp',
      maxPoints: 300,
    }),
  );
  const result = envelope(
    'signals',
    z.array(z.array(seriesSchema).length(1)).length(1),
  )
    .extend({ copyright: z.string().min(1) })
    .parse(raw.data);
  const series = result.data[0][0];
  const potential = (window.end - window.start) / series.step;
  if (
    series.from !== window.start ||
    series.until !== window.end ||
    !Number.isInteger(potential) ||
    series.values.length > potential + 1
  )
    throw new Error('IODA signal does not match the requested time window');
  const validCount = series.values
    .slice(0, potential)
    .filter((value) => value !== null).length;

  let announcement;
  let evidenceIds = ['ioda-entity', 'ioda-datasources', 'ioda-bgp'];
  try {
    const events = await get(
      'ioda-events',
      endpoint(iodaRoot, 'outages/events', {
        ...entity,
        ...timing,
        limit: 20,
        includeAlerts: false,
      }),
    );
    const response = envelope(
      'outages.events',
      z.array(z.record(z.string(), z.unknown())).max(20),
    ).parse(events.data);
    evidenceIds = [...evidenceIds, 'ioda-events'];
    announcement =
      response.data.length === 0
        ? 'No alert returned by this source in this window.'
        : 'Alert records were returned. See the provider for details.';
  } catch {
    announcement = 'Event summary could not be verified.';
  }
  return {
    records: [
      record({
        id: 'ioda-id-bgp',
        publisher: 'Georgia Tech Internet Intelligence Lab',
        datasetName: 'IODA BGP visibility',
        result: raw,
        window,
        grain: 'five-minute Indonesia BGP signal',
        sourceKind: SourceKind.PUBLIC_OBSERVED,
        method: 'official_api',
        sourceEvidenceIds: evidenceIds,
        licenseOrTermsUrl: iodaRoot,
        redistributionDecision: 'link_only',
        status: 'partial',
        recordCount: potential,
        validCount,
        missingCount: potential - validCount,
        units: { bgp: 'Visible /24s' },
        limitations: [
          'Country-level route visibility. No operator attribution or last-mile evidence.',
        ],
        fallbackReason: result.copyright + ' No reuse permission verified.',
        announcement,
      }),
    ],
    artifacts: {},
  };
}

const ping = z.object({
  msm_id: z.literal(1001),
  timestamp: whole,
  prb_id: whole,
  type: z.literal('ping'),
  af: z.literal(4),
  sent: whole.max(100).optional(),
  rcvd: whole.max(100).optional(),
  result: z
    .array(z.object({ rtt: z.number().min(0).max(60_000).optional() }))
    .max(100)
    .optional(),
});
const quarterHour = 900;

export function aggregatePings(input, probeIds, window) {
  const bins = Array.from(
    { length: (window.end - window.start) / quarterHour },
    () => ({
      rtts: [],
      rttProbes: new Set(),
      lossProbes: new Set(),
      sent: 0,
      lost: 0,
    }),
  );
  const counts = {
    input: input.length,
    valid: 0,
    missing: 0,
    identicalKeys: 0,
    endBoundary: 0,
  };
  const seen = new Set();
  const contributing = new Set();
  for (const raw of input) {
    const row = ping.parse(raw);
    if (
      !probeIds.has(row.prb_id) ||
      row.timestamp < window.start ||
      row.timestamp > window.end
    ) {
      throw new Error('RIPE Atlas result outside approved probe or time scope');
    }
    if (row.timestamp === window.end) {
      counts.endBoundary++;
      continue;
    }
    const key = `${row.prb_id}:${row.timestamp}`;
    if (seen.has(key)) {
      counts.identicalKeys++;
      continue;
    }
    seen.add(key);
    const samples = (row.result ?? []).flatMap(({ rtt }) =>
      rtt === undefined ? [] : [rtt],
    );
    if (
      !row.sent ||
      row.rcvd === undefined ||
      row.rcvd > row.sent ||
      row.rcvd !== samples.length
    ) {
      counts.missing++;
      continue;
    }
    counts.valid++;
    contributing.add(row.prb_id);
    const bin = bins[Math.floor((row.timestamp - window.start) / quarterHour)];
    bin.lossProbes.add(row.prb_id);
    bin.sent += row.sent;
    bin.lost += row.sent - row.rcvd;
    if (samples.length) {
      bin.rttProbes.add(row.prb_id);
      bin.rtts.push(...samples);
    }
  }
  const rows = bins.flatMap((bin, index) => {
    const start = window.start + index * quarterHour;
    const midpoint = Math.floor(bin.rtts.length / 2);
    const ordered = bin.rtts.toSorted((a, b) => a - b);
    const rtt =
      ordered.length % 2
        ? ordered[midpoint]
        : (ordered[midpoint - 1] + ordered[midpoint]) / 2;
    const datum = (metric, value, unit, method, samples, probes) => ({
      observation_id: `atlas-id-${start}-${metric.replace('_', '-')}`,
      source_id: 'atlas-id-1001',
      source_kind: SourceKind.DERIVED_PUBLIC_OBSERVED,
      entity_scope: 'public-probe-sample',
      entity_code: 'ID',
      bucket_start: new Date(start * 1000).toISOString(),
      bucket_end: new Date((start + quarterHour) * 1000).toISOString(),
      metric_name: metric,
      value: probes.size < 3 ? null : Math.round(value * 1000) / 1000,
      unit,
      valid_samples: samples,
      distinct_probes: probes.size,
      derived_method: method,
      provenance_id: 'atlas-id-1001',
      ...(probes.size < 3 ? { missing_reason: 'insufficient_probes' } : {}),
    });
    return [
      datum(
        'median_rtt',
        rtt,
        'ms',
        'median_reply_rtt',
        ordered.length,
        bin.rttProbes,
      ),
      datum(
        'packet_loss',
        (100 * bin.lost) / bin.sent,
        '%',
        'ratio_of_lost_packets',
        bin.sent,
        bin.lossProbes,
      ),
    ];
  });
  return {
    rows,
    counts: {
      ...counts,
      contributingProbes: contributing.size,
      selectedProbes: probeIds.size,
    },
  };
}

export async function fetchAtlas(get, window) {
  const [metadata, inventory] = await Promise.all([
    get('atlas-measurement', endpoint(atlasRoot, 'measurements/1001/')),
    get(
      'atlas-probes',
      endpoint(atlasRoot, 'probes/', {
        country_code: 'ID',
        is_public: true,
        status: 1,
        page_size: 24,
        fields: 'id,is_public,country_code',
      }),
    ),
  ]);
  const measurement = measure.parse(metadata.data);
  const probes = z
    .object({ results: z.array(probe).min(3).max(24) })
    .parse(inventory.data).results;
  const probeIds = new Set(probes.map((item) => item.id));
  if (
    probeIds.size !== probes.length ||
    measurement.start_time > window.start ||
    (measurement.stop_time !== null && measurement.stop_time < window.end)
  )
    throw new Error('RIPE Atlas coverage metadata mismatch');
  const results = await get(
    'atlas-results',
    endpoint(atlasRoot, 'measurements/1001/results/', {
      start: window.start,
      stop: window.end,
      public_only: true,
      probe_ids: [...probeIds].join(','),
    }),
    { privateQuery: true },
  );
  const { rows, counts } = aggregatePings(
    z.array(z.unknown()).max(12_000).parse(results.data),
    probeIds,
    window,
  );
  const validCount = rows.filter(({ value }) => value !== null).length;
  const file = 'network-observations.json';
  return {
    counts,
    records: [
      record({
        id: 'atlas-id-1001',
        publisher: 'RIPE NCC · RIPE Atlas',
        datasetName: 'ICMPv4 to k.root-servers.net · measurement 1001',
        result: results,
        window,
        grain:
          '15-minute buckets for a selected sample of public Indonesian probes',
        sourceKind: SourceKind.DERIVED_PUBLIC_OBSERVED,
        method: 'derived',
        licenseOrTermsUrl:
          'https://www.ripe.net/about-us/legal/ripe-atlas-service-terms-and-conditions/',
        sourceEvidenceIds: [
          'atlas-measurement',
          'atlas-probes',
          'atlas-results',
        ],
        redistributionDecision: validCount ? 'approved' : 'link_only',
        status: validCount ? 'accepted' : 'partial',
        recordCount: rows.length,
        validCount,
        missingCount: rows.length - validCount,
        units: { median_rtt: 'ms', packet_loss: '%' },
        transformations: [
          'Median of individual reply RTTs.',
          'Packet-weighted loss percentage.',
          'Minimum three distinct probes per bucket and metric.',
          'Retain aggregate rows only.',
        ],
        limitations: [
          'Historical sample of currently listed and connected probes, not representative of Indonesia as a whole.',
          'Single target path, no MyRepublic attribution.',
          'Non-commercial hackathon research under RIPE Atlas terms Article 4.5.',
        ],
        ...(validCount
          ? { file }
          : {
              fallbackReason: 'Insufficient distinct probes for each bucket.',
            }),
      }),
    ],
    artifacts: validCount ? { [file]: rows } : {},
  };
}

const myrepublic = 'https://www.myrepublic.co.id/';
export async function fetchReferences(attempts) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const configs = [
      {
        id: 'myrepublic-package',
        path: 'package',
        label: 'Ultra',
        anchor: '1 Gbps',
        file: 'product-catalog.json',
        datasetName: 'MyRepublic Indonesia package catalog',
        row: { name: 'Ultra', advertised_speed_mbps: 1000 },
        unit: { advertised_speed: 'Mbps' },
      },
      {
        id: 'myrepublic-help',
        path: 'help',
        label: 'Self Service',
        anchor: 'Layanan mandiri melalui dashboard',
        file: 'knowledge-references.json',
        datasetName: 'MyRepublic Indonesia help',
        row: {
          topic: 'Layanan mandiri',
          guidance:
            'MyRepublic menyediakan dasbor layanan mandiri. Buka Pusat Bantuan untuk mengaksesnya.',
        },
        unit: {},
      },
    ];
    const records = [];
    const artifacts = {};
    const failures = [];
    for (const cfg of configs) {
      const url = new URL(cfg.path, myrepublic).href;
      const attempt = {
        id: cfg.id,
        url,
        attemptedAt: new Date().toISOString(),
        attempt: 1,
      };
      attempts.push(attempt);
      const page = await browser.newPage({ serviceWorkers: 'block' });
      let requestBudget = 200;
      await page.route('**/*', async (route) => {
        const request = route.request();
        if (
          !request.url().startsWith(myrepublic) ||
          request.method() !== 'GET' ||
          !['document', 'script', 'stylesheet', 'xhr', 'fetch'].includes(
            request.resourceType(),
          ) ||
          --requestBudget < 0
        ) {
          await route.abort();
          return;
        }
        await route.continue();
      });
      try {
        const response = await page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: 12_000,
        });
        attempt.httpStatus = response?.status();
        attempt.contentType = response?.headers()['content-type'];
        if (
          response?.url() !== url ||
          !response.ok() ||
          !attempt.contentType?.startsWith('text/html')
        )
          throw new Error('Reference page was not returned as HTML');
        await page
          .getByText(cfg.anchor, { exact: true })
          .first()
          .waitFor({ timeout: 12_000 });
        const text = await page.locator('body').innerText();
        if (text.length > 100_000) throw new Error('Rendered text exceeds cap');
        const lines = text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        const index = lines.indexOf(cfg.label);
        if (
          index < 0 ||
          !lines.slice(index + 1, index + 4).includes(cfg.anchor)
        )
          throw new Error(
            'Reference fact not verified in adjacent rendered text',
          );
        const document = await response.body();
        if (document.byteLength > 2_000_000)
          throw new Error('Reference document exceeds cap');
        attempt.bytes = document.byteLength;
        attempt.sha256 = sha(document);
        attempt.renderedEvidenceSha256 = sha(encode([cfg.label, cfg.anchor]));
        attempt.receivedAt = new Date().toISOString();
        records.push(
          record({
            id: cfg.id,
            publisher: 'MyRepublic Indonesia',
            datasetName: cfg.datasetName,
            result: { attempt },
            grain: 'one official published factual reference',
            sourceKind: SourceKind.PUBLIC_REFERENCE,
            method: 'manual_reference',
            licenseOrTermsUrl: url,
            sourceEvidenceIds: [cfg.id],
            redistributionDecision: 'approved',
            status: 'accepted',
            file: cfg.file,
            recordCount: 1,
            validCount: 1,
            missingCount: 0,
            units: cfg.unit,
            transformations: [
              'Verified visible page text and retained only a cited factual reference.',
            ],
            limitations: [
              'As published at retrieval. No customer association, measured service, SLA or operator integration claim.',
            ],
          }),
        );
        artifacts[cfg.file] = [
          {
            reference_id: cfg.id,
            source_id: cfg.id,
            provenance_id: cfg.id,
            source_kind: SourceKind.PUBLIC_REFERENCE,
            scope: 'Indonesia',
            url,
            ...cfg.row,
          },
        ];
      } catch (error) {
        attempt.error = error.message.split('\n')[0];
        failures.push({ source: cfg.id, reason: attempt.error });
      } finally {
        await page.close();
      }
    }
    return { records, artifacts, failures };
  } finally {
    await browser.close();
  }
}
