export type PlanTier = 'simple-start' | 'essentials' | 'plus' | 'advanced';

export type ABVariant = 'control' | 'variantA' | 'variantB';

export interface SKUConfig {
  skuId: string;
  planTier: PlanTier;
  price: number;
  billingCycle: 'monthly' | 'annual';
  promotionalPrice?: number;
  promotionLabel?: string;
}

export interface PlanFeature {
  id: string;
  label: string;
  tiers: Record<PlanTier, boolean | string>;
  highlight?: boolean;
}

export interface AIRecommendation {
  skuPrediction: string;
  copyGuidance: {
    headline: string;
    ctaLabel: string;
    badgeText?: string;
  };
  confidence: number;
}

export interface PricingContextValue {
  activeTier: PlanTier;
  setActiveTier: (tier: PlanTier) => void;
  billingCycle: 'monthly' | 'annual';
  setBillingCycle: (cycle: 'monthly' | 'annual') => void;
  skuConfig: SKUConfig[];
  features: PlanFeature[];
  abVariant: ABVariant;
  aiRecommendation: AIRecommendation | null;
  isLoading: boolean;
}

export interface PricingCardProps {
  tier: PlanTier;
  variant?: ABVariant;
  onSelect: (tier: PlanTier) => void;
  isRecommended?: boolean;
  aiCopy?: AIRecommendation['copyGuidance'];
  className?: string;
}

export interface TabNavigationProps {
  activeTier: PlanTier;
  onTierChange: (tier: PlanTier) => void;
  variant?: ABVariant;
}

export interface ComparisonChartProps {
  features: PlanFeature[];
  activeTiers?: PlanTier[];
  highlightTier?: PlanTier;
}

export interface UpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: PlanTier;
  suggestedTier: PlanTier;
  aiCopy?: AIRecommendation['copyGuidance'];
  onAccept: (tier: PlanTier) => void;
}
