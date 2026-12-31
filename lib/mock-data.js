export const REFERENCE_DATE = '2026-12-31T12:00:00Z';

export const MARKETS = [
  { key: 'btts', label: 'BTTS', threshold: 1.5, baseAverage: 1.3 },
  { key: 'goals', label: 'Gole', threshold: 2.5, baseAverage: 2.7 },
  { key: 'shotsOnTarget', label: 'Strzały celne', threshold: 4.5, baseAverage: 4.8 },
  { key: 'shots', label: 'Strzały ogółem', threshold: 11.5, baseAverage: 12.1 },
  { key: 'corners', label: 'Rzuty rożne', threshold: 9.5, baseAverage: 10.2 },
  { key: 'cards', label: 'Kartki', threshold: 3.5, baseAverage: 3.8 },
  { key: 'fouls', label: 'Faule', threshold: 20.5, baseAverage: 21.4 },
  { key: 'offsides', label: 'Spalone', threshold: 3.5, baseAverage: 3.2 },
  { key: 'throwIns', label: 'Wrzuty z autu', threshold: 18.5, baseAverage: 19.1 },
  { key: 'goalKicks', label: 'Wybicia bramkowe', threshold: 7.5, baseAverage: 7.2 },
  { key: 'tackles', label: 'Odbiory', threshold: 24.5, baseAverage: 25.3 },
  { key: 'gkSaves', label: 'Interwencje bramkarskie', threshold: 4.5, baseAverage: 4.1 }
];

export const BOOKMAKERS = ['DemoBooks', 'SampleBet', 'OddsExample'];
export const FEED_PROVIDERS = ['FeedAlpha', 'FeedBeta'];

export const TEAMS = [
  { name: 'Arsenal', short: 'ARS', league: 'Premier League', color: '#ef4444' },
  { name: 'Chelsea', short: 'CHE', league: 'Premier League', color: '#3b82f6' },
  { name: 'Liverpool', short: 'LIV', league: 'Premier League', color: '#dc2626' },
  { name: 'Manchester City', short: 'MCI', league: 'Premier League', color: '#38bdf8' },
  { name: 'Real Madrid', short: 'RMA', league: 'La Liga', color: '#e2e8f0' },
  { name: 'Barcelona', short: 'BAR', league: 'La Liga', color: '#1d4ed8' },
  { name: 'Atletico Madrid', short: 'ATM', league: 'La Liga', color: '#f87171' },
  { name: 'Sevilla', short: 'SEV', league: 'La Liga', color: '#f59e0b' },
  { name: 'Inter', short: 'INT', league: 'Serie A', color: '#0ea5e9' },
  { name: 'Juventus', short: 'JUV', league: 'Serie A', color: '#94a3b8' },
  { name: 'AC Milan', short: 'MIL', league: 'Serie A', color: '#ef4444' },
  { name: 'Napoli', short: 'NAP', league: 'Serie A', color: '#60a5fa' },
  { name: 'Legia Warsaw', short: 'LEG', league: 'Ekstraklasa', color: '#dc2626' },
  { name: 'Raków Częstochowa', short: 'RAK', league: 'Ekstraklasa', color: '#16a34a' },
  { name: 'Jagiellonia Białystok', short: 'JAG', league: 'Ekstraklasa', color: '#eab308' },
  { name: 'Lech Poznań', short: 'LEC', league: 'Ekstraklasa', color: '#22c55e' }
];

