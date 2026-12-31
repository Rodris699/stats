import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMatchTotalValue,
  getMatrixRowStats,
  getPairingGroups,
  getTeamMatrix
} from '../lib/match-by-match.js';

const finishedMatch = (patch = {}) => ({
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

test('matrix keeps separate team lines and combined match lines', () => {
  const match = finishedMatch();
  const teamMatrix = getTeamMatrix([match], 'Premier League', 'corners', 'team', 'all');
  assert.deepEqual(teamMatrix.gameweeks, [18]);
  assert.equal(teamMatrix.rows.find((row) => row.team === 'Arsenal').cells[18].value, 8);
  assert.equal(teamMatrix.rows.find((row) => row.team === 'Chelsea').cells[18].value, 2);

  const matchMatrix = getTeamMatrix([match], 'Premier League', 'corners', 'match', 'all');
  assert.equal(matchMatrix.rows.find((row) => row.team === 'Arsenal').cells[18].value, 10);
  assert.equal(matchMatrix.rows.find((row) => row.team === 'Chelsea').cells[18].value, 10);
  assert.equal(getMatchTotalValue(match, 'corners'), 10);
});

test('matrix venue filters keep only home or away team entries', () => {
  const match = finishedMatch();
  const homeMatrix = getTeamMatrix([match], 'Premier League', 'corners', 'team', 'home');
  assert.equal(homeMatrix.rows.find((row) => row.team === 'Arsenal').cells[18].value, 8);
  assert.equal(homeMatrix.rows.find((row) => row.team === 'Chelsea').cells[18], null);

  const awayMatrix = getTeamMatrix([match], 'Premier League', 'corners', 'team', 'away');
  assert.equal(awayMatrix.rows.find((row) => row.team === 'Arsenal').cells[18], null);
  assert.equal(awayMatrix.rows.find((row) => row.team === 'Chelsea').cells[18].value, 2);
});

test('matrix skips combined values when one side is missing', () => {
  const match = finishedMatch({
    stats: { home: { corners: 8 }, away: {} }
  });
  assert.equal(getMatchTotalValue(match, 'corners'), null);
  const matrix = getTeamMatrix([match], 'Premier League', 'corners', 'match', 'all');
  assert.equal(matrix.rows.find((row) => row.team === 'Arsenal').cells[18].value, null);
});

test('matrix row stats and pairing groups use the selected line', () => {
  const first = finishedMatch();
  const second = finishedMatch({
    id: 'result-2',
    utcDate: '2027-01-03T15:00:00Z',
    matchday: 19,
    homeTeam: { name: 'Chelsea', tla: 'CHE' },
    awayTeam: { name: 'Arsenal', tla: 'ARS' }
  });
  const matrix = getTeamMatrix([first, second], 'Premier League', 'corners', 'team', 'all');
  const arsenal = matrix.rows.find((row) => row.team === 'Arsenal');
  assert.deepEqual(getMatrixRowStats(arsenal, 7.5), { average: 5, hitRate: 50, hits: 1, total: 2 });
  assert.equal(getPairingGroups([first, second], 'Premier League').length, 1);
});
