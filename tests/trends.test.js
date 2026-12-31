import test from 'node:test';
import assert from 'node:assert/strict';
import { mockTrends, REFERENCE_DATE } from '../lib/mock-data.js';
import { DEFAULT_FILTERS, filterTrends, sortTrends, getMatchDetail, formatMarketLabel } from '../lib/trends.js';
import { canAccess } from '../lib/access.js';

test('mock API generates more than 2000 labeled demo trends dated from 31.12.2026', () => {
  assert.ok(mockTrends.length > 2000);
  assert.equal(REFERENCE_DATE, '2026-12-31T12:00:00Z');
  assert.ok(mockTrends.every((trend) => new Date(trend.kickoff) > new Date(REFERENCE_DATE)));
  assert.ok(mockTrends.every((trend) => trend.source === 'mock' && trend.demo === true));
});

test('default filters use the maximum data range', () => {
  const result = filterTrends(mockTrends, DEFAULT_FILTERS);
  assert.ok(result.length > 0);
  assert.ok(result.every((trend) => new Date(trend.kickoff) >= new Date(REFERENCE_DATE)));
});

test('explicit 48h window limits fixtures', () => {
  const result = filterTrends(mockTrends, { ...DEFAULT_FILTERS, timeWindow: 48 });
  const windowEnd = new Date(REFERENCE_DATE).getTime() + 48 * 60 * 60 * 1000;
  assert.ok(result.length > 0);
  assert.ok(result.every((trend) => new Date(trend.kickoff).getTime() <= windowEnd));
});

test('market, scope and period filters are combined', () => {
  const filters = { ...DEFAULT_FILTERS, markets: ['goals'], scope: 'team', period: 'full' };
  const result = filterTrends(mockTrends, filters);
  assert.ok(result.length > 0);
  assert.ok(result.every((trend) => trend.marketKey === 'goals' && trend.scope === 'team' && trend.period === 'full'));
});

test('BTTS-only filter returns only BTTS trends', () => {
  const result = filterTrends(mockTrends, { ...DEFAULT_FILTERS, markets: ['btts'] });
  assert.ok(result.length > 0);
  assert.ok(result.every((trend) => trend.marketKey === 'btts'));
});

test('signal quality filters enforce hit rate, hits, odds and H2H minimums', () => {
  const filters = {
    ...DEFAULT_FILTERS,
    minHitRate: 70,
    minHits: 4,
    minOdds: 1.8,
    minOpponentHitRate: 60,
    minH2hHits: 4
  };
  const result = filterTrends(mockTrends, filters);
  assert.ok(result.length > 0);
  assert.ok(result.every((trend) =>
    trend.hitRate >= 70 &&
    trend.hits >= 4 &&
    trend.bestOdds >= 1.8 &&
    trend.opponentHitRate >= 60 &&
    trend.h2hHits >= 4
  ));
});

test('sorting supports hit rate and model value', () => {
  const byHitRate = sortTrends(mockTrends, 'hitRate');
  const byValue = sortTrends(mockTrends, 'value');
  for (let index = 1; index < byHitRate.length; index += 1) {
    assert.ok(byHitRate[index - 1].hitRate >= byHitRate[index].hitRate);
  }
  for (let index = 1; index < byValue.length; index += 1) {
    assert.ok(byValue[index - 1].valuePercent >= byValue[index].valuePercent);
  }
});

test('match detail includes history current to 31.12.2026, squad and referee stats', () => {
  const detail = getMatchDetail(mockTrends[0]);
  assert.equal(detail.history.length, 8);
  assert.equal(detail.squad.length, 5);
  assert.ok(detail.referee.name);
  assert.ok(detail.history.every((match) => typeof match.hit === 'boolean'));
  assert.ok(detail.history.every((match) => new Date(match.date) <= new Date(REFERENCE_DATE)));
  assert.equal(new Date(detail.history[0].date).getTime(), new Date(REFERENCE_DATE).getTime());
});

test('access plans expose features by tier', () => {
  assert.equal(canAccess('free', 'fullFilters'), false);
  assert.equal(canAccess('extended', 'savedPresets'), true);
  assert.equal(canAccess('extended', 'fairOdds'), false);
  assert.equal(canAccess('pro', 'fairOdds'), true);
});

test('market labels include threshold except BTTS', () => {
  const goals = mockTrends.find((trend) => trend.marketKey === 'goals');
  const btts = mockTrends.find((trend) => trend.marketKey === 'btts');
  assert.equal(formatMarketLabel(goals), 'Gole Over 2.5');
  assert.equal(formatMarketLabel(btts), 'BTTS');
});
