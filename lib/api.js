import { mapOpenMatchdayMatches } from './open-matchday.js';
import { REFERENCE_DATE } from './constants.js';

const getBasePath = () => process.env.NEXT_PUBLIC_BASE_PATH || '';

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
      return mapOpenMatchdayMatches(payload, REFERENCE_DATE);
    }
  } catch {
    return [];
  }
  return [];
}

export async function fetchMatches() {
  try {
    const response = await fetch(`${getBasePath()}/data/open-matchday.json`);
    if (response.ok) {
      const payload = await response.json();
      return payload.matches || [];
    }
  } catch {
    return [];
  }
  return [];
}

export async function fetchMatchDetail(trend) {
  return trend;
}
