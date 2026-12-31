import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const token = process.env.FOOTBALL_DATA_API_TOKEN;
const referenceDate = process.env.DATA_REFERENCE_DATE || '2026-12-31';

const day = 24 * 60 * 60 * 1000;
const formatDate = (date) => date.toISOString().slice(0, 10);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        'X-Auth-Token': token
      }
    });
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 65000);
      continue;
    }
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`football-data.org returned ${response.status}: ${body}`);
    }
    return response.json();
  }
  throw new Error('football-data.org rate limit retries exhausted');
}

async function main() {
  if (!token) {
    console.log('FOOTBALL_DATA_API_TOKEN is not set; keeping mock fallback data.');
    return;
  }

  const reference = new Date(`${referenceDate}T12:00:00Z`);
  const year = reference.getUTCFullYear();
  const month = reference.getUTCMonth();
  const currentStartYear = month >= 6 ? year : year - 1;
  const historySeasons = Math.max(1, Number(process.env.HISTORY_SEASONS || 2));
  const seasonRanges = Array.from({ length: historySeasons }, (_, index) => {
    const startYear = currentStartYear - index;
    return {
      start: new Date(Date.UTC(startYear, 7, 1)),
      end: new Date(Date.UTC(startYear + 1, 4, 31))
    };
  });

  const matches = new Map();
  let requestCount = 0;

  for (const season of seasonRanges) {
    let cursor = season.start;
    while (cursor <= season.end) {
      const rangeEnd = new Date(Math.min(cursor.getTime() + 9 * day, season.end.getTime()));
      const url = `https://api.football-data.org/v4/matches?dateFrom=${formatDate(cursor)}&dateTo=${formatDate(rangeEnd)}`;
      const data = await fetchJson(url);
      for (const match of data.matches || []) {
        matches.set(match.id, match);
      }
      requestCount += 1;
      cursor = new Date(rangeEnd.getTime() + day);
      await sleep(6500);
    }
  }

  const output = {
    source: 'football-data.org',
    referenceDate,
    season: {
      startDate: formatDate(seasonRanges[seasonRanges.length - 1].start),
      endDate: formatDate(seasonRanges[0].end)
    },
    seasons: seasonRanges.map((season) => ({
      startDate: formatDate(season.start),
      endDate: formatDate(season.end)
    })),
    fetchedAt: new Date().toISOString(),
    matches: [...matches.values()]
  };

  const outputDirectory = path.join('public', 'data');
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(path.join(outputDirectory, 'football-data-matches.json'), JSON.stringify(output, null, 2));
  console.log(`Saved ${output.matches.length} matches from ${requestCount} requests to ${path.join(outputDirectory, 'football-data-matches.json')}`);
}

main().catch((error) => {
  console.warn(`football-data.org fetch failed: ${error.message}. Keeping mock fallback data.`);
});
