import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PricingCard from '../components/PricingCard/PricingCard';
import { PricingProvider } from '../context/PricingContext';
import type { SKUConfig, PlanFeature } from '../types/pricing.types';

const MOCK_SKU_CONFIG: SKUConfig[] = [
  { skuId: 'ess-monthly-001', planTier: 'essentials', price: 3000, billingCycle: 'monthly' },
  { skuId: 'ess-annual-001', planTier: 'essentials', price: 2500, billingCycle: 'annual' },
  { skuId: 'plus-monthly-001', planTier: 'plus', price: 8500, billingCycle: 'monthly' },
];

const MOCK_FEATURES: PlanFeature[] = [
  {
    id: 'invoicing',
    label: 'Invoicing',
    tiers: { 'simple-start': true, essentials: true, plus: true, advanced: true },
  },
];

function renderWithContext(ui: React.ReactElement) {
  return render(
    <PricingProvider
      experimentId="test-exp-001"
      skuConfig={MOCK_SKU_CONFIG}
      features={MOCK_FEATURES}
    >
      {ui}
    </PricingProvider>
  );
}

describe('PricingCard', () => {
  it('renders the plan name', () => {
    renderWithContext(
      <PricingCard tier="essentials" onSelect={jest.fn()} />
    );
    expect(screen.getByText('Essentials')).toBeInTheDocument();
  });

  it('displays correct monthly price', () => {
    renderWithContext(
      <PricingCard tier="essentials" onSelect={jest.fn()} />
    );
    expect(screen.getByText('$30.00')).toBeInTheDocument();
  });

  it('calls onSelect with correct tier when CTA is clicked', () => {
    const onSelect = jest.fn();
    renderWithContext(
      <PricingCard tier="essentials" onSelect={onSelect} />
    );
    fireEvent.click(screen.getByRole('button', { name: /try free/i }));
    expect(onSelect).toHaveBeenCalledWith('essentials');
  });

  it('renders recommended badge when isRecommended is true', () => {
    renderWithContext(
      <PricingCard tier="essentials" onSelect={jest.fn()} isRecommended />
    );
    expect(screen.getByText('Most popular')).toBeInTheDocument();
  });

  it('renders AI copy overrides when aiCopy is provided', () => {
    renderWithContext(
      <PricingCard
        tier="essentials"
        onSelect={jest.fn()}
        aiCopy={{
          headline: 'Perfect for your team',
          ctaLabel: 'Claim your spot',
          badgeText: 'AI recommended',
        }}
      />
    );
    expect(screen.getByText('Perfect for your team')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /claim your spot/i })).toBeInTheDocument();
    expect(screen.getByText('AI recommended')).toBeInTheDocument();
  });

  it('applies variant class for A/B variants', () => {
    const { container } = renderWithContext(
      <PricingCard tier="essentials" onSelect={jest.fn()} variant="variantA" />
    );
    expect(container.querySelector('[data-variant="variantA"]')).toBeInTheDocument();
  });
});
