import { z } from 'zod';
import { nodes, utc as isoUtc } from './fixture.ts';

const utc = isoUtc.transform((value) =>
  new Date(Date.parse(value)).toISOString(),
);
const service = z.string().regex(/^[ABC]\d{2}$/);
const node = z.enum(nodes);
const incident = z.string().regex(/^INC-(?:42|CAND-[ABC])$/);
const episode = z
  .string()
  .regex(/^EP-(?:[ABC]\d{2})(?:-INC-(?:42|CAND-[ABC]))?$/);
const health = z.enum(['HEALTHY', 'DEGRADED', 'UNKNOWN']);
const order = z.string().regex(/^WO-[1-9]\d*$/);
const meta = { at: utc, key: z.string().regex(/^[a-z0-9-]{1,64}$/) };
export const presentation = z.enum(['concise', 'detail']);
export const usage = z.enum([
  'unknown',
  'WFH',
  'gaming',
  'streaming',
  'browsing',
]);
export const commandSchema = z.discriminatedUnion('type', [
  z.strictObject({ ...meta, type: z.literal('advance') }),
  z.strictObject({ ...meta, type: z.literal('confirm-area'), node }),
  z.strictObject({
    ...meta,
    type: z.literal('observe'),
    node,
    serviceId: service.optional(),
    health,
    observedAt: utc,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('report'),
    requestHandoff: z.boolean().optional(),
    serviceId: service,
    verified: z.boolean(),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('review'),
    incidentId: incident,
    decision: z.enum(['approve', 'reject']),
    actor: z.literal('NOC simulator'),
    reason: z.enum(['verified-scope', 'insufficient-evidence']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('notify'),
    usefulStatus: z.literal(true).optional(),
    episodeId: episode,
    intendedService: service,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('restore-area'),
    incidentId: incident,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('verify-recovery'),
    episodeId: episode,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('respond'),
    episodeId: episode,
    serviceId: service,
    verified: z.boolean(),
    response: z.enum(['recovered', 'problem-persists']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('handle-handoff'),
    episodeId: episode,
    action: z.enum(['claim', 'send-update', 'continue-check']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('request-residual-handoff'),
    episodeId: episode,
  }),
  z.strictObject({ ...meta, type: z.literal('close'), episodeId: episode }),
  z.strictObject({ ...meta, type: z.literal('assign-order'), orderId: order }),
  z.strictObject({
    ...meta,
    type: z.literal('approve-window'),
    orderId: order,
    start: utc,
    end: utc,
    reason: z.enum(['initial', 'schedule-change']),
  }),
  z.strictObject({ ...meta, type: z.literal('arrive'), orderId: order }),
  z.strictObject({
    ...meta,
    type: z.literal('inspect'),
    orderId: order,
    health,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('customer-consent'),
    serviceId: service,
    verified: z.boolean(),
    optedIn: z.boolean(),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('customer-preferences'),
    serviceId: service,
    verified: z.boolean(),
    presentation,
    usage,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('customer-handoff'),
    serviceId: service,
    episodeId: episode,
    verified: z.boolean(),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('revoke-consent'),
    serviceId: service,
  }),
]);
export type Command = z.infer<typeof commandSchema>;
export type Health = z.infer<typeof health>;
