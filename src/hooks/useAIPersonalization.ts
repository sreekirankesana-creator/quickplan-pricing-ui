import { useState, useEffect } from 'react';
import type { AIRecommendation } from '../types/pricing.types';

interface UseAIPersonalizationOptions {
  userId: string;
  experimentId: string;
  fallback: AIRecommendation;
  endpoint?: string; // if omitted, uses mock
}

interface UseAIPersonalizationResult {
  recommendation: AIRecommendation | null;
  isLoading: boolean;
  error: string | null;
}

// Mock adapter — swap for real endpoint with zero component changes
const MOCK_RECOMMENDATIONS: Record<string, AIRecommendation> = {
  new_user: {
    skuPrediction: 'essentials-monthly',
    copyGuidance: {
      headline: 'Start simple, scale fast',
      ctaLabel: 'Try Essentials free',
      badgeText: 'Best for you',
    },
    confidence: 0.82,
  },
  power_user: {
    skuPrediction: 'plus-annual',
    copyGuidance: {
      headline: 'You're ready for Plus',
      ctaLabel: 'Upgrade to Plus',
      badgeText: 'Recommended upgrade',
    },
    confidence: 0.91,
  },
};

async function fetchRecommendation(
  userId: string,
  experimentId: string,
  endpoint?: string
): Promise<AIRecommendation> {
  if (!endpoint) {
    // Mock: simulate network latency
    await new Promise((r) => setTimeout(r, 400));
    // Segment user by ID parity as a stand-in for real ML scoring
    const segment = parseInt(userId, 36) % 2 === 0 ? 'power_user' : 'new_user';
    return MOCK_RECOMMENDATIONS[segment];
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, experimentId }),
  });
  if (!res.ok) throw new Error(`AI endpoint error: ${res.status}`);
  return res.json();
}

/**
 * useAIPersonalization
 *
 * Fetches sku_prediction and copy_guidance from an AI personalization endpoint.
 * Falls back to `options.fallback` on error or while loading.
 *
 * Swap `endpoint` from undefined (mock) to your real URL without touching components.
 */
export function useAIPersonalization({
  userId,
  experimentId,
  fallback,
  endpoint,
}: UseAIPersonalizationOptions): UseAIPersonalizationResult {
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchRecommendation(userId, experimentId, endpoint)
      .then((rec) => {
        if (!cancelled) {
          setRecommendation(rec);
          setIsLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          console.warn('[useAIPersonalization] Falling back to default:', err.message);
          setRecommendation(fallback);
          setError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, experimentId, endpoint, fallback]);

  return { recommendation, isLoading, error };
}
