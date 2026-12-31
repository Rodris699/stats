import { mockTrends, REFERENCE_DATE } from './mock-data.js';
import { mapFootballDataMatches } from './football-data.js';
import { getMatchDetail } from './trends.js';

export async function fetchTrends() {
  const feedUrl = process.env.NEXT_PUBLIC_STATS_FEED_URL;
  if (feedUrl) {
    const response = await fetch(feedUrl);
    if (!response.ok) {
      throw new Error(`Stats feed failed with status ${response.status}`);
    }
    return response.json();
  }

  try {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const response = await fetch(`${basePath}/data/football-data-matches.json`);
    if (response.ok) {
      const payload = await response.json();
      const mapped = mapFootballDataMatches(payload, REFERENCE_DATE);
      if (mapped.length > 0) {
        const demoTrends = mockTrends.filter((trend) => !['goals', 'btts'].includes(trend.marketKey));
        return [...mapped, ...demoTrends];
      }
    }
  } catch {
    return mockTrends;
  }

  return mockTrends;
}

export async function fetchMatchDetail(trend) {
  if (trend.source === 'football-data.org') {
    return { ...trend, squad: [], referee: null };
  }
  return getMatchDetail(trend);
}
