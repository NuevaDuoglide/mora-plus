export const proposalAssumptions = {
  version: 'proposal-section7-v2',
  source: 'Proposal MartechHack 2026 - plAIground Crew, Bagian 7',
  sourceKind: 'ASSUMPTION',
  exchangeRate: 18_500,
  replyCost: 832.5,
  episodesPerThousand: 40,
  repeatContacts: 0.75,
  contactReduction: 0.2,
  contactCost: 12_000,
  dispatchRate: 0.1,
  dispatchReduction: 0.1,
  dispatchCost: 120_000,
  utilityPerEpisode: 3.4,
  utilityCost: 400,
  reminder: { coverage: 0.03, avoidedContacts: 0.05, replies: 0.05 },
  retention: {
    coverage: 0.01,
    uplift: 0.03,
    margin: 70_000,
    redemption: 0.05,
    reward: 10_000,
    replies: 0.1,
  },
  upgrade: { coverage: 0.02, uplift: 0.04, margin: 30_000, replies: 0.1 },
  marketingCost: 1_000,
  investment: 50_000_000,
  discount: 0.12,
} as const;

// Section 7.2 monthly planning tiers.
export const proposalTiers = [
  { services: 10_000, replies: 1, fixed: 1_000_000, commercial: false },
  { services: 100_000, replies: 0.5, fixed: 3_000_000, commercial: true },
  { services: 300_000, replies: 0.5, fixed: 7_000_000, commercial: true },
] as const;
type Tier = {
  services: number;
  replies: number;
  fixed: number;
  commercial: boolean;
};

const channel = (recipients: number, unitValue: number, unitCost: number) => ({
  recipients,
  gross: recipients * unitValue,
  cost: recipients * unitCost,
  net: recipients * (unitValue - unitCost),
});
export function calculateProposal(tier: Tier) {
  const a = proposalAssumptions;
  const episodes = (tier.services * a.episodesPerThousand) / 1_000;
  const recovery = channel(
    episodes,
    a.repeatContacts * a.contactReduction * a.contactCost +
      a.dispatchRate * a.dispatchReduction * a.dispatchCost,
    tier.replies * a.replyCost + a.utilityPerEpisode * a.utilityCost,
  );
  const services = tier.commercial ? tier.services : 0;
  const reminder = channel(
    services * a.reminder.coverage,
    a.reminder.avoidedContacts * a.contactCost,
    a.utilityCost + a.reminder.replies * a.replyCost,
  );
  const retention = channel(
    services * a.retention.coverage,
    a.retention.uplift * a.retention.margin,
    a.retention.redemption * a.retention.reward +
      a.marketingCost +
      a.retention.replies * a.replyCost,
  );
  const upgrade = channel(
    services * a.upgrade.coverage,
    a.upgrade.uplift * a.upgrade.margin,
    a.marketingCost + a.upgrade.replies * a.replyCost,
  );
  return {
    episodes,
    fixed: tier.fixed,
    recovery,
    reminder,
    retention,
    upgrade,
    net: recovery.net + reminder.net + retention.net + upgrade.net - tier.fixed,
  };
}

// Section 7.4 and Table D.4. Discount each year's cash flow at year end.
const proposalSchedule = [
  [
    { months: 2, tier: proposalTiers[0] },
    {
      months: 10,
      tier: {
        services: 50_000,
        replies: 0.5,
        fixed: 2_000_000,
        commercial: false,
      },
    },
  ],
  [
    {
      months: 12,
      tier: {
        services: 150_000,
        replies: 0.5,
        fixed: 4_000_000,
        commercial: true,
      },
    },
  ],
  [{ months: 12, tier: proposalTiers[2] }],
] as const;

export function projectThreeYears() {
  const { discount, investment } = proposalAssumptions;
  const years = proposalSchedule.map((phases, index) => {
    const annual = phases.reduce(
      (sum, phase) => sum + phase.months * calculateProposal(phase.tier).net,
      0,
    );
    return {
      year: index + 1,
      phases,
      annual,
      discounted: annual / (1 + discount) ** (index + 1),
    };
  });
  return {
    years,
    npv: years.reduce((sum, year) => sum + year.discounted, -investment),
  };
}
