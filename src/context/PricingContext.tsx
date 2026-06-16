import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  type ReactNode,
} from 'react';
import type {
  PricingContextValue,
  PlanTier,
  SKUConfig,
  PlanFeature,
  ABVariant,
  AIRecommendation,
} from '../types/pricing.types';
import { resolveABVariant } from '../utils/skuResolver';

const PricingContext = createContext<PricingContextValue | null>(null);

interface PricingProviderProps {
  children: ReactNode;
  experimentId: string;
  skuConfig: SKUConfig[];
  features: PlanFeature[];
  aiRecommendation?: AIRecommendation | null;
  isLoading?: boolean;
}

/**
 * Layer 1 of 7: ShoppingContainer (parent page)
 * Layer 2 of 7: PricingProvider (this context)
 * Layer 3 of 7: TabNavigation (plan selector)
 * Layer 4 of 7: PricingCard (per-tier display)
 * Layer 5 of 7: FeatureList (inside card)
 * Layer 6 of 7: UpsellModal (conversion overlay)
 * Layer 7 of 7: ComparisonChart (feature matrix)
 */
export function PricingProvider({
  children,
  experimentId,
  skuConfig,
  features,
  aiRecommendation = null,
  isLoading = false,
}: PricingProviderProps) {
  const [activeTier, setActiveTier] = useState<PlanTier>('essentials');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  // Derive A/B variant once per session — memoized so it never flickers mid-session
  const abVariant: ABVariant = useMemo(
    () => resolveABVariant(experimentId),
    [experimentId]
  );

  const handleTierChange = useCallback((tier: PlanTier) => {
    setActiveTier(tier);
  }, []);

  const handleCycleChange = useCallback((cycle: 'monthly' | 'annual') => {
    setBillingCycle(cycle);
  }, []);

  // Memoize the full context value to prevent unnecessary re-renders across
  // the 7-layer tree when unrelated state updates
  const value = useMemo<PricingContextValue>(
    () => ({
      activeTier,
      setActiveTier: handleTierChange,
      billingCycle,
      setBillingCycle: handleCycleChange,
      skuConfig,
      features,
      abVariant,
      aiRecommendation,
      isLoading,
    }),
    [
      activeTier,
      handleTierChange,
      billingCycle,
      handleCycleChange,
      skuConfig,
      features,
      abVariant,
      aiRecommendation,
      isLoading,
    ]
  );

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
}

export function usePricingContext(): PricingContextValue {
  const ctx = useContext(PricingContext);
  if (!ctx) {
    throw new Error('usePricingContext must be used within <PricingProvider>');
  }
  return ctx;
}
