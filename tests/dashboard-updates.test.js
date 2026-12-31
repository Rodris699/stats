import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_FILTERS, filterTrends } from '../lib/trends.js';
import {
  computeLineStats,
  getMatchByMatchLeagues,
  getMatchModeValues,
  getMatchdayGroups
} from '../lib/match-by-match.js';

const makeTrend = (patch) => ({
  id: 'trend-1',
  fixtureId: 'fixture-1',
  teamName: 'Atletico',
  opponentName: 'Bodo',
  league: 'La Liga',
  homeTeam: 'Atletico',
  awayTeam: 'Bodo',
  kickoff: '2027-01-02T18:00:00Z',
  marketKey: 'goals',
  scope: 'match',
  period: 'full',
  venueSide: 'H',
  hitRate: 80,
  hits: 8,
  total: 10,
  bestOdds: 1.9,
  opponentHitRate: 50,
  h2hHits: 2,
  bookmaker: 'open-matchday',
  feedProvider: 'open-matchday',
  average: 3,
  valuePercent: 0,
  ...patch
});

const finishedMatch = (patch) => ({
  id: 'result-1',
  status: 'FINISHED',
  utcDate: '2026-12-20T15:00:00Z',
  matchday: 18,
  competition: { name: 'Premier League' },
  homeTeam: { name: 'Arsenal', tla: 'ARS' },
  awayTeam: { name: 'Chelsea', tla: 'CHE' },
  score: { fullTime: { home: 2, away: 1 }, halfTime: { home: 1, away: 0 } },
  stats: {
    home: { corners: 8, shots: 20, shotsOnTarget: 6, fouls: 10, yellowCards: 1, redCards: 0, offsides: 2, gkSaves: 3 },
    away: { corners: 2, shots: 4, shotsOnTarget: 1, fouls: 13, yellowCards: 3, redCards: 0, offsides: 1, gkSaves: 2 }
  },
  source: 'open-matchday',
  ...patch
});

test('search deduplicates trends by fixture', () => {
  const trends = [
    makeTrend({}),
    makeTrend({ id: 'trend-2', marketKey: 'btts' }),
    makeTrend({ id: 'trend-3', fixtureId: 'fixture-2', teamName: 'Arsenal', opponentName: 'Chelsea', league: 'Premier League', homeTeam: 'Arsenal', awayTeam: 'Chelsea' })
  ];
  const result = filterTrends(trends, { ...DEFAULT_FILTERS, search: 'atletico' });
  assert.equal(result.length, 1);
  assert.equal(result[0].fixtureId, 'fixture-1');
});

test('filters trends by selected leagues', () => {
  const trends = [
    makeTrend({}),
    makeTrend({ id: 'trend-2', fixtureId: 'fixture-2', teamName: 'Arsenal', league: 'Premier League', homeTeam: 'Arsenal', awayTeam: 'Chelsea' })
  ];
  const result = filterTrends(trends, { ...DEFAULT_FILTERS, leagues: ['Premier League'] });
  assert.equal(result.length, 1);
  assert.equal(result[0].league, 'Premier League');
});

test('match by match leagues require finished real stats', () => {
  const upcoming = { ...finishedMatch(), id: 'fixture-1', status: 'SCHEDULED', score: { fullTime: { home: null, away: null } }, stats: { home: {}, away: {} } };
  assert.deepEqual(getMatchByMatchLeagues([finishedMatch(), upcoming]), ['Premier League']);
  assert.deepEqual(getMatchByMatchLeagues([upcoming]), []);
});

test('match by match normalizes league names and groups matchdays', () => {
  const spanish = finishedMatch({ competition: { name: 'Primera Division' } });
  const earlier = finishedMatch({ id: 'result-2', matchday: 17, utcDate: '2026-12-13T15:00:00Z', competition: { name: 'Primera Division' } });
  assert.deepEqual(getMatchByMatchLeagues([spanish]), ['La Liga']);
  const groups = getMatchdayGroups([spanish, earlier], 'La Liga');
  assert.deepEqual(groups.map((group) => group.matchday), [17, 18]);
});

test('match by match modes and line stats use real values', () => {
  const match = finishedMatch({});
  assert.deepEqual(getMatchModeValues(match, 'corners', 'home'), [8]);
  assert.deepEqual(getMatchModeValues(match, 'corners', 'away'), [2]);
  assert.deepEqual(getMatchModeValues(match, 'corners', 'total'), [10]);
  assert.deepEqual(getMatchModeValues(match, 'corners', 'separate'), [8, 2]);
  assert.deepEqual(getMatchModeValues(match, 'cards', 'total'), [4]);
  assert.deepEqual(computeLineStats([8, 2, 10], 9.5), { average: 6.7, hitRate: 33, hits: 1, total: 3 });
});
