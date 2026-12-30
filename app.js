const data = typeof module !== "undefined" && module.exports ? require("./data.js") : footballData;

const getGoalDifference = (team) => team.goalsFor - team.goalsAgainst;

const getPoints = (team) => team.wins * 3 + team.draws;

const filterFixtures = (fixtures, league = "All", query = "") => {
  const normalizedQuery = query.trim().toLowerCase();
  return fixtures.filter((fixture) => {
    const matchesLeague = league === "All" || fixture.league === league;
    const searchable = `${fixture.homeTeam} ${fixture.awayTeam} ${fixture.venue} ${fixture.league}`.toLowerCase();
    return matchesLeague && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
};

const filterTeams = (teams, league = "All", query = "") => {
  const normalizedQuery = query.trim().toLowerCase();
  return teams.filter((team) => {
    const matchesLeague = league === "All" || team.league === league;
    return matchesLeague && (!normalizedQuery || team.name.toLowerCase().includes(normalizedQuery));
  });
};

const filterGameStats = (games, league = "All", query = "") => {
  const normalizedQuery = query.trim().toLowerCase();
  return games.filter((game) => {
    const matchesLeague = league === "All" || game.league === league;
    const searchable = `${game.homeTeam} ${game.awayTeam} ${game.venue} ${game.league}`.toLowerCase();
    return matchesLeague && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
};

const getSummary = (fixtures) => ({
  fixtures: fixtures.length,
  teams: new Set(fixtures.flatMap((fixture) => [fixture.homeTeam, fixture.awayTeam])).size,
  leagues: new Set(fixtures.map((fixture) => fixture.league)).size,
  markets: fixtures.length * 3
});

const formatKickoff = (isoDate) => {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(isoDate));
  return `${formatted} UTC`;
};

const formatSnapshot = (isoDate) => new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC"
}).format(new Date(isoDate));

const getBestPrice = (prices, key) => Math.max(...prices.map((price) => price[key]));

const impliedProbability = (odds) => Math.round((100 / odds) * 10) / 10;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[character]));

const cloneLiveMatch = (match) => ({
  ...match,
  homeTeamStats: { ...match.homeTeamStats },
  awayTeamStats: { ...match.awayTeamStats },
  players: match.players.map((player) => ({ ...player }))
});

const advanceLiveMatch = (match) => {
  const next = cloneLiveMatch(match);
  if (next.minute >= 90) {
    return next;
  }
  const tick = next.tick + 1;
  next.tick = tick;
  next.minute = Math.min(90, next.minute + 1);
  const homeFW = next.players.find((player) => player.team === match.homeTeam && player.position === "FW");
  const homeMF = next.players.find((player) => player.team === match.homeTeam && player.position === "MF");
  const homeGK = next.players.find((player) => player.team === match.homeTeam && player.position === "GK");
  const awayFW = next.players.find((player) => player.team === match.awayTeam && player.position === "FW");
  const awayMF = next.players.find((player) => player.team === match.awayTeam && player.position === "MF");
  const awayGK = next.players.find((player) => player.team === match.awayTeam && player.position === "GK");
  const bumpPlayer = (player, key, amount = 1) => {
    if (player) {
      player[key] += amount;
    }
  };
  const bumpTeam = (side, key, amount = 1) => {
    next[`${side}TeamStats`][key] += amount;
  };

  if (tick % 2 === 0) {
    bumpPlayer(homeFW, "shots");
    bumpTeam("home", "shots");
  }
  if (tick % 4 === 0) {
    bumpPlayer(homeFW, "shotsOnTarget");
    bumpTeam("home", "shotsOnTarget");
  }
  if (tick % 3 === 0) {
    bumpPlayer(awayFW, "shots");
    bumpTeam("away", "shots");
  }
  if (tick % 6 === 0) {
    bumpPlayer(awayFW, "shotsOnTarget");
    bumpTeam("away", "shotsOnTarget");
  }
  if (tick % 3 === 0) {
    bumpPlayer(homeMF, "fouls");
    bumpTeam("home", "fouls");
  }
  if (tick % 5 === 0) {
    bumpPlayer(awayMF, "fouls");
    bumpTeam("away", "fouls");
  }
  if (tick % 7 === 0) {
    bumpPlayer(homeFW, "offsides");
    bumpTeam("home", "offsides");
  }
  if (tick % 11 === 0) {
    bumpPlayer(awayMF, "yellowCards");
    bumpTeam("away", "yellowCards");
  }
  if (tick % 23 === 0) {
    bumpPlayer(homeMF, "redCards");
    bumpTeam("home", "redCards");
  }
  if (tick % 17 === 0) {
    bumpPlayer(awayGK, "gkSaves");
    bumpTeam("away", "gkSaves");
  }
  if (tick % 29 === 0) {
    bumpPlayer(homeGK, "gkSaves");
    bumpTeam("home", "gkSaves");
  }
  if (tick % 19 === 0) {
    next.homeScore += 1;
    bumpPlayer(homeFW, "goals");
    bumpPlayer(homeFW, "shots");
    bumpPlayer(homeFW, "shotsOnTarget");
    bumpTeam("home", "shots");
    bumpTeam("home", "shotsOnTarget");
  }
  if (tick % 31 === 0) {
    next.awayScore += 1;
    bumpPlayer(awayFW, "goals");
    bumpPlayer(awayFW, "shots");
    bumpPlayer(awayFW, "shotsOnTarget");
    bumpTeam("away", "shots");
    bumpTeam("away", "shotsOnTarget");
  }
  return next;
};