export const FIXTURES = [
  { id: 'ars-chen', league: 'Premier League', homeTeam: 'Arsenal', awayTeam: 'Chelsea', kickoff: '2027-01-01T15:00:00Z', venue: 'Emirates Stadium' },
  { id: 'liv-mci', league: 'Premier League', homeTeam: 'Liverpool', awayTeam: 'Manchester City', kickoff: '2027-01-02T17:30:00Z', venue: 'Anfield' },
  { id: 'rma-bar', league: 'La Liga', homeTeam: 'Real Madrid', awayTeam: 'Barcelona', kickoff: '2027-01-03T14:00:00Z', venue: 'Santiago Bernabeu' },
  { id: 'atm-sev', league: 'La Liga', homeTeam: 'Atletico Madrid', awayTeam: 'Sevilla', kickoff: '2027-01-04T16:15:00Z', venue: 'Metropolitano' },
  { id: 'int-juv', league: 'Serie A', homeTeam: 'Inter', awayTeam: 'Juventus', kickoff: '2027-01-05T18:00:00Z', venue: 'San Siro' },
  { id: 'mil-nap', league: 'Serie A', homeTeam: 'AC Milan', awayTeam: 'Napoli', kickoff: '2027-01-06T19:45:00Z', venue: 'San Siro' },
  { id: 'leg-rak', league: 'Ekstraklasa', homeTeam: 'Legia Warsaw', awayTeam: 'Raków Częstochowa', kickoff: '2027-01-01T18:00:00Z', venue: 'Polish Army Stadium' },
  { id: 'jag-lec', league: 'Ekstraklasa', homeTeam: 'Jagiellonia Białystok', awayTeam: 'Lech Poznań', kickoff: '2027-01-02T14:30:00Z', venue: 'Białystok Municipal Stadium' },
  { id: 'che-ars', league: 'Premier League', homeTeam: 'Chelsea', awayTeam: 'Arsenal', kickoff: '2027-01-04T15:00:00Z', venue: 'Stamford Bridge' },
  { id: 'mci-liv', league: 'Premier League', homeTeam: 'Manchester City', awayTeam: 'Liverpool', kickoff: '2027-01-05T17:30:00Z', venue: 'Etihad Stadium' },
  { id: 'bar-rma', league: 'La Liga', homeTeam: 'Barcelona', awayTeam: 'Real Madrid', kickoff: '2027-01-06T14:00:00Z', venue: 'Spotify Camp Nou' },
  { id: 'juv-int', league: 'Serie A', homeTeam: 'Juventus', awayTeam: 'Inter', kickoff: '2027-01-07T10:00:00Z', venue: 'Allianz Stadium' },
  { id: 'nap-mil', league: 'Serie A', homeTeam: 'Napoli', awayTeam: 'AC Milan', kickoff: '2027-01-07T11:45:00Z', venue: 'Stadio Diego Armando Maradona' },
  { id: 'lec-leg', league: 'Ekstraklasa', homeTeam: 'Lech Poznań', awayTeam: 'Legia Warsaw', kickoff: '2027-01-03T16:00:00Z', venue: 'Krompol Arena' }
];

export const PLAYERS = [
  { name: 'M. Kowalski', team: 'Legia Warsaw', position: 'FW', rating: 8.6, shots: 4, shotsOnTarget: 2, fouls: 1, offsides: 1, yellowCards: 0, redCards: 0, gkSaves: 0 },
  { name: 'A. Nowak', team: 'Legia Warsaw', position: 'MF', rating: 7.9, shots: 2, shotsOnTarget: 1, fouls: 2, offsides: 0, yellowCards: 1, redCards: 0, gkSaves: 0 },
  { name: 'T. Wiśniewski', team: 'Legia Warsaw', position: 'GK', rating: 7.4, shots: 0, shotsOnTarget: 0, fouls: 0, offsides: 0, yellowCards: 0, redCards: 0, gkSaves: 3 },
  { name: 'L. Adeling', team: 'Raków Częstochowa', position: 'FW', rating: 8.1, shots: 3, shotsOnTarget: 2, fouls: 0, offsides: 0, yellowCards: 0, redCards: 0, gkSaves: 0 },
  { name: 'K. Zieliński', team: 'Raków Częstochowa', position: 'MF', rating: 7.7, shots: 2, shotsOnTarget: 1, fouls: 3, offsides: 1, yellowCards: 1, redCards: 0, gkSaves: 0 },
  { name: 'R. Kamiński', team: 'Raków Częstochowa', position: 'GK', rating: 7.8, shots: 0, shotsOnTarget: 0, fouls: 0, offsides: 0, yellowCards: 0, redCards: 0, gkSaves: 5 },
  { name: 'B. Saka', team: 'Arsenal', position: 'FW', rating: 8.4, shots: 5, shotsOnTarget: 3, fouls: 0, offsides: 1, yellowCards: 0, redCards: 0, gkSaves: 0 },
  { name: 'C. Palmer', team: 'Chelsea', position: 'MF', rating: 8.2, shots: 3, shotsOnTarget: 2, fouls: 1, offsides: 0, yellowCards: 0, redCards: 0, gkSaves: 0 }
];

