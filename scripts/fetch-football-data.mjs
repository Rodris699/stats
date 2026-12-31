import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const token = process.env.FOOTBALL_DATA_API_TOKEN;
const referenceDate = process.env.DATA_REFERENCE_DATE || '2026-12-31';

if (!token) {
  console.log('FOOTBALL_DATA_API_TOKEN is not set; keeping mock fallback data.');
  process.exit(0);
}

const reference = new Date(`${referenceDate}T12:00:00Z`);
const day = 24 * 60 * 60 * 1000;
const formatDate = (date) => date.toISOString().slice(0, 10);
const ranges = [
  {
    dateFrom: formatDate(new Date(reference.getTime() - 9 * day)),
    dateTo: formatDate(reference)
  },
  {
    dateFrom: formatDate(reference),
    dateTo: formatDate(new Date(reference.getTime() + 9 * day))
  }
];

const matches = new Map();

for (const range of ranges) {
  const url = `https://api.football-data.org/v4/matches?dateFrom=${range.dateFrom}&dateTo=${range.dateTo}`;
  const response = await fetch(url, {
    headers: {
      'X-Auth-Token': token
    }
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`football-data.org returned ${response.status}: ${body}`);
  }
  const data = await response.json();
  for (const match of data.matches || []) {
    matches.set(match.id, match);
  }
}

const output = {
  source: 'football-data.org',
  referenceDate,
  fetchedAt: new Date().toISOString(),
  matches: [...matches.values()]
};

const outputDirectory = path.join('public', 'data');
await mkdir(outputDirectory, { recursive: true });
await writeFile(path.join(outputDirectory, 'football-data-matches.json'), JSON.stringify(output, null, 2));
console.log(`Saved ${output.matches.length} matches to ${path.join(outputDirectory, 'football-data-matches.json')}`);
