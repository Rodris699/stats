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
  leagues: ["Premier League", "La Liga", "Serie A", "Ekstraklasa"],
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
    },
    {
      name: "Legia Warsaw",
      shortName: "LEG",
      league: "Ekstraklasa",
      played: 12,
      wins: 8,
      draws: 2,
      losses: 2,
      goalsFor: 24,
      goalsAgainst: 12,
      cleanSheets: 5,
      form: ["W", "W", "D", "W", "W"]
    },
    {
      name: "Raków Częstochowa",
      shortName: "RAK",
      league: "Ekstraklasa",
      played: 12,
      wins: 7,
      draws: 3,
      losses: 2,
      goalsFor: 21,
      goalsAgainst: 14,
      cleanSheets: 4,
      form: ["W", "D", "W", "W", "D"]
    },
    {
      name: "Jagiellonia Białystok",
      shortName: "JAG",
      league: "Ekstraklasa",
      played: 12,
      wins: 6,
      draws: 4,
      losses: 2,
      goalsFor: 19,
      goalsAgainst: 13,
      cleanSheets: 5,
      form: ["D", "W", "W", "D", "W"]
    },
    {
      name: "Lech Poznań",
      shortName: "LEC",
      league: "Ekstraklasa",
      played: 12,
      wins: 6,
      draws: 3,
      losses: 3,
      goalsFor: 20,
      goalsAgainst: 16,
      cleanSheets: 3,
      form: ["W", "L", "W", "D", "W"]
    },
    {
      name: "Pogoń Szczecin",
      shortName: "POG",
      league: "Ekstraklasa",
      played: 12,
      wins: 5,
      draws: 4,
      losses: 3,
      goalsFor: 17,
      goalsAgainst: 15,
      cleanSheets: 4,
      form: ["D", "W", "L", "W", "D"]
    },
    {
      name: "Warta Poznań",
      shortName: "WAR",
      league: "Ekstraklasa",
      played: 12,
      wins: 4,
      draws: 3,
      losses: 5,
      goalsFor: 15,
      goalsAgainst: 19,
      cleanSheets: 2,
      form: ["L", "D", "W", "L", "D"]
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
    },
    {
      id: "legia-warsaw-rakow-czestochowa",
      league: "Ekstraklasa",
      homeTeam: "Legia Warsaw",
      awayTeam: "Raków Częstochowa",
      kickoff: "2026-02-21T16:00:00Z",
      venue: "Polish Army Stadium",
      status: "Sample fixture",
      odds: {
        result: { home: 1.85, draw: 3.6, away: 4.1 },
        totalGoals: { over: 1.7, under: 2.1 },
        btts: { yes: 1.55, no: 2.3 }
      },
      bookmakerPrices: makeBookmakerPrices(1.85, 3.6, 4.1)
    },
    {
      id: "jagiellonia-bialystok-lech-poznan",
      league: "Ekstraklasa",
      homeTeam: "Jagiellonia Białystok",
      awayTeam: "Lech Poznań",
      kickoff: "2026-02-22T14:30:00Z",
      venue: "Białystok Municipal Stadium",
      status: "Sample fixture",
      odds: {
        result: { home: 2.1, draw: 3.3, away: 3.4 },
        totalGoals: { over: 1.8, under: 1.95 },
        btts: { yes: 1.65, no: 2.05 }
      },
      bookmakerPrices: makeBookmakerPrices(2.1, 3.3, 3.4)
    }
  ],
  liveMatch: {
    id: "legia-warsaw-rakow-czestochowa-live",
    league: "Ekstraklasa",
    homeTeam: "Legia Warsaw",
    awayTeam: "Raków Częstochowa",
    homeScore: 2,
    awayScore: 1,
    minute: 67,
    tick: 0,
    status: "Simulated live",
    venue: "Polish Army Stadium",
    homeTeamStats: { possession: 58, shots: 12, shotsOnTarget: 6, fouls: 8, offsides: 2, yellowCards: 1, redCards: 0, gkSaves: 3 },
    awayTeamStats: { possession: 42, shots: 9, shotsOnTarget: 4, fouls: 11, offsides: 1, yellowCards: 2, redCards: 0, gkSaves: 5 },
    players: [
      {
        id: "legia-kowalski",
        name: "M. Kowalski",
        team: "Legia Warsaw",
        position: "FW",
        rating: 8.6,
        goals: 1,
        assists: 0,
        shots: 4,
        shotsOnTarget: 2,
        fouls: 1,
        offsides: 1,
        yellowCards: 0,
        redCards: 0,
        gkSaves: 0
      },
      {
        id: "legia-nowak",
        name: "A. Nowak",
        team: "Legia Warsaw",
        position: "MF",
        rating: 7.9,
        goals: 0,
        assists: 1,
        shots: 2,
        shotsOnTarget: 1,
        fouls: 2,
        offsides: 0,
        yellowCards: 1,
        redCards: 0,
        gkSaves: 0
      },
      {
        id: "legia-wisniewski",
        name: "T. Wiśniewski",
        team: "Legia Warsaw",
        position: "GK",
        rating: 7.4,
        goals: 0,
        assists: 0,
        shots: 0,
        shotsOnTarget: 0,
        fouls: 0,
        offsides: 0,
        yellowCards: 0,
        redCards: 0,
        gkSaves: 3
      },
      {
        id: "rakow-adeling",
        name: "L. Adeling",
        team: "Raków Częstochowa",
        position: "FW",
        rating: 8.1,
        goals: 1,
        assists: 0,
        shots: 3,
        shotsOnTarget: 2,
        fouls: 0,
        offsides: 0,
        yellowCards: 0,
        redCards: 0,
        gkSaves: 0
      },
      {
        id: "rakow-zielinski",
        name: "K. Zieliński",
        team: "Raków Częstochowa",
        position: "MF",
        rating: 7.7,
        goals: 0,
        assists: 1,
        shots: 2,
        shotsOnTarget: 1,
        fouls: 3,
        offsides: 1,
        yellowCards: 1,
        redCards: 0,
        gkSaves: 0
      },
      {
        id: "rakow-kaminski",
        name: "R. Kamiński",
        team: "Raków Częstochowa",
        position: "GK",
        rating: 7.8,
        goals: 0,
        assists: 0,
        shots: 0,
        shotsOnTarget: 0,
        fouls: 0,
        offsides: 0,
        yellowCards: 0,
        redCards: 0,
        gkSaves: 5
      }
    ]
  },
  gameStats: [
    {
      id: "legia-warsaw-warta-poznan-2026-01-03",
      league: "Ekstraklasa",
      date: "2026-01-03T14:00:00Z",
      homeTeam: "Legia Warsaw",
      awayTeam: "Warta Poznań",
      homeScore: 3,
      awayScore: 0,
      venue: "Polish Army Stadium",
      homeStats: { possession: 61, shots: 16, shotsOnTarget: 7, corners: 8, yellowCards: 1 },
      awayStats: { possession: 39, shots: 7, shotsOnTarget: 2, corners: 3, yellowCards: 4 }
    },
    {
      id: "rakow-czestochowa-pogon-szczecin-2026-01-04",
      league: "Ekstraklasa",
      date: "2026-01-04T16:15:00Z",
      homeTeam: "Raków Częstochowa",
      awayTeam: "Pogoń Szczecin",
      homeScore: 2,
      awayScore: 2,
      venue: "Częstochowa Stadium",
      homeStats: { possession: 54, shots: 12, shotsOnTarget: 5, corners: 6, yellowCards: 2 },
      awayStats: { possession: 46, shots: 10, shotsOnTarget: 4, corners: 5, yellowCards: 3 }
    },
    {
      id: "jagiellonia-bialystok-lech-poznan-2026-01-07",
      league: "Ekstraklasa",
      date: "2026-01-07T14:00:00Z",
      homeTeam: "Jagiellonia Białystok",
      awayTeam: "Lech Poznań",
      homeScore: 1,
      awayScore: 0,
      venue: "Białystok Municipal Stadium",
      homeStats: { possession: 57, shots: 13, shotsOnTarget: 5, corners: 7, yellowCards: 2 },
      awayStats: { possession: 43, shots: 8, shotsOnTarget: 2, corners: 4, yellowCards: 5 }
    },
    {
      id: "lech-poznan-legia-warsaw-2026-01-08",
      league: "Ekstraklasa",
      date: "2026-01-08T18:30:00Z",
      homeTeam: "Lech Poznań",
      awayTeam: "Legia Warsaw",
      homeScore: 1,
      awayScore: 2,
      venue: "Krompol Arena",
      homeStats: { possession: 49, shots: 11, shotsOnTarget: 4, corners: 5, yellowCards: 3 },
      awayStats: { possession: 51, shots: 14, shotsOnTarget: 6, corners: 6, yellowCards: 2 }
    },
    {
      id: "pogon-szczecin-jagiellonia-bialystok-2026-01-10",
      league: "Ekstraklasa",
      date: "2026-01-10T16:00:00Z",
      homeTeam: "Pogoń Szczecin",
      awayTeam: "Jagiellonia Białystok",
      homeScore: 0,
      awayScore: 1,
      venue: "Floriana Arena",
      homeStats: { possession: 52, shots: 9, shotsOnTarget: 2, corners: 4, yellowCards: 4 },
      awayStats: { possession: 48, shots: 12, shotsOnTarget: 5, corners: 7, yellowCards: 1 }
    },
    {
      id: "warta-poznan-rakow-czestochowa-2026-01-11",
      league: "Ekstraklasa",
      date: "2026-01-11T14:30:00Z",
      homeTeam: "Warta Poznań",
      awayTeam: "Raków Częstochowa",
      homeScore: 1,
      awayScore: 3,
      venue: "Warta Poznań Stadium",
      homeStats: { possession: 44, shots: 8, shotsOnTarget: 3, corners: 3, yellowCards: 5 },
      awayStats: { possession: 56, shots: 15, shotsOnTarget: 8, corners: 9, yellowCards: 2 }
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = footballData;
}
