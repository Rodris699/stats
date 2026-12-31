import { getMatchStatValue, normalizeLeague } from './open-matchday.js';

export const MATCH_BY_MATCH_MARKETS = [
  { key: 'corners', label: 'Rzuty rożne', max: 13 },
  { key: 'shots', label: 'Strzały ogółem', max: 22 },
  { key: 'shotsOnTarget', label: 'Strzały celne', max: 12 },
  { key: 'fouls', label: 'Faule', max: 20 },
  { key: 'cards', label: 'Kartki', max: 10 },
  { key: 'offsides', label: 'Spalone', max: 7 },
  { key: 'gkSaves', label: 'Interwencje bramkarskie', max: 8 }
];

export const MATCH_BY_MATCH_MODES = [
  { key: 'home', label: 'Mecz domowy' },
  { key: 'away', label: 'Mecz wyjazdowy' },
  { key: 'total', label: 'Łącznie' },
  { key: 'separate', label: 'Osobno H / A' }
];

export const MATCH_BY_MATCH_BASES = [
  { key: 'team', label: 'Osobno — linia drużyny' },
  { key: 'match', label: 'Łącznie — obie drużyny' }
];

export const MATCH_BY_MATCH_VENUES = [
  { key: 'all', label: 'Wszystkie mecze' },
  { key: 'home', label: 'Tylko domowe (H)' },
  { key: 'away', label: 'Tylko wyjazdowe (A)' }
];

export const DEFAULT_TEAM_THRESHOLDS = {
  corners: 6.5,
  shots: 11.5,
  shotsOnTarget: 4.5,
  fouls: 10.5,
  cards: 2.5,
  offsides: 2.5,
  gkSaves: 3.5
};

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

export function getMatchTotalValue(match, marketKey) {
  const { home, away } = getMatchSideValues(match, marketKey);
  return hasValue(home) && hasValue(away) ? home + away : null;
}

export function getMatchModeValues(match, marketKey, mode) {
  const { home, away } = getMatchSideValues(match, marketKey);
  if (mode === 'home') return [home];
  if (mode === 'away') return [away];
  if (mode === 'total') return [getMatchTotalValue(match, marketKey)];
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

export function getTeamMatrix(matches, league, marketKey, basis = 'team', venue = 'all') {
  const leagueMatches = getLeagueMatches(matches, league);
  const gameweeks = [...new Set(leagueMatches.map((match) => match.matchday).filter(Number.isFinite))]
    .sort((a, b) => a - b);
  const teams = [...new Set(leagueMatches.flatMap((match) => [match.homeTeam.name, match.awayTeam.name]))]
    .sort((a, b) => a.localeCompare(b, 'pl'));
  const rows = teams.map((team) => ({
    team,
    cells: Object.fromEntries(gameweeks.map((gameweek) => [gameweek, null]))
  }));
  const rowsByTeam = new Map(rows.map((row) => [row.team, row]));
  const venueSide = venue === 'home' ? 'H' : venue === 'away' ? 'A' : venue;

  for (const match of leagueMatches) {
    if (!Number.isFinite(match.matchday)) continue;
    const homeTeam = match.homeTeam.name;
    const awayTeam = match.awayTeam.name;
    const { home, away } = getMatchSideValues(match, marketKey);
    const total = getMatchTotalValue(match, marketKey);
    const entries = [
      { team: homeTeam, venue: 'H', value: basis === 'match' ? total : home, own: home, opponent: away },
      { team: awayTeam, venue: 'A', value: basis === 'match' ? total : away, own: away, opponent: home }
    ];

    for (const entry of entries) {
      if (venueSide !== 'all' && entry.venue !== venueSide) continue;
      const row = rowsByTeam.get(entry.team);
      if (!row) continue;
      row.cells[match.matchday] = {
        value: entry.value,
        ownValue: entry.own,
        opponentValue: entry.opponent,
        venue: entry.venue,
        homeTeam,
        awayTeam,
        opponent: entry.team === homeTeam ? awayTeam : homeTeam,
        matchId: match.id,
        utcDate: match.utcDate,
        matchday: match.matchday,
        basis
      };
    }
  }

  return { gameweeks, rows };
}

export function getMatrixRowStats(row, threshold) {
  return computeLineStats(Object.values(row.cells).map((cell) => cell?.value), threshold);
}

export function getLatestMatrixCell(row) {
  const cells = Object.values(row.cells)
    .filter((cell) => cell && hasValue(cell.value))
    .sort((a, b) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime());
  return cells[0] || null;
}

export function getPairingGroups(matches, league) {
  const groups = new Map();
  for (const match of getLeagueMatches(matches, league)) {
    const homeTeam = match.homeTeam.name;
    const awayTeam = match.awayTeam.name;
    const key = [homeTeam, awayTeam].sort().join('|');
    if (!groups.has(key)) groups.set(key, { key, matches: [] });
    groups.get(key).matches.push(match);
  }
  return [...groups.values()];
}
