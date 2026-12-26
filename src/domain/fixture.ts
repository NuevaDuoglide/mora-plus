import { z } from 'zod';

export const fixtureVersion = 'mora-plus-fixture-v1';
export const scenarios = ['S1', 'S2', 'S3'] as const;
export type ScenarioId = (typeof scenarios)[number];
export const nodes = ['PON-A', 'PON-B', 'PON-C'] as const;
export const utc = z.iso.datetime();
const serviceId = z.string().regex(/^[ABC]\d{2}$/);
const nodeId = z.enum(nodes);

const serviceSchema = z.strictObject({
  serviceId,
  accountRef: z.string().regex(/^DEMO-[ABC]\d{2}$/),
  nodeId,
  areaAlias: z.enum(['Zone A', 'Zone B', 'Zone C']),
  technology: z.literal('FTTH'),
  productId: z.literal('DEMO-FTTH'),
  activeFrom: utc,
  mappingValidFrom: utc,
});
export const fixtureSchema = z
  .strictObject({
    fixtureVersion: z.literal(fixtureVersion),
    sourceKind: z.literal('SYNTHETIC_SIMULATION'),
    origin: utc,
    nodes: z.array(z.strictObject({ nodeId, active: z.literal(true) })),
    products: z
      .array(
        z.strictObject({
          productId: z.literal('DEMO-FTTH'),
          label: z.string(),
          technology: z.literal('FTTH'),
          advertisedSpeedMbps: z.number().int().positive(),
          provenanceId: z.literal(fixtureVersion),
        }),
      )
      .length(1),
    services: z.array(serviceSchema).length(100),
    consents: z
      .array(
        z.strictObject({
          serviceId,
          channel: z.literal('WHATSAPP_MOCK'),
          purpose: z.literal('SERVICE_STATUS'),
          verifiedIdentity: z.literal(true),
          optedInAt: utc.nullable(),
          revokedAt: utc.nullable(),
        }),
      )
      .length(100),
    preferences: z
      .array(
        z.strictObject({
          serviceId,
          presentation: z.enum(['concise', 'detail']),
          usage: z.enum(['WFH', 'gaming', 'unknown']),
          cadence: z.literal('milestones'),
          accessibility: z.literal('standard'),
          consentedAt: utc.nullable(),
        }),
      )
      .length(100),
  })
  .superRefine((fixture, context) => {
    const { services, consents, preferences, origin } = fixture;
    const ids = new Set(services.map((service) => service.serviceId));
    if (
      fixture.nodes.length !== 3 ||
      new Set(fixture.nodes.map((node) => node.nodeId)).size !== 3 ||
      ids.size !== 100 ||
      new Set(services.map((service) => service.accountRef)).size !== 100 ||
      Object.entries({ A: 30, B: 35, C: 35 }).some(([group, count]) =>
        Array.from(
          { length: count },
          (_, index) => `${group}${String(index + 1).padStart(2, '0')}`,
        ).some((id) => !ids.has(id)),
      ) ||
      services.some(
        (s) =>
          s.nodeId !== `PON-${s.serviceId[0]}` ||
          s.areaAlias !== `Zone ${s.serviceId[0]}` ||
          s.accountRef !== `DEMO-${s.serviceId}` ||
          s.activeFrom > origin ||
          s.mappingValidFrom < s.activeFrom ||
          s.mappingValidFrom > origin,
      ) ||
      [consents, preferences].some(
        (rows) =>
          new Set(rows.map((row) => row.serviceId)).size !== 100 ||
          rows.some((row) => !ids.has(row.serviceId)),
      ) ||
      consents.some(
        (row) =>
          row.revokedAt !== null &&
          (!row.optedInAt || row.revokedAt < row.optedInAt),
      ) ||
      preferences.some(
        (row) =>
          row.usage !== 'unknown' &&
          (!row.consentedAt || row.consentedAt > origin),
      )
    )
      context.addIssue({
        code: 'custom',
        message:
          'Fixture violates service, relationship or timestamp invariants',
      });
  });
export type Fixture = z.infer<typeof fixtureSchema>;

export function generateFixture(): Fixture {
  const prior = '2026-12-01T00:00:00.000Z';
  const origin = '2026-12-24T02:00:00.000Z';
  const groups = [
    { code: 'A', count: 30 },
    { code: 'B', count: 35 },
    { code: 'C', count: 35 },
  ] as const;
  const services: Fixture['services'] = groups.flatMap(({ code, count }) =>
    Array.from({ length: count }, (_, index) => {
      const serviceId = `${code}${String(index + 1).padStart(2, '0')}`;
      return {
        serviceId,
        accountRef: `DEMO-${serviceId}`,
        nodeId: `PON-${code}`,
        areaAlias: `Zone ${code}`,
        technology: 'FTTH',
        productId: 'DEMO-FTTH',
        activeFrom: prior,
        mappingValidFrom: prior,
      } as const;
    }),
  );
  return fixtureSchema.parse({
    fixtureVersion,
    sourceKind: 'SYNTHETIC_SIMULATION',
    origin,
    nodes: nodes.map((nodeId) => ({ nodeId, active: true })),
    products: [
      {
        productId: 'DEMO-FTTH',
        label: 'Paket demo FTTH',
        technology: 'FTTH',
        advertisedSpeedMbps: 100,
        provenanceId: fixtureVersion,
      },
    ],
    services,
    consents: services.map(({ serviceId }) => ({
      serviceId,
      channel: 'WHATSAPP_MOCK',
      purpose: 'SERVICE_STATUS',
      verifiedIdentity: true,
      optedInAt: ['A27', 'A28'].includes(serviceId) ? null : prior,
      revokedAt: ['A29', 'A30'].includes(serviceId) ? origin : null,
    })),
    preferences: services.map(({ serviceId }) => ({
      serviceId,
      presentation: 'concise',
      cadence: 'milestones',
      accessibility: 'standard',
      usage:
        serviceId === 'A01'
          ? 'WFH'
          : serviceId === 'A02'
            ? 'gaming'
            : 'unknown',
      consentedAt: ['A01', 'A02'].includes(serviceId) ? prior : null,
    })),
  });
}
