import { z } from 'zod';
import { nodes, utc as isoUtc } from './fixture.ts';

import {
  chatIntents,
  localOrigins,
  networkOrigins,
  offerKinds,
} from './lifecycle-contract.ts';

const utc = isoUtc.transform((value) =>
  new Date(Date.parse(value)).toISOString(),
);
const service = z.string().regex(/^[ABC]\d{2}$/);
const node = z.enum(nodes);
const incident = z.string().regex(/^INC-(?:42|CAND-[ABC]|N0[1-5])$/);
const episode = z
  .string()
  .regex(/^EP-(?:[ABC]\d{2})(?:-INC-(?:42|CAND-[ABC]|N0[1-5])|-L[1-9]\d*)?$/);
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
  z.strictObject({
    ...meta,
    type: z.literal('diagnose-local'),
    serviceId: service,
    origin: z.enum(localOrigins),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('request-order'),
    episodeId: episode,
  }),
  z.strictObject({
    ...meta,
    type: z.literal('chat-intent'),
    serviceId: service,
    verified: z.boolean(),
    intent: z.enum(chatIntents),
    phase: z.enum(['request', 'reply']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('billing-reminder'),
    serviceId: service,
    timing: z.enum(['upcoming', 'overdue']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('billing-action'),
    serviceId: service,
    verified: z.boolean(),
    action: z.enum(['view', 'simulate', 'confirm', 'cancel']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('present-offer'),
    serviceId: service,
    verified: z.boolean(),
    offer: z.enum(offerKinds),
    proactive: z.boolean(),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('offer-action'),
    serviceId: service,
    verified: z.boolean(),
    offer: z.enum(offerKinds),
    action: z.enum(['accept', 'decline', 'confirm', 'cancel']),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('marketing-opt-out'),
    serviceId: service,
    verified: z.boolean(),
  }),
  z.strictObject({
    ...meta,
    type: z.literal('customer-close'),
    episodeId: episode,
    serviceId: service,
    verified: z.boolean(),
  }),
  z.strictObject({ ...meta, type: z.literal('advance') }),
  z.strictObject({
    ...meta,
    type: z.literal('confirm-area'),
    node,
    origin: z.enum(networkOrigins).optional(),
  }),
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
    origin: z.enum(localOrigins).optional(),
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
