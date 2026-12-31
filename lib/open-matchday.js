import { REFERENCE_DATE } from './constants.js';

const round1 = (value) => Math.round(value * 10) / 10;

const LEAGUE_NAMES = {
  'Primera Division': 'La Liga',
  'Primera División': 'La Liga'
};

export const TEAM_MARKET_THRESHOLDS = {
  goals: 1.5,
  btts: 1.5,
  corners: 5.5,
  shots: 11.5,
  shotsOnTarget: 4.5,
  fouls: 10.5,
  cards: 2.5,
  offsides: 2.5,
  gkSaves: 3.5
};

export const MATCH_MARKET_THRESHOLDS = {
  goals: 2.5,
  btts: 1.5,
  corners: 9.5,
  shots: 24.5,
  shotsOnTarget: 8.5,
  fouls: 22.5,
  cards: 4.5,
  offsides: 3.5,
  gkSaves: 5.5
};

export const getMarketThreshold = (marketKey, scope) =>
  (scope === 'team' ? TEAM_MARKET_THRESHOLDS : MATCH_MARKET_THRESHOLDS)[marketKey];

export const normalizeLeague = (name) => LEAGUE_NAMES[name] || name;

const dedupeMatches = (matches) => {
  const seen = new Set();
  return matches.filter((match) => {
    const key = `${match.competition?.name || ''}|${match.homeTeam.name}|${match.awayTeam.name}|${match.utcDate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const getScore = (match, period) => {
  const score = period === 'half' ? match.score?.halfTime : match.score?.fullTime;
  if (!score || typeof score.home !== 'number' || typeof score.away !== 'number') return null;
  return score;
};

const getStat = (stats, key) => {
  const value = stats?.[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

export function getMatchStatValue(match, side, marketKey, period = 'full') {
  const stats = match.stats?.[side] || {};
  if (marketKey === 'goals') {
    const score = getScore(match, period);
    if (!score) return null;
    return side === 'home' ? score.home : score.away;
  }
  if (marketKey === 'btts') {
    const score = getScore(match, period);
    if (!score) return null;
    return score.home > 0 && score.away > 0 ? 1 : 0;
  }
  if (period === 'half' && marketKey !== 'corners') return null;
  if (marketKey === 'corners' && period === 'half') return getStat(stats, 'corners1h');
  if (marketKey === 'cards') {
    const yellow = getStat(stats, 'yellowCards');
    const red = getStat(stats, 'redCards');
    return yellow === null && red === null ? null : (yellow || 0) + (red || 0);
  }
  const keyMap = {
    corners: 'corners',
    shots: 'shots',
    shotsOnTarget: 'shotsOnTarget',
    fouls: 'fouls',
    offsides: 'offsides',
    gkSaves: 'gkSaves'
  };
  return getStat(stats, keyMap[marketKey]);
}

const getStatValue = (match, teamName, marketKey, scope, period) => {
  const isHome = match.homeTeam.name === teamName;
  const side = isHome ? 'home' : 'away';
  const otherSide = isHome ? 'away' : 'home';
  const stats = match.stats?.[side] || {};
  const opponentStats = match.stats?.[otherSide] || {};

  if (marketKey === 'btts') {
    const score = getScore(match, period);
    if (!score) return null;
    const goalsFor = isHome ? score.home : score.away;
    const goalsAgainst = isHome ? score.away : score.home;
    return goalsFor > 0 && goalsAgainst > 0 ? 1 : 0;
  }

  if (marketKey === 'goals') {
    const score = getScore(match, period);
    if (!score) return null;
    const goalsFor = isHome ? score.home : score.away;
    const goalsAgainst = isHome ? score.away : score.home;
    return scope === 'match' ? goalsFor + goalsAgainst : goalsFor;
  }

  if (period === 'half' && marketKey !== 'corners') return null;

  let teamValue;
  let opponentValue;
  if (marketKey === 'corners' && period === 'half') {
    teamValue = getStat(stats, 'corners1h');
    opponentValue = getStat(opponentStats, 'corners1h');
  } else if (marketKey === 'cards') {
    const yellow = getStat(stats, 'yellowCards');
    const red = getStat(stats, 'redCards');
    const opponentYellow = getStat(opponentStats, 'yellowCards');
    const opponentRed = getStat(opponentStats, 'redCards');
    teamValue = yellow === null && red === null ? null : (yellow || 0) + (red || 0);
    opponentValue = opponentYellow === null && opponentRed === null ? null : (opponentYellow || 0) + (opponentRed || 0);
  } else {
    const keyMap = {
      corners: 'corners',
      shots: 'shots',
      shotsOnTarget: 'shotsOnTarget',
      fouls: 'fouls',
      offsides: 'offsides',
      gkSaves: 'gkSaves'
    };
    const key = keyMap[marketKey];
    teamValue = getStat(stats, key);
    opponentValue = getStat(opponentStats, key);
  }

  if (scope === 'match') {
    if (teamValue === null || opponentValue === null) return null;
    return teamValue + opponentValue;
  }
  return teamValue;
};

const isHit = (value, marketKey, scope) => {
  if (marketKey === 'btts') return value === 1;
  return value >= getMarketThreshold(marketKey, scope);
};

const computeStats = (matches, teamName, marketKey, scope, period) => {
  const values = matches
    .map((match) => getStatValue(match, teamName, marketKey, scope, period))
    .filter((value) => value !== null);
  if (values.length === 0) return null;
  const hits = values.filter((value) => isHit(value, marketKey, scope)).length;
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

const getOddsForMarket = (match, marketKey, scope) => {
  const odds = match.odds;
  if (!odds) return 0;
  if (marketKey === 'btts') return typeof odds.bttsYes === 'number' ? odds.bttsYes : 0;
  if (marketKey === 'goals' && scope === 'match') return typeof odds.over25 === 'number' ? odds.over25 : 0;
  return 0;
};

export function mapOpenMatchdayMatches(payload, referenceDate = REFERENCE_DATE) {
  const matches = payload.matches || [];
  const reference = new Date(referenceDate).getTime();
  const finished = dedupeMatches(matches.filter((match) => match.status === 'FINISHED' && getScore(match, 'full')))
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
  const upcoming = dedupeMatches(matches.filter((match) => match.status !== 'FINISHED' && new Date(match.utcDate).getTime() >= reference))
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
  const upcomingByLeague = new Map();
  for (const match of upcoming) {
    const league = match.competition?.name || 'Unknown';
    if (!upcomingByLeague.has(league)) upcomingByLeague.set(league, []);
    upcomingByLeague.get(league).push(match);
  }
  const limitedUpcoming = [];
  for (const leagueFixtures of upcomingByLeague.values()) {
    limitedUpcoming.push(...leagueFixtures.slice(0, 3));
  }
  const trends = [];

  const marketConfigs = [
    { marketKey: 'goals', marketLabel: 'Gole', scopes: ['team', 'match'], periods: ['full', 'half'] },
    { marketKey: 'btts', marketLabel: 'BTTS', scopes: ['match'], periods: ['full', 'half'] },
    { marketKey: 'corners', marketLabel: 'Rzuty rożne', scopes: ['team', 'match'], periods: ['full', 'half'] },
    { marketKey: 'shots', marketLabel: 'Strzały ogółem', scopes: ['team', 'match'], periods: ['full'] },
    { marketKey: 'shotsOnTarget', marketLabel: 'Strzały celne', scopes: ['team', 'match'], periods: ['full'] },
    { marketKey: 'fouls', marketLabel: 'Faule', scopes: ['team', 'match'], periods: ['full'] },
    { marketKey: 'cards', marketLabel: 'Kartki', scopes: ['team', 'match'], periods: ['full'] },
    { marketKey: 'offsides', marketLabel: 'Spalone', scopes: ['team', 'match'], periods: ['full'] },
    { marketKey: 'gkSaves', marketLabel: 'Interwencje bramkarskie', scopes: ['team', 'match'], periods: ['full'] }
  ];

  for (const match of limitedUpcoming) {
    for (const venueSide of ['H', 'A']) {
      const team = venueSide === 'H' ? match.homeTeam : match.awayTeam;
      const opponent = venueSide === 'H' ? match.awayTeam : match.homeTeam;
      const teamName = team.name;
      const opponentName = opponent.name;
      const teamMatches = getTeamMatches(finished, teamName);
      const opponentMatches = getTeamMatches(finished, opponentName);
      const leagueMatches = getLeagueMatches(finished, match.competition?.name);
      const h2hMatches = getH2HMatches(finished, teamName, opponentName);

      for (const config of marketConfigs) {
        for (const scope of config.scopes) {
          for (const period of config.periods) {
            const stats = computeStats(teamMatches, teamName, config.marketKey, scope, period);
            if (!stats) continue;
            const opponentStats = computeStats(opponentMatches, opponentName, config.marketKey, scope, period);
            const h2hStats = computeStats(h2hMatches, teamName, config.marketKey, scope, period);
            const id = `om-${match.id}-${venueSide}-${config.marketKey}-${scope}-${period}`;
            const history = teamMatches
              .map((item) => {
                const value = getStatValue(item, teamName, config.marketKey, scope, period);
                if (value === null) return null;
                return {
                  id: `${id}-history-${item.id}`,
                  date: item.utcDate,
                  opponent: item.homeTeam.name === teamName ? item.awayTeam.name : item.homeTeam.name,
                  result: getResult(item, teamName),
                  value,
                  hit: isHit(value, config.marketKey, scope)
                };
              })
              .filter(Boolean)
              .slice(-20);
            const momentum = getMomentum(stats.values);

            trends.push({
              id,
              fixtureId: match.id,
              league: normalizeLeague(match.competition?.name || 'open-matchday'),
              homeTeam: match.homeTeam.name,
              awayTeam: match.awayTeam.name,
              kickoff: match.utcDate,
              venue: match.venue || match.competition?.name || 'open-matchday',
              matchday: match.matchday || null,
              status: match.status,
              source: 'open-matchday',
              demo: false,
              teamName,
              teamShort: getTeamName(team),
              teamColor: '#BB8153',
              opponentName,
              opponentShort: getTeamName(opponent),
              venueSide,
              marketKey: config.marketKey,
              marketLabel: config.marketLabel,
              threshold: getMarketThreshold(config.marketKey, scope),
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
              bestOdds: getOddsForMarket(match, config.marketKey, scope),
              fairOdds: 0,
              valuePercent: 0,
              bookmaker: 'open-matchday',
              feedProvider: 'open-matchday',
              history
            });
          }
        }
      }
    }
  }

  return trends;
}
