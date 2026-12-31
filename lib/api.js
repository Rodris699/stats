import { mockTrends, PLAYERS, REFERENCE_DATE } from './mock-data.js';
import { mapOpenMatchdayMatches } from './open-matchday.js';
import { getMatchDetail } from './trends.js';

const getBasePath = () => process.env.NEXT_PUBLIC_BASE_PATH || '';

const mockPlayers = () => ({
  items: PLAYERS.map((player) => ({ ...player, demo: true })),
  demo: true
});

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
    const response = await fetch(`${getBasePath()}/data/open-matchday.json`);
    if (response.ok) {
      const payload = await response.json();
      const mapped = mapOpenMatchdayMatches(payload, REFERENCE_DATE);
      if (mapped.length > 0) {
        const demoTrends = mockTrends.filter((trend) => ['throwIns', 'goalKicks', 'tackles'].includes(trend.marketKey));
        return [...mapped, ...demoTrends];
      }
    }
  } catch {
    return mockTrends;
  }

  return mockTrends;
}

export async function fetchPlayers() {
  try {
    const response = await fetch(`${getBasePath()}/data/open-matchday.json`);
    if (response.ok) {
      const payload = await response.json();
      if (payload.players?.length > 0) {
        const items = [...payload.players]
          .sort((a, b) => (b.minutes || 0) - (a.minutes || 0))
          .slice(0, 500);
        return { items, demo: false };
      }
    }
  } catch {
    return mockPlayers();
  }
  return mockPlayers();
}

export async function fetchMatchDetail(trend) {
  if (!trend.demo) {
    return { ...trend, squad: [], referee: null };
  }
  return getMatchDetail(trend);
}
