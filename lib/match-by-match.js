import { getMatchStatValue, normalizeLeague } from './open-matchday.js';

export const MATCH_BY_MATCH_MARKETS = [
  { key: 'corners', label: 'Rzuty rożne' },
  { key: 'shots', label: 'Strzały ogółem' },
  { key: 'shotsOnTarget', label: 'Strzały celne' },
  { key: 'fouls', label: 'Faule' },
  { key: 'cards', label: 'Kartki' },
  { key: 'offsides', label: 'Spalone' },
  { key: 'gkSaves', label: 'Interwencje bramkarskie' }
];

export const MATCH_BY_MATCH_MODES = [
  { key: 'home', label: 'Mecz domowy' },
  { key: 'away', label: 'Mecz wyjazdowy' },
  { key: 'total', label: 'Łącznie' },
  { key: 'separate', label: 'Osobno H / A' }
];

const hasValue = (value) => typeof value === 'number' && Number.isFinite(value);

export const isFinishedMatch = (match) =>
  match?.status === 'FINISHED' &&
  hasValue(match.score?.fullTime?.home) &&
  hasValue(match.score?.fullTime?.away);

const hasAnyStat = (match) => MATCH_BY_MATCH_MARKETS.some(({ key }) =>
  hasValue(getMatchStatValue(match, 'home', key, 'full')) ||
  hasValue(getMatchStatValue(match, 'away', key, 'full'))
);

export function getMatchByMatchLeagues(matches) {
  const leagues = new Set();
  for (const match of matches) {
    if (!isFinishedMatch(match) || !hasAnyStat(match)) continue;
    const league = normalizeLeague(match.competition?.name || '');
    if (league) leagues.add(league);
  }
  return [...leagues].sort((a, b) => a.localeCompare(b, 'pl'));
}

export function getLeagueMatches(matches, league) {
  return matches
    .filter((match) => isFinishedMatch(match) && normalizeLeague(match.competition?.name || '') === league)
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
}

export function getMatchdayGroups(matches, league) {
  const groups = new Map();
  for (const match of getLeagueMatches(matches, league)) {
    const key = match.matchday ?? 'without-matchday';
    if (!groups.has(key)) {
      groups.set(key, { matchday: match.matchday ?? null, matches: [] });
    }
    groups.get(key).matches.push(match);
  }
  return [...groups.values()].sort((a, b) => {
    if (a.matchday === null) return 1;
    if (b.matchday === null) return -1;
    return a.matchday - b.matchday;
  });
}

export function getMatchSideValues(match, marketKey) {
  return {
    home: getMatchStatValue(match, 'home', marketKey, 'full'),
    away: getMatchStatValue(match, 'away', marketKey, 'full')
  };
}

export function getMatchModeValues(match, marketKey, mode) {
  const { home, away } = getMatchSideValues(match, marketKey);
  if (mode === 'home') return [home];
  if (mode === 'away') return [away];
  if (mode === 'total') return [hasValue(home) && hasValue(away) ? home + away : null];
  return [home, away];
}

export function computeLineStats(values, threshold) {
  const valid = values.filter(hasValue);
  if (valid.length === 0) return { average: 0, hitRate: 0, hits: 0, total: 0 };
  const hits = valid.filter((value) => value >= threshold).length;
  const total = valid.length;
  const average = Math.round((valid.reduce((sum, value) => sum + value, 0) / total) * 10) / 10;
  return { average, hitRate: Math.round((hits / total) * 100), hits, total };
}
