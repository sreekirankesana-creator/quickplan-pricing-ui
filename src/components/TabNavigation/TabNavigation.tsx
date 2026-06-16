import React, { memo } from 'react';
import type { TabNavigationProps, PlanTier } from '../../types/pricing.types';
import { getPlanDisplayName } from '../../utils/skuResolver';
import { usePricingContext } from '../../context/PricingContext';
import styles from './TabNavigation.module.css';

const TIERS: PlanTier[] = ['simple-start', 'essentials', 'plus', 'advanced'];

/**
 * TabNavigation — Layer 3/7 of the prop tree.
 * Renders plan selector tabs + billing cycle toggle.
 * Reads billingCycle from context; tier selection is lifted up via onTierChange.
 */
const TabNavigation = memo(function TabNavigation({
  activeTier,
  onTierChange,
  variant = 'control',
}: TabNavigationProps) {
  const { billingCycle, setBillingCycle } = usePricingContext();

  return (
    <nav className={styles.nav} aria-label="Subscription plan selector">
      {/* Billing cycle toggle */}
      <div className={styles.cycleToggle} role="group" aria-label="Billing cycle">
        <button
          type="button"
          className={[styles.cycleBtn, billingCycle === 'monthly' ? styles.active : ''].join(' ')}
          onClick={() => setBillingCycle('monthly')}
          aria-pressed={billingCycle === 'monthly'}
        >
          Monthly
        </button>
        <button
          type="button"
          className={[styles.cycleBtn, billingCycle === 'annual' ? styles.active : ''].join(' ')}
          onClick={() => setBillingCycle('annual')}
          aria-pressed={billingCycle === 'annual'}
        >
          Annual
          <span className={styles.savingsBadge}>Save up to 30%</span>
        </button>
      </div>

      {/* Plan tier tabs */}
      <div
        className={[styles.tabs, variant !== 'control' ? styles[`variant-${variant}`] : ''].join(' ')}
        role="tablist"
        aria-label="Subscription plans"
      >
        {TIERS.map((tier) => (
          <button
            key={tier}
            type="button"
            role="tab"
            aria-selected={tier === activeTier}
            className={[styles.tab, tier === activeTier ? styles.activeTab : ''].join(' ')}
            onClick={() => onTierChange(tier)}
            data-tier={tier}
          >
            {getPlanDisplayName(tier)}
          </button>
        ))}
      </div>
    </nav>
  );
});

export default TabNavigation;
