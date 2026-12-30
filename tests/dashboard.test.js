const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../data.js");
const {
  filterFixtures,
  filterTeams,
  getSummary,
  getGoalDifference,
  getPoints,
  formatKickoff,
  getBestPrice,
  impliedProbability
} = require("../app.js");

test("sample data contains valid teams and fixtures", () => {
  assert.ok(data.teams.length >= 10);
  assert.ok(data.fixtures.length >= 6);
  for (const fixture of data.fixtures) {
    assert.ok(data.teams.some((team) => team.name === fixture.homeTeam));
    assert.ok(data.teams.some((team) => team.name === fixture.awayTeam));
    assert.ok(fixture.odds.result.home > 1);
    assert.ok(fixture.odds.result.draw > 1);
    assert.ok(fixture.odds.result.away > 1);
    assert.equal(fixture.bookmakerPrices.length, 3);
  }
});

test("filterFixtures filters by league and search query", () => {
  const leagueFixtures = filterFixtures(data.fixtures, "La Liga");
  assert.equal(leagueFixtures.length, 2);
  assert.ok(leagueFixtures.every((fixture) => fixture.league === "La Liga"));

  const venueFixtures = filterFixtures(data.fixtures, "All", "anfield");
  assert.equal(venueFixtures.length, 1);
  assert.equal(venueFixtures[0].id, "liverpool-manchester-city");
});

test("filterTeams filters by league and team name", () => {
  const serieATeams = filterTeams(data.teams, "Serie A");
  assert.equal(serieATeams.length, 4);

  const arsenal = filterTeams(data.teams, "All", "arsenal");
  assert.equal(arsenal.length, 1);
  assert.equal(arsenal[0].name, "Arsenal");
});

test("getSummary counts unique fixtures, teams, leagues and markets", () => {
  const fixtures = filterFixtures(data.fixtures, "Serie A");
  const summary = getSummary(fixtures);
  assert.deepEqual(summary, {
    fixtures: 2,
    teams: 4,
    leagues: 1,
    markets: 6
  });
});

test("team points and goal difference are calculated correctly", () => {
  const arsenal = data.teams.find((team) => team.name === "Arsenal");
  assert.equal(getPoints(arsenal), 53);
  assert.equal(getGoalDifference(arsenal), 26);
});

test("formatKickoff renders a UTC timestamp", () => {
  assert.equal(formatKickoff("2026-02-14T15:00:00Z"), "14 Feb 2026, 15:00 UTC");
});

test("getBestPrice returns the highest bookmaker price", () => {
  const fixture = data.fixtures[0];
  assert.equal(getBestPrice(fixture.bookmakerPrices, "home"), 2.1);
  assert.equal(getBestPrice(fixture.bookmakerPrices, "draw"), 3.5);
  assert.equal(getBestPrice(fixture.bookmakerPrices, "away"), 3.8);
});

test("impliedProbability converts decimal odds to a percentage", () => {
  assert.equal(impliedProbability(2), 50);
  assert.equal(impliedProbability(4), 25);
});
