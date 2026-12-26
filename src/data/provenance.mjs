import { z } from 'zod';

export const SourceKind = Object.freeze({
  PUBLIC_OBSERVED: 'PUBLIC_OBSERVED',
  DERIVED_PUBLIC_OBSERVED: 'DERIVED_PUBLIC_OBSERVED',
  PUBLIC_REFERENCE: 'PUBLIC_REFERENCE',
  AUTHORIZED_INTERNAL: 'AUTHORIZED_INTERNAL',
  SYNTHETIC_SIMULATION: 'SYNTHETIC_SIMULATION',
  ASSUMPTION: 'ASSUMPTION',
  UNAVAILABLE: 'UNAVAILABLE',
});

const count = z.number().int().nonnegative();
const utc = z.iso.datetime();
export const sha256Schema = z.string().regex(/^[a-f0-9]{64}$/);
export const snapshots = [
  'network-observations.json',
  'product-catalog.json',
  'knowledge-references.json',
];
export const publicHostnames = [
  'atlas.ripe.net',
  'www.ripe.net',
  'api.ioda.inetintel.cc.gatech.edu',
  'ioda.inetintel.cc.gatech.edu',
  'www.myrepublic.co.id',
  'support.myrepublic.co.id',
];
const officialUrl = z.url({ protocol: /^https$/ }).refine((value) => {
  const url = new URL(value);
  return (
    publicHostnames.includes(url.hostname) &&
    !url.username &&
    !url.password &&
    !url.port
  );
});
const scopedId = z.string().regex(/^[a-z][a-z0-9-]+$/);
const record = z
  .strictObject({
    sourceId: scopedId,
    sourceKind: z.enum(SourceKind),
    publisher: z.string().min(1),
    datasetName: z.string().min(1),
    sourceUrl: officialUrl,
    method: z.enum(['derived', 'official_api', 'manual_reference']),
    retrievedAt: utc,
    observationStart: utc.optional(),
    observationEnd: utc.optional(),
    scope: z.strictObject({
      geography: z.literal('Indonesia'),
      verifiedAttribution: z.literal(false),
      grain: z.string().min(1),
    }),
    licenseOrTermsUrl: officialUrl,
    redistributionDecision: z.enum(['approved', 'link_only', 'pending']),
    inputSha256: sha256Schema,
    sourceEvidenceIds: z.array(scopedId).min(1),
    recordCount: count,
    validCount: count,
    missingCount: count,
    units: z.record(z.string(), z.string()),
    transformations: z.array(z.string()),
    limitations: z.array(z.string()).min(1),
    status: z.enum(['accepted', 'partial', 'blocked']),
    fallbackReason: z.string().optional(),
    announcement: z.string().optional(),
    file: z.enum(snapshots).optional(),
    outputSha256: sha256Schema.optional(),
  })
  .refine((x) => x.recordCount === x.validCount + x.missingCount)
  .refine((x) =>
    x.status === 'accepted'
      ? Boolean(
          x.file &&
          x.outputSha256 &&
          x.validCount &&
          x.redistributionDecision === 'approved',
        )
      : Boolean(!x.file && !x.outputSha256 && x.fallbackReason),
  )
  .refine(
    (x) =>
      x.retrievedAt >= (x.observationEnd ?? '') &&
      (x.observationStart === undefined ||
        Boolean(x.observationEnd && x.observationEnd > x.observationStart)),
  );

export const manifestSchema = z.strictObject({
  schema_version: z.literal(1),
  sources: z.array(record).min(1),
});
const base = {
  source_id: scopedId,
  provenance_id: scopedId,
};
export const observationSchema = z
  .strictObject({
    ...base,
    observation_id: scopedId,
    source_kind: z.literal(SourceKind.DERIVED_PUBLIC_OBSERVED),
    entity_scope: z.literal('public-probe-sample'),
    entity_code: z.literal('ID'),
    bucket_start: utc,
    bucket_end: utc,
    metric_name: z.enum(['median_rtt', 'packet_loss']),
    value: z.number().min(0).nullable(),
    unit: z.enum(['ms', '%']),
    valid_samples: count,
    distinct_probes: count,
    derived_method: z.enum(['median_reply_rtt', 'ratio_of_lost_packets']),
    missing_reason: z.literal('insufficient_probes').optional(),
  })
  .refine(
    (x) =>
      x.bucket_end > x.bucket_start && x.distinct_probes <= x.valid_samples,
  )
  .refine((x) =>
    x.value === null
      ? x.distinct_probes < 3 && Boolean(x.missing_reason)
      : x.distinct_probes >= 3 && !x.missing_reason,
  )
  .refine((x) =>
    x.metric_name === 'median_rtt'
      ? x.unit === 'ms' &&
        x.derived_method === 'median_reply_rtt' &&
        (x.value ?? 0) <= 60_000
      : x.unit === '%' &&
        x.derived_method === 'ratio_of_lost_packets' &&
        (x.value ?? 0) <= 100,
  );

const referenceBase = {
  ...base,
  source_kind: z.literal(SourceKind.PUBLIC_REFERENCE),
  scope: z.literal('Indonesia'),
  url: officialUrl,
};
export const productSchema = z.strictObject({
  ...referenceBase,
  reference_id: scopedId,
  name: z.string().min(1),
  advertised_speed_mbps: z.number().positive(),
});
export const knowledgeSchema = z.strictObject({
  ...referenceBase,
  reference_id: scopedId,
  topic: z.string().min(1),
  guidance: z.string().min(1),
});
export const snapshotSchemas = {
  'network-observations.json': observationSchema,
  'product-catalog.json': productSchema,
  'knowledge-references.json': knowledgeSchema,
};
