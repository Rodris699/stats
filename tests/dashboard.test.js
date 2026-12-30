const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../data.js");
const {
  filterFixtures,
  filterTeams,
  filterGameStats,
  getSummary,
  getGoalDifference,
  getPoints,
  formatKickoff,
  getBestPrice,
  impliedProbability,
  advanceLiveMatch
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

test("Ekstraklasa includes teams, fixtures and game-by-game stats", () => {
  assert.ok(data.leagues.includes("Ekstraklasa"));
  assert.equal(filterTeams(data.teams, "Ekstraklasa").length, 6);
  assert.equal(filterFixtures(data.fixtures, "Ekstraklasa").length, 2);
  assert.equal(data.gameStats.length, 6);

  for (const game of data.gameStats) {
    assert.ok(data.teams.some((team) => team.name === game.homeTeam));
    assert.ok(data.teams.some((team) => team.name === game.awayTeam));
    assert.equal(game.homeStats.possession + game.awayStats.possession, 100);
    assert.ok(game.homeStats.shotsOnTarget <= game.homeStats.shots);
    assert.ok(game.awayStats.shotsOnTarget <= game.awayStats.shots);
  }
});

test("filterGameStats filters by league and team", () => {
  assert.equal(filterGameStats(data.gameStats, "Ekstraklasa").length, 6);
  assert.equal(filterGameStats(data.gameStats, "All", "legia").length, 2);
  assert.equal(filterGameStats(data.gameStats, "All", "krompol").length, 1);
});

test("live match includes player and team performance metrics", () => {
  const match = data.liveMatch;
  const teamKeys = ["possession", "shots", "shotsOnTarget", "fouls", "offsides", "yellowCards", "redCards", "gkSaves"];
  const playerKeys = ["goals", "assists", "shots", "shotsOnTarget", "fouls", "offsides", "yellowCards", "redCards", "gkSaves"];
  assert.equal(match.league, "Ekstraklasa");
  assert.ok(match.players.length >= 6);

  for (const key of teamKeys) {
    assert.ok(Number.isFinite(match.homeTeamStats[key]));
    assert.ok(Number.isFinite(match.awayTeamStats[key]));
  }
  for (const player of match.players) {
    for (const key of playerKeys) {
      assert.ok(Number.isFinite(player[key]));
    }
  }
});

test("advanceLiveMatch updates shots without mutating the original", () => {
  const original = data.liveMatch;
  const first = advanceLiveMatch(original);
  const second = advanceLiveMatch(first);
  const originalForward = original.players.find((player) => player.team === original.homeTeam && player.position === "FW");
  const updatedForward = second.players.find((player) => player.team === second.homeTeam && player.position === "FW");

  assert.equal(original.tick, 0);
  assert.equal(original.minute, 67);
  assert.equal(second.tick, 2);
  assert.equal(second.minute, 69);
  assert.equal(second.homeTeamStats.shots, original.homeTeamStats.shots + 1);
  assert.equal(updatedForward.shots, originalForward.shots + 1);
  assert.ok(second.homeTeamStats.shotsOnTarget <= second.homeTeamStats.shots);
});

test("simulation updates results, cards and GK saves", () => {
  const goal = advanceLiveMatch({ ...data.liveMatch, tick: 18, minute: 80 });
  const yellow = advanceLiveMatch({ ...data.liveMatch, tick: 10, minute: 70 });
  const red = advanceLiveMatch({ ...data.liveMatch, tick: 22, minute: 80 });
  const saves = advanceLiveMatch({ ...data.liveMatch, tick: 16, minute: 80 });

  assert.equal(goal.homeScore, data.liveMatch.homeScore + 1);
  assert.equal(yellow.awayTeamStats.yellowCards, data.liveMatch.awayTeamStats.yellowCards + 1);
  assert.equal(red.homeTeamStats.redCards, data.liveMatch.homeTeamStats.redCards + 1);
  assert.equal(saves.awayTeamStats.gkSaves, data.liveMatch.awayTeamStats.gkSaves + 1);
});
