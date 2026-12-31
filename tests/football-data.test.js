import test from 'node:test';
import assert from 'node:assert/strict';
import { mapFootballDataMatches } from '../lib/football-data.js';

const payload = {
  matches: [
    {
      id: 1,
      status: 'FINISHED',
      utcDate: '2026-12-20T15:00:00Z',
      matchday: 18,
      competition: { name: 'Premier League' },
      homeTeam: { name: 'Arsenal', tla: 'ARS' },
      awayTeam: { name: 'Chelsea', tla: 'CHE' },
      score: { fullTime: { home: 2, away: 1 }, halfTime: { home: 1, away: 0 } }
    },
    {
      id: 2,
      status: 'FINISHED',
      utcDate: '2026-12-27T15:00:00Z',
      matchday: 18,
      competition: { name: 'Premier League' },
      homeTeam: { name: 'Chelsea', tla: 'CHE' },
      awayTeam: { name: 'Arsenal', tla: 'ARS' },
      score: { fullTime: { home: 0, away: 0 }, halfTime: { home: 0, away: 0 } }
    },
    {
      id: 3,
      status: 'SCHEDULED',
      utcDate: '2027-01-01T15:00:00Z',
      matchday: 19,
      competition: { name: 'Premier League' },
      homeTeam: { name: 'Arsenal', tla: 'ARS' },
      awayTeam: { name: 'Chelsea', tla: 'CHE' },
      score: { fullTime: { home: null, away: null }, halfTime: { home: null, away: null } }
    }
  ]
};

test('maps real matches to goals and BTTS trends with matchday', () => {
  const trends = mapFootballDataMatches(payload, '2026-12-31');
  assert.equal(trends.length, 12);
  assert.ok(trends.every((trend) => trend.source === 'football-data.org'));
  assert.ok(trends.every((trend) => trend.matchday === 19));
  assert.ok(trends.every((trend) => ['goals', 'btts'].includes(trend.marketKey)));
});

test('computes goals match-total stats from real results', () => {
  const trends = mapFootballDataMatches(payload, '2026-12-31');
  const trend = trends.find((item) => item.id === 'fd-3-H-goals-match-full');
  assert.equal(trend.hits, 1);
  assert.equal(trend.total, 2);
  assert.equal(trend.hitRate, 50);
  assert.equal(trend.average, 1.5);
  assert.equal(trend.history.length, 2);
  assert.equal(trend.bestOdds, 0);
});

test('computes BTTS stats from real results', () => {
  const trends = mapFootballDataMatches(payload, '2026-12-31');
  const trend = trends.find((item) => item.id === 'fd-3-H-btts-match-full');
  assert.equal(trend.hits, 1);
  assert.equal(trend.total, 2);
  assert.equal(trend.hitRate, 50);
  assert.equal(trend.average, 0.5);
});

test('returns no trends without finished match history', () => {
  const trends = mapFootballDataMatches({ matches: [payload.matches[2]] }, '2026-12-31');
  assert.equal(trends.length, 0);
});

test('normalizes Primera Division to La Liga', () => {
  const spanishPayload = {
    matches: [
      { ...payload.matches[0], competition: { name: 'Primera Division' } },
      { ...payload.matches[2], competition: { name: 'Primera Division' } }
    ]
  };
  const trends = mapFootballDataMatches(spanishPayload, '2026-12-31');
  assert.ok(trends.length > 0);
  assert.ok(trends.every((trend) => trend.league === 'La Liga'));
});

test('uses more than 10 historical matches for stats and history', () => {
  const finishedMatches = Array.from({ length: 12 }, (_, index) => ({
    ...payload.matches[0],
    id: 100 + index,
    utcDate: new Date(Date.UTC(2026, 0, index + 1, 15)).toISOString()
  }));
  const trends = mapFootballDataMatches({ matches: [...finishedMatches, payload.matches[2]] }, '2026-12-31');
  const trend = trends.find((item) => item.id === 'fd-3-H-goals-match-full');
  assert.ok(trend.total >= 12);
  assert.equal(trend.history.length, 12);
});