const seeded = (seed) => {
  const value = Math.sin((seed + 1) * 999.91) * 10000;
  return value - Math.floor(value);
};

const round1 = (value) => Math.round(value * 10) / 10;
const round2 = (value) => Math.round(value * 100) / 100;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function generateMockTrends() {
  const trends = [];
  let index = 0;

  for (const fixture of FIXTURES) {
    for (const venueSide of ['H', 'A', 'Mixed']) {
      const teamName = venueSide === 'A' ? fixture.awayTeam : fixture.homeTeam;
      const opponentName = venueSide === 'A' ? fixture.homeTeam : fixture.awayTeam;
      const team = TEAMS.find((item) => item.name === teamName);
      const opponent = TEAMS.find((item) => item.name === opponentName);

      for (const market of MARKETS) {
        for (const scope of ['team', 'match']) {
          for (const period of ['full', 'half']) {
            const id = `trend-${index}`;
            const seed = index;
            index += 1;
            const hits = 4 + Math.floor(seeded(seed) * 7);
            const misses = Math.floor(seeded(seed + 1) * 5);
            const total = hits + misses;
            const hitRate = Math.round((hits / total) * 100);
            const average = round1(
              market.baseAverage +
              (seeded(seed + 2) - 0.5) * 4 +
              (period === 'half' ? -0.8 : 0) +
              (scope === 'match' ? 1.2 : 0)
            );
            const leagueAverage = {
              all: round1(average + (seeded(seed + 3) - 0.5) * 2),
              home: round1(average + (seeded(seed + 4) - 0.5) * 2),
              away: round1(average + (seeded(seed + 5) - 0.5) * 2)
            };
            const allowedAverage = {
              all: round1(average + (seeded(seed + 6) - 0.5) * 3),
              home: round1(average + (seeded(seed + 7) - 0.5) * 3),
              away: round1(average + (seeded(seed + 8) - 0.5) * 3)
            };
            const h2hTotal = Math.max(4, total);
            const h2hHits = Math.max(0, Math.min(hits, h2hTotal - Math.floor(seeded(seed + 9) * 3)));
            const opponentHitRate = clamp(Math.round(hitRate + (seeded(seed + 10) - 0.5) * 24), 30, 95);
            const nextOpponentHitRate = clamp(Math.round(hitRate + (seeded(seed + 11) - 0.5) * 20), 30, 95);
            const momentum = seeded(seed + 12) > 0.45 ? 'up' : 'down';
            const bestOdds = round2(1.45 + seeded(seed + 13) * 1.6);
            const fairOdds = round2(1.4 + seeded(seed + 14) * 1.3);
            const valuePercent = round1((bestOdds / fairOdds - 1) * 100);

            trends.push({
              id,
              fixtureId: fixture.id,
              league: fixture.league,
              homeTeam: fixture.homeTeam,
              awayTeam: fixture.awayTeam,
              kickoff: fixture.kickoff,
              venue: fixture.venue,
              teamName,
              teamShort: team.short,
              teamColor: team.color,
              opponentName,
              opponentShort: opponent.short,
              venueSide,
              marketKey: market.key,
              marketLabel: market.label,
              threshold: market.threshold,
              scope,
              period,
              hits,
              total,
              hitRate,
              average,
              leagueAverage,
              allowedAverage,
              h2hHits,
              h2hTotal,
              opponentHitRate,
              nextOpponentHitRate,
              momentum,
              momentumSupports: momentum === 'up',
              bestOdds,
              fairOdds,
              valuePercent,
              bookmaker: BOOKMAKERS[index % BOOKMAKERS.length],
              feedProvider: FEED_PROVIDERS[index % FEED_PROVIDERS.length],
              source: 'mock',
              demo: true
            });
          }
        }
      }
    }
  }

  return trends;
}

export const mockTrends = generateMockTrends();
