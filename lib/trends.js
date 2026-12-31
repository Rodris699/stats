import { REFERENCE_DATE, TEAMS } from './mock-data.js';

export const DEFAULT_FILTERS = {
  search: '',
  timeWindow: null,
  markets: [],
  scope: 'all',
  period: 'all',
  leagueMode: 'all',
  activeTeamLeague: null,
  venueSide: 'all',
  minHitRate: 0,
  minHits: 0,
  minOdds: 0,
  minOpponentHitRate: 0,
  minH2hHits: 0,
  bookmaker: 'all',
  feedProvider: 'all',
  sortBy: 'hitRate'
};

const round1 = (value) => Math.round(value * 10) / 10;

const hashString = (value) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
};

const seeded = (seed) => {
  const value = Math.sin((seed + 1) * 777.77) * 10000;
  return value - Math.floor(value);
};

export function filterTrends(trends, filters, referenceDate = REFERENCE_DATE) {
  const search = filters.search.trim().toLowerCase();
  const reference = new Date(referenceDate).getTime();
  const windowEnd = filters.timeWindow == null ? Number.POSITIVE_INFINITY : reference + filters.timeWindow * 60 * 60 * 1000;

  return trends.filter((trend) => {
    const kickoff = new Date(trend.kickoff).getTime();
    const searchable = `${trend.teamName} ${trend.opponentName} ${trend.league} ${trend.homeTeam} ${trend.awayTeam}`.toLowerCase();

    if (search && !searchable.includes(search)) return false;
    if (kickoff < reference || kickoff > windowEnd) return false;
    if (filters.markets.length > 0 && !filters.markets.includes(trend.marketKey)) return false;
    if (filters.scope !== 'all' && trend.scope !== filters.scope) return false;
    if (filters.period !== 'all' && trend.period !== filters.period) return false;
    if (filters.leagueMode === 'same' && filters.activeTeamLeague && trend.league !== filters.activeTeamLeague) return false;
    if (filters.venueSide !== 'all' && trend.venueSide !== filters.venueSide) return false;
    if (trend.hitRate < filters.minHitRate) return false;
    if (trend.hits < filters.minHits) return false;
    if (trend.bestOdds < filters.minOdds) return false;
    if (trend.opponentHitRate < filters.minOpponentHitRate) return false;
    if (trend.h2hHits < filters.minH2hHits) return false;
    if (filters.bookmaker !== 'all' && trend.bookmaker !== filters.bookmaker) return false;
    if (filters.feedProvider !== 'all' && trend.feedProvider !== filters.feedProvider) return false;
    return true;
  });
}

export function sortTrends(trends, sortBy) {
  const sorted = [...trends];
  if (sortBy === 'value') {
    return sorted.sort((a, b) => b.valuePercent - a.valuePercent || b.hitRate - a.hitRate);
  }
  if (sortBy === 'odds') {
    return sorted.sort((a, b) => b.bestOdds - a.bestOdds || b.hitRate - a.hitRate);
  }
  if (sortBy === 'kickoff') {
    return sorted.sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime());
  }
  if (sortBy === 'average') {
    return sorted.sort((a, b) => b.average - a.average || b.hitRate - a.hitRate);
  }
  return sorted.sort((a, b) => b.hitRate - a.hitRate || b.hits - a.hits);
}

export function formatKickoff(isoDate) {
  return new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC'
  }).format(new Date(isoDate));
}

export function formatMarketLabel(trend) {
  if (trend.marketKey === 'btts') return 'BTTS';
  return `${trend.marketLabel} Over ${trend.threshold}`;
}

export function getMatchDetail(trend) {
  const seed = hashString(trend.id);
  const reference = new Date(REFERENCE_DATE).getTime();
  const opponents = TEAMS.filter((team) => team.name !== trend.teamName);
  const history = Array.from({ length: 8 }, (_, index) => {
    const matchSeed = seed + index * 17;
    const date = new Date(reference - index * 7 * 24 * 60 * 60 * 1000).toISOString();
    const value = Math.max(0, round1(trend.average + (seeded(matchSeed) - 0.5) * 6));
    const resultRoll = seeded(matchSeed + 1);
    const result = resultRoll > 0.62 ? 'W' : resultRoll > 0.32 ? 'D' : 'L';
    return {
      id: `${trend.id}-history-${index}`,
      date,
      opponent: opponents[matchSeed % opponents.length].name,
      result,
      value,
      hit: value >= trend.threshold
    };
  });

  const firstNames = ['M.', 'A.', 'T.', 'K.', 'L.', 'R.', 'P.', 'J.'];
  const lastNames = ['Nowak', 'Kowalski', 'Wiśniewski', 'Zieliński', 'Adeling', 'Kamiński', 'Lewandowski', 'Szymański'];
  const positions = ['GK', 'DF', 'MF', 'FW', 'FW'];
  const squad = positions.map((position, index) => {
    const playerSeed = seed + index * 31;
    const isGoalkeeper = position === 'GK';
    return {
      id: `${trend.id}-player-${index}`,
      name: `${firstNames[playerSeed % firstNames.length]} ${lastNames[(playerSeed + index) % lastNames.length]}`,
      position,
      rating: round1(6.4 + seeded(playerSeed + 1) * 2.8),
      shots: isGoalkeeper ? 0 : Math.floor(seeded(playerSeed + 2) * 6),
      shotsOnTarget: isGoalkeeper ? 0 : Math.floor(seeded(playerSeed + 3) * 3),
      fouls: Math.floor(seeded(playerSeed + 4) * 4),
      offsides: isGoalkeeper ? 0 : Math.floor(seeded(playerSeed + 5) * 3),
      yellowCards: seeded(playerSeed + 6) > 0.82 ? 1 : 0,
      redCards: 0,
      gkSaves: isGoalkeeper ? 2 + Math.floor(seeded(playerSeed + 7) * 5) : 0
    };
  });

  const refereeNames = ['M. Riedel', 'S. Marciniak', 'D. Orsato', 'A. Taylor', 'F. Mäuler'];
  const refereeSeed = seed + 91;
  const referee = {
    name: refereeNames[refereeSeed % refereeNames.length],
    cardsPerMatch: round1(3.2 + seeded(refereeSeed + 1) * 2.4),
    foulsPerMatch: round1(24 + seeded(refereeSeed + 2) * 12),
    offsidesPerMatch: round1(2.4 + seeded(refereeSeed + 3) * 2.2),
    penaltiesPerMatch: round1(seeded(refereeSeed + 4) * 0.8)
  };

  return { ...trend, history, squad, referee };
}
