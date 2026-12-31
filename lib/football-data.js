import { REFERENCE_DATE } from './mock-data.js';

const round1 = (value) => Math.round(value * 10) / 10;

const LEAGUE_NAMES = {
  'Primera Division': 'La Liga',
  'Primera División': 'La Liga'
};

const normalizeLeague = (name) => LEAGUE_NAMES[name] || name;

const getScore = (match, period) => {
  const score = period === 'half' ? match.score?.halfTime : match.score?.fullTime;
  if (!score || typeof score.home !== 'number' || typeof score.away !== 'number') return null;
  return score;
};

const getMetricValue = (match, teamName, marketKey, scope, period) => {
  const score = getScore(match, period);
  if (!score) return null;
  const isHome = match.homeTeam.name === teamName;
  const goalsFor = isHome ? score.home : score.away;
  const goalsAgainst = isHome ? score.away : score.home;
  if (marketKey === 'btts') return goalsFor > 0 && goalsAgainst > 0 ? 1 : 0;
  if (scope === 'match') return goalsFor + goalsAgainst;
  return goalsFor;
};

const isHit = (value, marketKey) => marketKey === 'btts' ? value === 1 : value >= 2.5;

const getResult = (match, teamName) => {
  const score = getScore(match, 'full');
  if (!score) return '-';
  const isHome = match.homeTeam.name === teamName;
  const goalsFor = isHome ? score.home : score.away;
  const goalsAgainst = isHome ? score.away : score.home;
  if (goalsFor > goalsAgainst) return 'W';
  if (goalsFor < goalsAgainst) return 'L';
  return 'D';
};

const getTeamName = (team) => team.tla || team.shortName?.slice(0, 3).toUpperCase() || team.name.slice(0, 3).toUpperCase();

const computeStats = (matches, teamName, marketKey, scope, period) => {
  const values = matches
    .map((match) => getMetricValue(match, teamName, marketKey, scope, period))
    .filter((value) => value !== null);
  if (values.length === 0) return null;
  const hits = values.filter((value) => isHit(value, marketKey)).length;
  const total = values.length;
  return {
    hits,
    total,
    hitRate: Math.round((hits / total) * 100),
    average: round1(values.reduce((sum, value) => sum + value, 0) / total),
    values
  };
};

const getTeamMatches = (matches, teamName) => matches.filter((match) =>
  match.homeTeam.name === teamName || match.awayTeam.name === teamName
);

const getLeagueMatches = (matches, league) => matches.filter((match) => match.competition?.name === league);

const getH2HMatches = (matches, teamName, opponentName) => matches.filter((match) =>
  (match.homeTeam.name === teamName && match.awayTeam.name === opponentName) ||
  (match.homeTeam.name === opponentName && match.awayTeam.name === teamName)
);

const buildAverageCompare = (matches, teamName, marketKey, scope, period) => {
  const averageFor = (items) => computeStats(items, teamName, marketKey, scope, period)?.average || 0;
  return {
    all: averageFor(matches),
    home: averageFor(matches.filter((match) => match.homeTeam.name === teamName)),
    away: averageFor(matches.filter((match) => match.awayTeam.name === teamName))
  };
};

const getMomentum = (values) => {
  if (values.length < 2) return 'up';
  const recent = values.slice(-3);
  const previous = values.slice(-6, -3);
  const recentAverage = recent.reduce((sum, value) => sum + value, 0) / recent.length;
  const previousAverage = previous.length
    ? previous.reduce((sum, value) => sum + value, 0) / previous.length
    : recentAverage;
  return recentAverage >= previousAverage ? 'up' : 'down';
};

export function mapFootballDataMatches(payload, referenceDate = REFERENCE_DATE) {
  const matches = payload.matches || [];
  const reference = new Date(referenceDate).getTime();
  const finished = matches
    .filter((match) => match.status === 'FINISHED' && getScore(match, 'full'))
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
  const upcoming = matches
    .filter((match) => match.status !== 'FINISHED' && new Date(match.utcDate).getTime() >= reference)
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
  const trends = [];

  for (const match of upcoming) {
    for (const venueSide of ['H', 'A']) {
      const team = venueSide === 'H' ? match.homeTeam : match.awayTeam;
      const opponent = venueSide === 'H' ? match.awayTeam : match.homeTeam;
      const teamName = team.name;
      const opponentName = opponent.name;
      const teamMatches = getTeamMatches(finished, teamName);
      const opponentMatches = getTeamMatches(finished, opponentName);
      const leagueMatches = getLeagueMatches(finished, match.competition?.name);
      const h2hMatches = getH2HMatches(finished, teamName, opponentName);

      const marketConfigs = [
        { marketKey: 'goals', marketLabel: 'Gole', threshold: 2.5, scopes: ['team', 'match'] },
        { marketKey: 'btts', marketLabel: 'BTTS', threshold: 1.5, scopes: ['match'] }
      ];

      for (const config of marketConfigs) {
        for (const scope of config.scopes) {
          for (const period of ['full', 'half']) {
            const stats = computeStats(teamMatches, teamName, config.marketKey, scope, period);
            if (!stats) continue;
            const opponentStats = computeStats(opponentMatches, opponentName, config.marketKey, scope, period);
            const h2hStats = computeStats(h2hMatches, teamName, config.marketKey, scope, period);
            const id = `fd-${match.id}-${venueSide}-${config.marketKey}-${scope}-${period}`;
            const history = teamMatches
              .map((item) => {
                const value = getMetricValue(item, teamName, config.marketKey, scope, period);
                if (value === null) return null;
                return {
                  id: `${id}-history-${item.id}`,
                  date: item.utcDate,
                  opponent: item.homeTeam.name === teamName ? item.awayTeam.name : item.homeTeam.name,
                  result: getResult(item, teamName),
                  value,
                  hit: isHit(value, config.marketKey)
                };
              })
              .filter(Boolean)
              .slice(-20);
            const momentum = getMomentum(stats.values);

            trends.push({
              id,
              fixtureId: `fd-${match.id}`,
              league: normalizeLeague(match.competition?.name || 'Football-data.org'),
              homeTeam: match.homeTeam.name,
              awayTeam: match.awayTeam.name,
              kickoff: match.utcDate,
              venue: match.venue || match.competition?.name || 'Football-data.org',
              matchday: match.matchday || null,
              status: match.status,
              source: 'football-data.org',
              teamName,
              teamShort: getTeamName(team),
              teamColor: '#BB8153',
              opponentName,
              opponentShort: getTeamName(opponent),
              venueSide,
              marketKey: config.marketKey,
              marketLabel: config.marketLabel,
              threshold: config.threshold,
              scope,
              period,
              hits: stats.hits,
              total: stats.total,
              hitRate: stats.hitRate,
              average: stats.average,
              leagueAverage: buildAverageCompare(leagueMatches, match.homeTeam.name, config.marketKey, scope, period),
              allowedAverage: buildAverageCompare(opponentMatches, opponentName, config.marketKey, scope, period),
              h2hHits: h2hStats?.hits || 0,
              h2hTotal: h2hStats?.total || 0,
              opponentHitRate: opponentStats?.hitRate || 0,
              nextOpponentHitRate: opponentStats?.hitRate || 0,
              momentum,
              momentumSupports: momentum === 'up',
              bestOdds: 0,
              fairOdds: 0,
              valuePercent: 0,
              bookmaker: 'football-data.org',
              feedProvider: 'football-data.org',
              history
            });
          }
        }
      }
    }
  }

  return trends;
}