const renderSummary = (container, fixtures) => {
  const summary = getSummary(fixtures);
  const cards = [
    { label: "Fixtures", value: summary.fixtures },
    { label: "Teams in view", value: summary.teams },
    { label: "Leagues", value: summary.leagues },
    { label: "Sample markets", value: summary.markets }
  ];
  container.innerHTML = cards.map((card) => `
    <article class="summary-card">
      <span>${card.label}</span>
      <strong>${card.value}</strong>
    </article>
  `).join("");
};

const renderScoreboard = (container, match) => {
  container.innerHTML = `
    <div class="scoreboard-top">
      <span class="tag">${escapeHtml(match.league)}</span>
      <span class="match-minute">${match.minute}'</span>
    </div>
    <div class="scoreboard-main">
      <div class="score-team">
        <span class="team-code">${escapeHtml(match.homeTeam.slice(0, 3).toUpperCase())}</span>
        <strong>${escapeHtml(match.homeTeam)}</strong>
      </div>
      <div class="score-result">
        <div><span>${match.homeScore}</span><span class="score-divider">:</span><span>${match.awayScore}</span></div>
        <small>Current result · ${escapeHtml(match.status)}</small>
      </div>
      <div class="score-team away">
        <span class="team-code">${escapeHtml(match.awayTeam.slice(0, 3).toUpperCase())}</span>
        <strong>${escapeHtml(match.awayTeam)}</strong>
      </div>
    </div>
    <p class="scoreboard-venue">${escapeHtml(match.venue)}</p>
  `;
};

const renderMetric = (label, value) => `
  <div class="metric">
    <span>${label}</span>
    <strong>${value}</strong>
  </div>
`;

const renderTeamMetricCard = (teamName, stats) => `
  <article class="team-metric-card">
    <div class="team-metric-header">
      <span class="team-code">${escapeHtml(teamName.slice(0, 3).toUpperCase())}</span>
      <h3>${escapeHtml(teamName)}</h3>
    </div>
    <div class="metric-grid">
      ${renderMetric("Possession", `${stats.possession}%`)}
      ${renderMetric("Shots", stats.shots)}
      ${renderMetric("Shots on target", stats.shotsOnTarget)}
      ${renderMetric("Fouls", stats.fouls)}
      ${renderMetric("Offsides", stats.offsides)}
      ${renderMetric("Yellow cards", stats.yellowCards)}
      ${renderMetric("Red cards", stats.redCards)}
      ${renderMetric("GK saves", stats.gkSaves)}
    </div>
  </article>
`;

const renderTeamMetrics = (container, match) => {
  container.innerHTML = renderTeamMetricCard(match.homeTeam, match.homeTeamStats) + renderTeamMetricCard(match.awayTeam, match.awayTeamStats);
};

