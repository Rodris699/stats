import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { countLeagueNames, getCompetitionName } from '../lib/leagues.js';

const BASE = 'https://raw.githubusercontent.com/oladeeayo/open-matchday/master';
const SEASON = '2627';
const REFERENCE_DATE = process.env.DATA_REFERENCE_DATE || '2026-12-31';
const REFERENCE_TIME = new Date(REFERENCE_DATE.length === 10 ? `${REFERENCE_DATE}T12:00:00Z` : REFERENCE_DATE).getTime();

const toNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const shortName = (name) => (name || '').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'XXX';

const toUtcDate = (date, time) => {
  if (!date) return null;
  if (!time) return `${date}T12:00:00Z`;
  return new Date(`${date}T${time}:00+01:00`).toISOString();
};

const parseCsv = async (url) => {
  const response = await fetch(url);
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`open-matchday returned ${response.status} for ${url}`);
  const text = await response.text();
  return parse(text, { columns: true, skip_empty_lines: true, relax_column_count: true });
};

const mapWithConcurrency = async (items, limit, fn) => {
  const results = new Array(items.length);
  let index = 0;
  const worker = async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await fn(items[current], current);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
};

const statsFor = (row, side) => ({
  shots: toNumber(row[`${side}_shots`]),
  shotsOnTarget: toNumber(row[`${side}_target`]),
  fouls: toNumber(row[`${side}_fouls`]),
  corners: toNumber(row[`${side}_corners`]),
  corners1h: toNumber(row[`${side}_corners_1h`]),
  corners2h: toNumber(row[`${side}_corners_2h`]),
  yellowCards: toNumber(row[`${side}_yellow`]),
  redCards: toNumber(row[`${side}_red`]),
  offsides: toNumber(row[`${side}_offsides`]),
  gkSaves: toNumber(row[`${side}_saves`]),
  possession: toNumber(row[`${side}_possession`])
});

const resultToMatch = (row, league) => ({
  id: `result-${league.folder}-${row.gw}-${row.date}-${row.home}-${row.away}`,
  status: 'FINISHED',
  utcDate: toUtcDate(row.date, row.time),
  competition: { name: league.competitionName || league.league },
  matchday: toNumber(row.gw),
  homeTeam: { name: row.home, tla: shortName(row.home) },
  awayTeam: { name: row.away, tla: shortName(row.away) },
  score: {
    fullTime: { home: toNumber(row.ft_home), away: toNumber(row.ft_away) },
    halfTime: { home: toNumber(row.ht_home), away: toNumber(row.ht_away) }
  },
  stats: {
    home: statsFor(row, 'home'),
    away: statsFor(row, 'away')
  },
  source: 'open-matchday'
});

const oddsKey = (row) => `${row.gw}|${row.date}|${row.home}|${row.away}`;

const toOdds = (row) => row ? {
  home: toNumber(row.home_odds),
  draw: toNumber(row.draw_odds),
  away: toNumber(row.away_odds),
  bttsYes: toNumber(row.btts_yes),
  over25: toNumber(row.over25)
} : undefined;

const fixtureToMatch = (row, league, oddsRow) => ({
  id: `fixture-${league.folder}-${row.gw}-${row.date}-${row.home}-${row.away}`,
  status: 'SCHEDULED',
  utcDate: toUtcDate(row.date, row.time),
  competition: { name: league.competitionName || league.league },
  matchday: toNumber(row.gw),
  homeTeam: { name: row.home, tla: shortName(row.home) },
  awayTeam: { name: row.away, tla: shortName(row.away) },
  score: {
    fullTime: { home: null, away: null },
    halfTime: { home: null, away: null }
  },
  stats: { home: {}, away: {} },
  odds: toOdds(oddsRow),
  source: 'open-matchday'
});

const dedupeMatches = (matches) => {
  const seen = new Set();
  return matches.filter((match) => {
    const key = `${match.competition?.name || ''}|${match.homeTeam.name}|${match.awayTeam.name}|${match.utcDate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

async function main() {
  const response = await fetch(`${BASE}/build_summary.json`);
  if (!response.ok) throw new Error(`open-matchday build_summary returned ${response.status}`);
  const summary = await response.json();
  const leagueNameCounts = countLeagueNames(summary.leagues);
  const leagues = summary.leagues.filter((item) => item.folder && ((item.results || 0) > 0 || (item.fixtures || 0) > 0));
  const resultMatches = [];
  const fixtureMatches = [];

  await mapWithConcurrency(leagues, 6, async (league) => {
    const leagueWithName = { ...league, competitionName: getCompetitionName(league, leagueNameCounts) };
    const [results, fixtures, oddsRows] = await Promise.all([
      parseCsv(`${BASE}/${league.folder}/results_${SEASON}.csv`),
      parseCsv(`${BASE}/${league.folder}/fixtures_${SEASON}.csv`),
      parseCsv(`${BASE}/${league.folder}/odds_fixtures_${SEASON}.csv`)
    ]);
    for (const row of results) resultMatches.push(resultToMatch(row, leagueWithName));
    const oddsByKey = new Map(oddsRows.map((row) => [oddsKey(row), row]));
    for (const row of fixtures) fixtureMatches.push(fixtureToMatch(row, leagueWithName, oddsByKey.get(oddsKey(row))));
  });

  const uniqueResults = dedupeMatches(resultMatches);
  const uniqueFixtures = dedupeMatches(fixtureMatches)
    .filter((match) => new Date(match.utcDate).getTime() >= REFERENCE_TIME);
  const fixturesByLeague = new Map();
  for (const match of uniqueFixtures) {
    const league = match.competition?.name || 'Unknown';
    if (!fixturesByLeague.has(league)) fixturesByLeague.set(league, []);
    fixturesByLeague.get(league).push(match);
  }
  const selectedFixtures = [];
  for (const leagueFixtures of fixturesByLeague.values()) {
    leagueFixtures.sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
    selectedFixtures.push(...leagueFixtures.slice(0, 3));
  }

  const output = {
    source: 'open-matchday',
    referenceDate: REFERENCE_DATE,
    generatedAt: new Date().toISOString(),
    matches: [...uniqueResults, ...selectedFixtures]
  };
  const outputDirectory = path.join('public', 'data');
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(path.join(outputDirectory, 'open-matchday.json'), JSON.stringify(output));
  console.log(`Saved ${output.matches.length} matches from ${leagues.length} leagues`);
}

main().catch((error) => {
  console.warn(`open-matchday fetch failed: ${error.message}. Keeping existing data.`);
});
