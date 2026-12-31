export const PLANS = [
  {
    id: 'free',
    name: 'Darmowy',
    description: 'Ograniczona liczba topowych trendów.',
    features: ['topTrends', 'watchlist']
  },
  {
    id: 'extended',
    name: 'Rozszerzony',
    description: 'Pełne filtry i zapisywane presety.',
    features: ['topTrends', 'watchlist', 'fullFilters', 'savedPresets']
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Wycena fair odds i value względem modelu.',
    features: ['topTrends', 'watchlist', 'fullFilters', 'savedPresets', 'fairOdds']
  }
];

export function canAccess(planId, feature) {
  const plan = PLANS.find((item) => item.id === planId);
  return Boolean(plan && plan.features.includes(feature));
}
