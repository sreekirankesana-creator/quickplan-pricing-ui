import React, { memo, useCallback } from 'react';
import type { PricingCardProps, PlanTier } from '../../types/pricing.types';
import { usePricingContext } from '../../context/PricingContext';
import { resolveSKU, getPlanDisplayName, formatPrice, annualSavings } from '../../utils/skuResolver';
import styles from './PricingCard.module.css';

const TIER_SUBTITLES: Record<PlanTier, string> = {
  'simple-start': 'For solopreneurs getting started',
  essentials: 'For growing small businesses',
  plus: 'For businesses ready to scale',
  advanced: 'For complex, multi-user operations',
};

/**
 * PricingCard — Layer 4/7 of the ShoppingComponent → PricingContext tree.
 *
 * Accepts an optional `aiCopy` prop from the AI personalization layer
 * (sku_prediction / copy_guidance) to override default headline and CTA text
 * without changing component logic.
 *
 * Memoized: only re-renders when its own tier's SKU data or the active tier changes.
 */
const PricingCard = memo(function PricingCard({
  tier,
  variant = 'control',
  onSelect,
  isRecommended = false,
  aiCopy,
  className = '',
}: PricingCardProps) {
  const { billingCycle, skuConfig } = usePricingContext();

  const sku = resolveSKU(skuConfig, tier, billingCycle);
  const monthlySku = resolveSKU(skuConfig, tier, 'monthly');
  const savings =
    billingCycle === 'annual' && sku && monthlySku
      ? annualSavings(monthlySku.price, sku.price)
      : null;

  const handleSelect = useCallback(() => onSelect(tier), [onSelect, tier]);

  const headline = aiCopy?.headline ?? getPlanDisplayName(tier);
  const ctaLabel = aiCopy?.ctaLabel ?? (tier === 'simple-start' ? 'Start free' : 'Try free for 30 days');
  const badgeText = aiCopy?.badgeText ?? (isRecommended ? 'Most popular' : null);

  if (!sku) return null;

  return (
    <article
      className={[
        styles.card,
        isRecommended ? styles.recommended : '',
        variant !== 'control' ? styles[`variant-${variant}`] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-tier={tier}
      data-variant={variant}
      aria-label={`${headline} plan`}
    >
      {badgeText && (
        <span className={styles.badge} aria-label="Recommended plan">
          {badgeText}
        </span>
      )}

      <header className={styles.header}>
        <h3 className={styles.planName}>{headline}</h3>
        <p className={styles.subtitle}>{TIER_SUBTITLES[tier]}</p>
      </header>

      <div className={styles.pricing}>
        {sku.promotionalPrice ? (
          <>
            <span className={styles.promoPrice}>{formatPrice(sku.promotionalPrice)}</span>
            <span className={styles.originalPrice}>{formatPrice(sku.price)}</span>
            {sku.promotionLabel && (
              <span className={styles.promoLabel}>{sku.promotionLabel}</span>
            )}
          </>
        ) : (
          <span className={styles.price}>{formatPrice(sku.price)}</span>
        )}
        <span className={styles.billingNote}>
          /mo{billingCycle === 'annual' ? ', billed annually' : ''}
        </span>
        {savings && (
          <span className={styles.savings}>Save {savings}% with annual</span>
        )}
      </div>

      <button
        className={styles.cta}
        onClick={handleSelect}
        type="button"
        aria-label={`${ctaLabel} — ${headline} plan`}
      >
        {ctaLabel}
      </button>
    </article>
  );
});

export default PricingCard;
