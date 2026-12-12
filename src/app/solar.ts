export interface Assumptions {
  yieldMonthly: number;
  areaPerKw: number;
  costPerKw: number;
  tariff: number;
}
export interface SolarInput {
  bill: number;
  units: number;
  tariff: number;
  property: string;
  roof: number;
  budget: number;
}
export const defaultAssumptions: Assumptions = { yieldMonthly: 120, areaPerKw: 100, costPerKw: 65000, tariff: 8 };

export function calculateSolar(input: SolarInput, assumptions: Assumptions) {
  const tariff = input.tariff || assumptions.tariff;
  const consumed = input.units || input.bill / tariff;
  const requested = Math.ceil(consumed / assumptions.yieldMonthly * 10) / 10;
  const limits = [
    requested,
    input.roof > 0 ? input.roof / assumptions.areaPerKw : requested,
    input.budget > 0 && assumptions.costPerKw > 0 ? input.budget / assumptions.costPerKw : requested,
  ];
  const capacity = Math.max(0, Math.floor(Math.min(...limits) * 10 + 1e-9) / 10);
  const month = Math.round(capacity * assumptions.yieldMonthly);
  const usedOnSite = Math.min(month, consumed);
  const savings = Math.round(usedOnSite * tariff);
  const cost = Math.round(capacity * assumptions.costPerKw);
  return { capacity, month, annual: month * 12, savings, annualSavings: savings * 12, displaced: Math.round(usedOnSite * 12), cost,
    payback: savings ? cost / (savings * 12) : 0, constrained: capacity < requested };
}
