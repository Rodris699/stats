import { REFERENCE_DATE } from './constants.js';

export const DEFAULT_FILTERS = {
  search: '',
  timeWindow: null,
  markets: [],
  leagues: [],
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

export function filterTrends(trends, filters, referenceDate = REFERENCE_DATE) {
  const search = filters.search.trim().toLowerCase();
  const reference = new Date(referenceDate).getTime();
  const windowEnd = filters.timeWindow == null ? Number.POSITIVE_INFINITY : reference + filters.timeWindow * 60 * 60 * 1000;

  let filtered = trends.filter((trend) => {
    const kickoff = new Date(trend.kickoff).getTime();
    const searchable = `${trend.teamName} ${trend.opponentName} ${trend.league} ${trend.homeTeam} ${trend.awayTeam}`.toLowerCase();

    if (search && !searchable.includes(search)) return false;
    if (kickoff < reference || kickoff > windowEnd) return false;
    if (filters.markets.length > 0 && !filters.markets.includes(trend.marketKey)) return false;
    if (filters.leagues.length > 0 && !filters.leagues.includes(trend.league)) return false;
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

  if (search) {
    const seen = new Set();
    filtered = filtered.filter((trend) => {
      const key = trend.fixtureId || `${trend.homeTeam}|${trend.awayTeam}|${trend.kickoff}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  return filtered;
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

export function formatSnapshot(isoDate) {
  return new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'medium',
    timeZone: 'UTC'
  }).format(new Date(isoDate));
}

export function formatMarketLabel(trend) {
  if (trend.marketKey === 'btts') return 'BTTS';
  return `${trend.marketLabel} Over ${trend.threshold}`;
}