const renderPlayerStats = (container, players) => {
  if (players.length === 0) {
    container.innerHTML = '<p class="empty-state">No player stats available.</p>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Player</th>
          <th>Team</th>
          <th>Pos</th>
          <th>Rating</th>
          <th>Goals</th>
          <th>Assists</th>
          <th>Shots</th>
          <th>On target</th>
          <th>Fouls</th>
          <th>Offsides</th>
          <th>Cards</th>
          <th>GK saves</th>
        </tr>
      </thead>
      <tbody>
        ${players.map((player) => `
          <tr>
            <td><strong>${escapeHtml(player.name)}</strong></td>
            <td>${escapeHtml(player.team)}</td>
            <td><span class="position-badge">${escapeHtml(player.position)}</span></td>
            <td><span class="rating">${player.rating.toFixed(1)}</span></td>
            <td>${player.goals}</td>
            <td>${player.assists}</td>
            <td><span class="price">${player.shots}</span></td>
            <td><span class="price">${player.shotsOnTarget}</span></td>
            <td>${player.fouls}</td>
            <td>${player.offsides}</td>
            <td><div class="card-counts"><span class="card-yellow">Y ${player.yellowCards}</span><span class="card-red">R ${player.redCards}</span></div></td>
            <td><span class="price">${player.gkSaves}</span></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
};

const renderFixtures = (container, fixtures) => {
  if (fixtures.length === 0) {
    container.innerHTML = '<p class="empty-state">No fixtures match the current filters.</p>';
    return;
  }
  container.innerHTML = fixtures.map((fixture) => `
    <article class="fixture-card">
      <div class="fixture-meta">
        <span class="tag">${escapeHtml(fixture.league)}</span>
        <span>${escapeHtml(fixture.status)}</span>
      </div>
      <p class="fixture-date">${formatKickoff(fixture.kickoff)}</p>
      <div class="fixture-teams">
        <span>${escapeHtml(fixture.homeTeam)}</span>
        <span class="versus">vs</span>
        <span>${escapeHtml(fixture.awayTeam)}</span>
      </div>
      <p class="fixture-venue">${escapeHtml(fixture.venue)}</p>
      <div class="fixture-odds">
        <div><span>${escapeHtml(fixture.homeTeam)} win</span><strong>${fixture.odds.result.home.toFixed(2)}</strong></div>
        <div><span>Draw</span><strong>${fixture.odds.result.draw.toFixed(2)}</strong></div>
        <div><span>${escapeHtml(fixture.awayTeam)} win</span><strong>${fixture.odds.result.away.toFixed(2)}</strong></div>
      </div>
    </article>
  `).join("");
};

const renderTeamTable = (container, teams) => {
  if (teams.length === 0) {
    container.innerHTML = '<p class="empty-state">No teams match the current filters.</p>';
    return;
  }
  const sortedTeams = [...teams].sort((a, b) => getPoints(b) - getPoints(a) || getGoalDifference(b) - getGoalDifference(a));
  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Team</th>
          <th>League</th>
          <th>P</th>
          <th>W</th>
          <th>D</th>
          <th>L</th>
          <th>GF</th>
          <th>GA</th>
          <th>GD</th>
          <th>CS</th>
          <th>Form</th>
        </tr>
      </thead>
      <tbody>
        ${sortedTeams.map((team) => `
          <tr>
            <td><strong>${escapeHtml(team.name)}</strong><small>${escapeHtml(team.shortName)}</small></td>
            <td>${escapeHtml(team.league)}</td>
            <td>${team.played}</td>
            <td>${team.wins}</td>
            <td>${team.draws}</td>
            <td>${team.losses}</td>
            <td>${team.goalsFor}</td>
            <td>${team.goalsAgainst}</td>
            <td>${getGoalDifference(team) > 0 ? "+" : ""}${getGoalDifference(team)}</td>
            <td>${team.cleanSheets}</td>
            <td><div class="form">${team.form.map((result) => `<span class="form-${result.toLowerCase()}">${result}</span>`).join("")}</div></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
};

const renderGameStats = (container, games) => {
  if (games.length === 0) {
    container.innerHTML = '<p class="empty-state">No game stats match the current filters.</p>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Match</th>
          <th>Score</th>
          <th>Possession</th>
          <th>Shots</th>
          <th>On target</th>
          <th>Corners</th>
          <th>Yellow cards</th>
        </tr>
      </thead>
      <tbody>
        ${games.map((game) => `
          <tr>
            <td>${formatSnapshot(game.date)}</td>
            <td><strong>${escapeHtml(game.homeTeam)} vs ${escapeHtml(game.awayTeam)}</strong><small>${escapeHtml(game.venue)}</small></td>
            <td><span class="price">${game.homeScore} – ${game.awayScore}</span></td>
            <td><span class="price">${game.homeStats.possession}% / ${game.awayStats.possession}%</span></td>
            <td><span class="price">${game.homeStats.shots} / ${game.awayStats.shots}</span></td>
            <td><span class="price">${game.homeStats.shotsOnTarget} / ${game.awayStats.shotsOnTarget}</span></td>
            <td><span class="price">${game.homeStats.corners} / ${game.awayStats.corners}</span></td>
            <td><span class="price">${game.homeStats.yellowCards} / ${game.awayStats.yellowCards}</span></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
};

const renderOddsTable = (container, fixtures) => {
  if (fixtures.length === 0) {
    container.innerHTML = '<p class="empty-state">No odds match the current filters.</p>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Fixture</th>
          <th>Home</th>
          <th>Draw</th>
          <th>Away</th>
          <th>Over 2.5</th>
          <th>Under 2.5</th>
          <th>BTTS Yes</th>
          <th>BTTS No</th>
        </tr>
      </thead>
      <tbody>
        ${fixtures.map((fixture) => `
          <tr>
            <td><strong>${escapeHtml(fixture.homeTeam)} vs ${escapeHtml(fixture.awayTeam)}</strong><small>${escapeHtml(fixture.league)}</small></td>
            <td><span class="price">${fixture.odds.result.home.toFixed(2)}</span><small>${impliedProbability(fixture.odds.result.home).toFixed(1)}% implied</small></td>
            <td><span class="price">${fixture.odds.result.draw.toFixed(2)}</span><small>${impliedProbability(fixture.odds.result.draw).toFixed(1)}% implied</small></td>
            <td><span class="price">${fixture.odds.result.away.toFixed(2)}</span><small>${impliedProbability(fixture.odds.result.away).toFixed(1)}% implied</small></td>
            <td><span class="price">${fixture.odds.totalGoals.over.toFixed(2)}</span></td>
            <td><span class="price">${fixture.odds.totalGoals.under.toFixed(2)}</span></td>
            <td><span class="price">${fixture.odds.btts.yes.toFixed(2)}</span></td>
            <td><span class="price">${fixture.odds.btts.no.toFixed(2)}</span></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
};

const renderComparison = (container, fixture) => {
  if (!fixture) {
    container.innerHTML = '<p class="empty-state">Select a fixture to compare sample bookmaker prices.</p>';
    return;
  }
  const bestHome = getBestPrice(fixture.bookmakerPrices, "home");
  const bestDraw = getBestPrice(fixture.bookmakerPrices, "draw");
  const bestAway = getBestPrice(fixture.bookmakerPrices, "away");
  container.innerHTML = `
    <p class="comparison-caption">${escapeHtml(fixture.homeTeam)} vs ${escapeHtml(fixture.awayTeam)} · ${formatKickoff(fixture.kickoff)}</p>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Bookmaker</th>
            <th>${escapeHtml(fixture.homeTeam)} win</th>
            <th>Draw</th>
            <th>${escapeHtml(fixture.awayTeam)} win</th>
          </tr>
        </thead>
        <tbody>
          ${fixture.bookmakerPrices.map((price) => `
            <tr>
              <td><strong>${escapeHtml(price.bookmaker)}</strong></td>
              <td class="${price.home === bestHome ? "best-price" : ""}"><span class="price">${price.home.toFixed(2)}</span><small>${impliedProbability(price.home).toFixed(1)}% implied</small></td>
              <td class="${price.draw === bestDraw ? "best-price" : ""}"><span class="price">${price.draw.toFixed(2)}</span><small>${impliedProbability(price.draw).toFixed(1)}% implied</small></td>
              <td class="${price.away === bestAway ? "best-price" : ""}"><span class="price">${price.away.toFixed(2)}</span><small>${impliedProbability(price.away).toFixed(1)}% implied</small></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
};

const populateLeagueFilter = (select, leagues) => {
  select.innerHTML = ['All', ...leagues].map((league) => `<option value="${escapeHtml(league)}">${escapeHtml(league === "All" ? "All leagues" : league)}</option>`).join("");
};

const populateComparisonSelect = (select, fixtures, selectedId) => {
  select.disabled = fixtures.length === 0;
  select.innerHTML = fixtures.map((fixture) => `<option value="${escapeHtml(fixture.id)}">${escapeHtml(fixture.homeTeam)} vs ${escapeHtml(fixture.awayTeam)}</option>`).join("");
  if (selectedId && fixtures.some((fixture) => fixture.id === selectedId)) {
    select.value = selectedId;
  }
};

const init = () => {
  const elements = {
    leagueFilter: document.getElementById("league-filter"),
    teamSearch: document.getElementById("team-search"),
    summary: document.getElementById("summary"),
    liveScoreboard: document.getElementById("live-scoreboard"),
    teamMetrics: document.getElementById("team-metrics"),
    playerStats: document.getElementById("player-stats"),
    liveUpdated: document.getElementById("live-updated"),
    fixtureList: document.getElementById("fixture-list"),
    teamTable: document.getElementById("team-table"),
    gameStatsTable: document.getElementById("game-stats-table"),
    oddsTable: document.getElementById("odds-table"),
    comparisonFixture: document.getElementById("comparison-fixture"),
    comparisonContent: document.getElementById("comparison-content"),
    snapshot: document.getElementById("data-snapshot")
  };
  const state = {
    league: "All",
    query: "",
    comparisonId: data.fixtures[0] ? data.fixtures[0].id : null,
    liveMatch: data.liveMatch || null
  };

  const renderLiveCenter = () => {
    if (!state.liveMatch) {
      return;
    }
    renderScoreboard(elements.liveScoreboard, state.liveMatch);
    renderTeamMetrics(elements.teamMetrics, state.liveMatch);
    renderPlayerStats(elements.playerStats, state.liveMatch.players);
    elements.liveUpdated.textContent = `Simulated feed · tick ${state.liveMatch.tick} · ${state.liveMatch.minute}' · updates every 4 seconds`;
  };

  const render = () => {
    const fixtures = filterFixtures(data.fixtures, state.league, state.query);
    const teams = filterTeams(data.teams, state.league, state.query);
    const games = filterGameStats(data.gameStats, state.league, state.query);
    if (!fixtures.some((fixture) => fixture.id === state.comparisonId)) {
      state.comparisonId = fixtures[0] ? fixtures[0].id : null;
    }
    renderSummary(elements.summary, fixtures);
    renderFixtures(elements.fixtureList, fixtures);
    renderTeamTable(elements.teamTable, teams);
    renderGameStats(elements.gameStatsTable, games);
    renderOddsTable(elements.oddsTable, fixtures);
    populateComparisonSelect(elements.comparisonFixture, fixtures, state.comparisonId);
    renderComparison(elements.comparisonContent, fixtures.find((fixture) => fixture.id === state.comparisonId));
    renderLiveCenter();
  };

  populateLeagueFilter(elements.leagueFilter, data.leagues);
  elements.snapshot.textContent = formatSnapshot(data.snapshot);
  elements.leagueFilter.addEventListener("change", (event) => {
    state.league = event.target.value;
    render();
  });
  elements.teamSearch.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });
  elements.comparisonFixture.addEventListener("change", (event) => {
    state.comparisonId = event.target.value;
    renderComparison(elements.comparisonContent, data.fixtures.find((fixture) => fixture.id === state.comparisonId));
  });
  render();

  if (state.liveMatch) {
    const timer = window.setInterval(() => {
      state.liveMatch = advanceLiveMatch(state.liveMatch);
      renderLiveCenter();
      if (state.liveMatch.minute >= 90) {
        window.clearInterval(timer);
      }
    }, 4000);
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    filterFixtures,
    filterTeams,
    filterGameStats,
    getSummary,
    getGoalDifference,
    getPoints,
    formatKickoff,
    formatSnapshot,
    getBestPrice,
    impliedProbability,
    advanceLiveMatch
  };
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}
