import { mockTrends } from './mock-data.js';
import { getMatchDetail } from './trends.js';

export async function fetchTrends() {
  const feedUrl = process.env.NEXT_PUBLIC_STATS_FEED_URL;
  if (!feedUrl) {
    return mockTrends;
  }
  const response = await fetch(feedUrl);
  if (!response.ok) {
    throw new Error(`Stats feed failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchMatchDetail(trend) {
  return getMatchDetail(trend);
}
