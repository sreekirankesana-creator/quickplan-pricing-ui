import type { PlanTier, SKUConfig, ABVariant } from '../types/pricing.types';

const PLAN_ORDER: PlanTier[] = ['simple-start', 'essentials', 'plus', 'advanced'];

const PLAN_DISPLAY_NAMES: Record<PlanTier, string> = {
  'simple-start': 'Simple Start',
  essentials: 'Essentials',
  plus: 'Plus',
  advanced: 'Advanced',
};

/**
 * Resolves the correct SKU config for a given tier and billing cycle.
 * In production this would fan out across 40M+ SKU variants keyed by
 * (tier × billingCycle × region × promotionCode × customerSegment).
 *
 * Memoize the caller with useMemo — this lookup is O(n) across SKUs.
 */
export function resolveSKU(
  skuConfig: SKUConfig[],
  tier: PlanTier,
  billingCycle: 'monthly' | 'annual'
): SKUConfig | undefined {
  return skuConfig.find(
    (s) => s.planTier === tier && s.billingCycle === billingCycle
  );
}

/**
 * Derives A/B variant from experimentId + a stable per-session token.
 * In production, replace with your experimentation SDK (e.g. LaunchDarkly, Optimizely).
 */
export function resolveABVariant(experimentId: string): ABVariant {
  const variants: ABVariant[] = ['control', 'variantA', 'variantB'];
  // Stable hash from experimentId so the variant doesn't change on re-render
  const hash = experimentId
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return variants[hash % variants.length];
}

export function getPlanDisplayName(tier: PlanTier): string {
  return PLAN_DISPLAY_NAMES[tier];
}

export function getNextTier(tier: PlanTier): PlanTier | null {
  const idx = PLAN_ORDER.indexOf(tier);
  return idx < PLAN_ORDER.length - 1 ? PLAN_ORDER[idx + 1] : null;
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function annualSavings(monthly: number, annual: number): number {
  return Math.round(((monthly * 12 - annual * 12) / (monthly * 12)) * 100);
}
