import test from 'node:test';
import assert from 'node:assert/strict';
import { countLeagueNames, getCompetitionName } from '../lib/leagues.js';
import { normalizeLeague } from '../lib/open-matchday.js';

const leagues = [
  { league: 'La Liga', folder: 'data/ESP_1_la-liga' },
  { league: 'Ligue 1', folder: 'data/FRA_1_ligue-1' },
  { league: 'Ligue 1', folder: 'data/ALG_1_ligue-1' },
  { league: 'Primera División', folder: 'data/CHI_1_primera-division' },
  { league: 'Primera División', folder: 'data/CRC_1_primera-division' },
  { league: 'Liga 1', folder: 'data/IDN_1_liga-1' },
  { league: 'Liga 1', folder: 'data/PER_1_liga-1' }
];

test('duplicate league names are separated by country', () => {
  const counts = countLeagueNames(leagues);
  const names = Object.fromEntries(leagues.map((league) => [
    league.folder,
    getCompetitionName(league, counts)
  ]));

  assert.equal(names['data/ESP_1_la-liga'], 'La Liga');
  assert.equal(names['data/FRA_1_ligue-1'], 'Ligue 1');
  assert.equal(names['data/ALG_1_ligue-1'], 'Ligue 1 (Algieria)');
  assert.equal(names['data/CHI_1_primera-division'], 'Primera División (Chile)');
  assert.equal(names['data/CRC_1_primera-division'], 'Primera División (Costa Rica)');
  assert.equal(names['data/IDN_1_liga-1'], 'Liga 1');
  assert.equal(names['data/PER_1_liga-1'], 'Liga 1 (Peru)');
});

test('country-specific competition names do not collapse into La Liga', () => {
  const counts = countLeagueNames(leagues);
  const chile = getCompetitionName(leagues[3], counts);
  const costaRica = getCompetitionName(leagues[4], counts);
  assert.notEqual(normalizeLeague(chile), 'La Liga');
  assert.notEqual(normalizeLeague(costaRica), 'La Liga');
});
