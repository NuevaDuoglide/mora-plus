import { expect, test } from 'vitest';
import {
  calculateProposal,
  projectThreeYears,
  proposalTiers,
} from '../../src/analytics/proposal-economics';

test('reconciles independent activity-level calculations to Section 7 monthly targets', () => {
  const pilot = 400 * (60_000 * 0.03 + 1_200 - 832.5 - 1_360) - 1_000_000;
  const recovery = 4_000 * (3_000 - 416.25 - 1_360);
  const billing = 1_800_000 - 1_200_000 - 124_875;
  const retention = 2_100_000 - 500_000 - 1_000_000 - 83_250;
  const upgrades = 2_400_000 - 2_000_000 - 166_500;
  const marginal = recovery + billing + retention + upgrades;
  const expected = [pilot, marginal - 3_000_000, 3 * marginal - 7_000_000];
  expect(expected).toEqual([-677_000, 3_120_375, 11_361_125]);
  proposalTiers.forEach((tier, index) =>
    expect(calculateProposal(tier).net).toBeCloseTo(expected[index]!, 2),
  );
});

test('reproduces the cash flow schedule in Section 7.4 and Table D.4', () => {
  const year1 = 2 * -677_000 + 10 * (2_000 * 1_223.75 - 2_000_000);
  const year2 = (1.5 * 6_120_375 - 4_000_000) * 12;
  const year3 = 12 * 11_361_125;
  const independent =
    year1 / 1.12 + year2 / 1.2544 + year3 / 1.404928 - 50_000_000;
  const plan = projectThreeYears();
  expect([year1, year2, year3]).toEqual([3_121_000, 62_166_750, 136_333_500]);
  expect(plan.years.map((year) => Math.round(year.annual))).toEqual([
    year1,
    year2,
    year3,
  ]);
  expect(plan.npv).toBeCloseTo(independent, 2);
  expect(Math.round(plan.npv / 1_000)).toBe(99_385);
});
