import { useQuery } from '@tanstack/react-query';
import type { SKUConfig, PlanFeature } from '../types/pricing.types';

const PRICING_QUERY = `
  query GetPricingData($region: String!, $billingCycle: BillingCycle) {
    skuConfig(region: $region, billingCycle: $billingCycle) {
      skuId
      planTier
      price
      billingCycle
      promotionalPrice
      promotionLabel
    }
    planFeatures {
      id
      label
      tiers
      highlight
    }
  }
`;

interface PricingData {
  skuConfig: SKUConfig[];
  features: PlanFeature[];
}

async function fetchPricingData(region: string): Promise<PricingData> {
  // In production, point this to your GraphQL endpoint
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? '/api/graphql';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: PRICING_QUERY,
      variables: { region },
    }),
  });

  if (!res.ok) throw new Error('Failed to fetch pricing data');

  const { data, errors } = await res.json();
  if (errors?.length) throw new Error(errors[0].message);

  return data;
}

/**
 * usePricingData
 *
 * Fetches SKU configs and feature matrix from the GraphQL pricing API.
 * Uses TanStack Query for:
 *   - Automatic background refetching (staleTime: 5 min)
 *   - Request deduplication across concurrent consumers
 *   - Retry on transient failures (3 attempts, exponential backoff)
 */
export function usePricingData(region = 'US') {
  return useQuery<PricingData>({
    queryKey: ['pricing', region],
    queryFn: () => fetchPricingData(region),
    staleTime: 5 * 60 * 1000,   // 5 minutes — pricing rarely changes mid-session
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
  });
}
