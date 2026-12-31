import test from 'node:test';
import assert from 'node:assert/strict';
import { mapOpenMatchdayMatches } from '../lib/open-matchday.js';

const finishedArsenal = {
  id: 'result-1',
  status: 'FINISHED',
  utcDate: '2026-12-20T15:00:00Z',
  matchday: 18,
  competition: { name: 'Premier League' },
  homeTeam: { name: 'Arsenal', tla: 'ARS' },
  awayTeam: { name: 'Chelsea', tla: 'CHE' },
  score: { fullTime: { home: 2, away: 1 }, halfTime: { home: 1, away: 0 } },
  stats: {
    home: { shots: 20, shotsOnTarget: 6, fouls: 10, corners: 8, corners1h: 5, corners2h: 3, yellowCards: 1, redCards: 0, offsides: 2, gkSaves: 3 },
    away: { shots: 4, shotsOnTarget: 1, fouls: 13, corners: 2, corners1h: 1, corners2h: 1, yellowCards: 3, redCards: 0, offsides: 1, gkSaves: 2 }
  },
  source: 'open-matchday'
};

const finishedChelsea = {
  id: 'result-2',
  status: 'FINISHED',
  utcDate: '2026-12-27T15:00:00Z',
  matchday: 18,
  competition: { name: 'Premier League' },
  homeTeam: { name: 'Chelsea', tla: 'CHE' },
  awayTeam: { name: 'Arsenal', tla: 'ARS' },
  score: { fullTime: { home: 0, away: 0 }, halfTime: { home: 0, away: 0 } },
  stats: {
    home: { shots: 8, shotsOnTarget: 2, fouls: 12, corners: 1, corners1h: 0, corners2h: 1, yellowCards: 2, redCards: 0, offsides: 1, gkSaves: 4 },
    away: { shots: 6, shotsOnTarget: 2, fouls: 9, corners: 1, corners1h: 1, corners2h: 0, yellowCards: 1, redCards: 0, offsides: 0, gkSaves: 1 }
  },
  source: 'open-matchday'
};

const upcoming = {
  id: 'fixture-test',
  status: 'SCHEDULED',
  utcDate: '2027-01-01T15:00:00Z',
  matchday: 19,
  competition: { name: 'Premier League' },
  homeTeam: { name: 'Arsenal', tla: 'ARS' },
  awayTeam: { name: 'Chelsea', tla: 'CHE' },
  score: { fullTime: { home: null, away: null }, halfTime: { home: null, away: null } },
  stats: { home: {}, away: {} },
  odds: { over25: 1.95, bttsYes: 1.7, home: 2.1, draw: 3.4, away: 3.6 },
  source: 'open-matchday'
};

const payload = { matches: [finishedArsenal, finishedChelsea, upcoming] };

test('maps open-matchday matches to real trends for supported markets', () => {
  const trends = mapOpenMatchdayMatches(payload, '2026-12-31');
  assert.ok(trends.length > 0);
  assert.ok(trends.every((trend) => trend.source === 'open-matchday' && trend.demo === false));
  assert.ok(trends.every((trend) => trend.matchday === 19));
  const markets = new Set(trends.map((trend) => trend.marketKey));
  for (const market of ['goals', 'btts', 'corners', 'shots', 'shotsOnTarget', 'fouls', 'cards', 'offsides', 'gkSaves']) {
    assert.ok(markets.has(market), `Missing market ${market}`);
  }
});

test('computes goals and BTTS with odds from open-matchday', () => {
  const trends = mapOpenMatchdayMatches(payload, '2026-12-31');
  const goals = trends.find((trend) => trend.id === 'om-fixture-test-H-goals-match-full');
  const btts = trends.find((trend) => trend.id === 'om-fixture-test-H-btts-match-full');
  assert.equal(goals.hits, 1);
  assert.equal(goals.total, 2);
  assert.equal(goals.hitRate, 50);
  assert.equal(goals.average, 1.5);
  assert.equal(goals.bestOdds, 1.95);
  assert.equal(goals.history.length, 2);
  assert.equal(btts.hits, 1);
  assert.equal(btts.total, 2);
  assert.equal(btts.average, 0.5);
  assert.equal(btts.bestOdds, 1.7);
});

test('normalizes Primera Division to La Liga', () => {
  const spanishPayload = {
    matches: [
      { ...finishedArsenal, competition: { name: 'Primera Division' } },
      { ...upcoming, competition: { name: 'Primera Division' } }
    ]
  };
  const trends = mapOpenMatchdayMatches(spanishPayload, '2026-12-31');
  assert.ok(trends.length > 0);
  assert.ok(trends.every((trend) => trend.league === 'La Liga'));
});

test('uses more than 10 historical matches for stats and history', () => {
  const finishedMatches = Array.from({ length: 12 }, (_, index) => ({
    ...finishedArsenal,
    id: `result-${100 + index}`,
    utcDate: new Date(Date.UTC(2026, 0, index + 1, 15)).toISOString()
  }));
  const trends = mapOpenMatchdayMatches({ matches: [...finishedMatches, upcoming] }, '2026-12-31');
  const trend = trends.find((item) => item.id === 'om-fixture-test-H-goals-match-full');
  assert.ok(trend.total >= 12);
  assert.equal(trend.history.length, 12);
});

test('returns no trends without finished match history', () => {
  const trends = mapOpenMatchdayMatches({ matches: [upcoming] }, '2026-12-31');
  assert.equal(trends.length, 0);
});

test('uses different thresholds for team total and match total', () => {
  const trends = mapOpenMatchdayMatches(payload, '2026-12-31');
  const teamShots = trends.find((trend) => trend.id === 'om-fixture-test-H-shots-team-full');
  const matchShots = trends.find((trend) => trend.id === 'om-fixture-test-H-shots-match-full');

  assert.equal(teamShots.threshold, 11.5);
  assert.equal(matchShots.threshold, 24.5);
  assert.equal(teamShots.average, 13);
  assert.equal(matchShots.average, 19);
  assert.equal(teamShots.hits, 1);
  assert.equal(matchShots.hits, 0);
});
