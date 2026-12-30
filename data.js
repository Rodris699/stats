const roundOdds = (value) => Math.round(value * 100) / 100;

const makeBookmakerPrices = (home, draw, away) => [
  {
    bookmaker: "DemoBooks",
    home: roundOdds(home - 0.05),
    draw,
    away: roundOdds(away + 0.05)
  },
  {
    bookmaker: "SampleBet",
    home,
    draw: roundOdds(draw + 0.1),
    away
  },
  {
    bookmaker: "OddsExample",
    home: roundOdds(home + 0.05),
    draw: roundOdds(draw - 0.05),
    away: roundOdds(away - 0.05)
  }
];

const footballData = {
  snapshot: "2026-01-15T12:00:00Z",
  disclaimer: "Sample data for demonstration only. Not live odds or betting advice.",
  leagues: ["Premier League", "La Liga", "Serie A"],
  teams: [
    {
      name: "Arsenal",
      shortName: "ARS",
      league: "Premier League",
      played: 24,
      wins: 16,
      draws: 5,
      losses: 3,
      goalsFor: 48,
      goalsAgainst: 22,
      cleanSheets: 9,
      form: ["W", "W", "D", "W", "W"]
    },
    {
      name: "Chelsea",
      shortName: "CHE",
      league: "Premier League",
      played: 24,
      wins: 13,
      draws: 6,
      losses: 5,
      goalsFor: 41,
      goalsAgainst: 28,
      cleanSheets: 7,
      form: ["W", "D", "W", "L", "W"]
    },
    {
      name: "Liverpool",
      shortName: "LIV",
      league: "Premier League",
      played: 24,
      wins: 17,
      draws: 4,
      losses: 3,
      goalsFor: 52,
      goalsAgainst: 24,
      cleanSheets: 8,
      form: ["W", "W", "W", "D", "W"]
    },
    {
      name: "Manchester City",
      shortName: "MCI",
      league: "Premier League",
      played: 24,
      wins: 15,
      draws: 5,
      losses: 4,
      goalsFor: 49,
      goalsAgainst: 27,
      cleanSheets: 8,
      form: ["W", "L", "W", "W", "D"]
    },
    {
      name: "Real Madrid",
      shortName: "RMA",
      league: "La Liga",
      played: 22,
      wins: 15,
      draws: 4,
      losses: 3,
      goalsFor: 45,
      goalsAgainst: 21,
      cleanSheets: 8,
      form: ["W", "W", "D", "W", "W"]
    },
    {
      name: "Barcelona",
      shortName: "BAR",
      league: "La Liga",
      played: 22,
      wins: 14,
      draws: 5,
      losses: 3,
      goalsFor: 47,
      goalsAgainst: 25,
      cleanSheets: 6,
      form: ["D", "W", "W", "W", "L"]
    },
    {
      name: "Atletico Madrid",
      shortName: "ATM",
      league: "La Liga",
      played: 22,
      wins: 13,
      draws: 6,
      losses: 3,
      goalsFor: 31,
      goalsAgainst: 18,
      cleanSheets: 10,
      form: ["W", "D", "W", "D", "W"]
    },
    {
      name: "Sevilla",
      shortName: "SEV",
      league: "La Liga",
      played: 22,
      wins: 8,
      draws: 5,
      losses: 9,
      goalsFor: 28,
      goalsAgainst: 34,
      cleanSheets: 5,
      form: ["L", "W", "L", "D", "L"]
    },
    {
      name: "Inter",
      shortName: "INT",
      league: "Serie A",
      played: 23,
      wins: 16,
      draws: 4,
      losses: 3,
      goalsFor: 42,
      goalsAgainst: 20,
      cleanSheets: 9,
      form: ["W", "W", "W", "D", "W"]
    },
    {
      name: "Juventus",
      shortName: "JUV",
      league: "Serie A",
      played: 23,
      wins: 12,
      draws: 6,
      losses: 5,
      goalsFor: 35,
      goalsAgainst: 24,
      cleanSheets: 7,
      form: ["D", "W", "L", "W", "D"]
    },
    {
      name: "AC Milan",
      shortName: "MIL",
      league: "Serie A",
      played: 23,
      wins: 11,
      draws: 7,
      losses: 5,
      goalsFor: 36,
      goalsAgainst: 26,
      cleanSheets: 6,
      form: ["W", "D", "W", "L", "W"]
    },
    {
      name: "Napoli",
      shortName: "NAP",
      league: "Serie A",
      played: 23,
      wins: 10,
      draws: 6,
      losses: 7,
      goalsFor: 33,
      goalsAgainst: 29,
      cleanSheets: 5,
      form: ["L", "W", "D", "W", "L"]
    }
  ],
  fixtures: [
    {
      id: "arsenal-chelsea",
      league: "Premier League",
      homeTeam: "Arsenal",
      awayTeam: "Chelsea",
      kickoff: "2026-02-14T15:00:00Z",
      venue: "Emirates Stadium",
      status: "Sample fixture",
      odds: {
        result: { home: 2.05, draw: 3.4, away: 3.75 },
        totalGoals: { over: 1.8, under: 1.95 },
        btts: { yes: 1.65, no: 2.1 }
      },
      bookmakerPrices: makeBookmakerPrices(2.05, 3.4, 3.75)
    },
    {
      id: "liverpool-manchester-city",
      league: "Premier League",
      homeTeam: "Liverpool",
      awayTeam: "Manchester City",
      kickoff: "2026-02-15T17:30:00Z",
      venue: "Anfield",
      status: "Sample fixture",
      odds: {
        result: { home: 2.4, draw: 3.5, away: 2.75 },
        totalGoals: { over: 1.75, under: 2.05 },
        btts: { yes: 1.55, no: 2.25 }
      },
      bookmakerPrices: makeBookmakerPrices(2.4, 3.5, 2.75)
    },
    {
      id: "real-madrid-barcelona",
      league: "La Liga",
      homeTeam: "Real Madrid",
      awayTeam: "Barcelona",
      kickoff: "2026-02-16T14:00:00Z",
      venue: "Santiago Bernabeu",
      status: "Sample fixture",
      odds: {
        result: { home: 2.3, draw: 3.3, away: 3.1 },
        totalGoals: { over: 1.9, under: 1.85 },
        btts: { yes: 1.7, no: 2 }
      },
      bookmakerPrices: makeBookmakerPrices(2.3, 3.3, 3.1)
    },
    {
      id: "atletico-madrid-sevilla",
      league: "La Liga",
      homeTeam: "Atletico Madrid",
      awayTeam: "Sevilla",
      kickoff: "2026-02-17T16:15:00Z",
      venue: "Metropolitano",
      status: "Sample fixture",
      odds: {
        result: { home: 1.7, draw: 3.8, away: 4.2 },
        totalGoals: { over: 1.65, under: 2.2 },
        btts: { yes: 1.5, no: 2.4 }
      },
      bookmakerPrices: makeBookmakerPrices(1.7, 3.8, 4.2)
    },
    {
      id: "inter-juventus",
      league: "Serie A",
      homeTeam: "Inter",
      awayTeam: "Juventus",
      kickoff: "2026-02-18T18:00:00Z",
      venue: "San Siro",
      status: "Sample fixture",
      odds: {
        result: { home: 2.25, draw: 3.25, away: 3.05 },
        totalGoals: { over: 1.85, under: 1.9 },
        btts: { yes: 1.6, no: 2.15 }
      },
      bookmakerPrices: makeBookmakerPrices(2.25, 3.25, 3.05)
    },
    {
      id: "ac-milan-napoli",
      league: "Serie A",
      homeTeam: "AC Milan",
      awayTeam: "Napoli",
      kickoff: "2026-02-19T19:45:00Z",
      venue: "San Siro",
      status: "Sample fixture",
      odds: {
        result: { home: 2.5, draw: 3.4, away: 2.8 },
        totalGoals: { over: 1.95, under: 1.8 },
        btts: { yes: 1.75, no: 1.95 }
      },
      bookmakerPrices: makeBookmakerPrices(2.5, 3.4, 2.8)
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = footballData;
}
