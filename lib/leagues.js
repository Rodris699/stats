const COUNTRY_NAMES = {
  ALG: 'Algieria',
  CHI: 'Chile',
  CRC: 'Costa Rica',
  IDN: 'Indonezja',
  PER: 'Peru'
};

const PREFERRED_COUNTRIES = {
  'Ligue 1': 'FRA',
  'Primera División': 'ESP',
  'Liga 1': 'IDN'
};

export const getCountryCode = (folder = '') => folder.match(/^data\/([A-Z]{3})_/)?.[1] || '';

export const countLeagueNames = (leagues) => {
  const counts = new Map();
  for (const league of leagues) {
    counts.set(league.league, (counts.get(league.league) || 0) + 1);
  }
  return counts;
};

export const getCompetitionName = (league, leagueNameCounts) => {
  const countryCode = getCountryCode(league.folder);
  const isDuplicate = (leagueNameCounts.get(league.league) || 0) > 1;
  if (!isDuplicate || !countryCode || PREFERRED_COUNTRIES[league.league] === countryCode) {
    return league.league;
  }
  return `${league.league} (${COUNTRY_NAMES[countryCode] || countryCode})`;
};
