'use client';

import { useMemo, useState } from 'react';
import { MATCH_MARKET_THRESHOLDS, TEAM_MARKET_THRESHOLDS } from '@/lib/open-matchday.js';
import {
  MATCH_BY_MATCH_BASES,
  MATCH_BY_MATCH_MARKETS,
  MATCH_BY_MATCH_VENUES,
  computeLineStats,
  getLatestMatrixCell,
  getMatchByMatchLeagues,
  getMatchTotalValue,
  getMatrixRowStats,
  getPairingGroups,
  getTeamMatrix,
  isFinishedMatch
} from '@/lib/match-by-match.js';

const QUICK_LEAGUES = ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Ekstraklasa'];
const hasValue = (value) => typeof value === 'number' && Number.isFinite(value);
const formatThreshold = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);

const getCellStyle = (value, threshold, maxObserved) => {
  if (!hasValue(value)) return { color: '#5f766b' };
  if (value < threshold) return { color: '#8ea69b' };
  const intensity = Math.max(0.15, Math.min(1, (value - threshold) / (maxObserved - threshold || 1)));
  const start = [26, 36, 32];
  const end = [143, 240, 169];
  const color = start.map((channel, index) => Math.round(channel + (end[index] - channel) * intensity));
  return {
    backgroundColor: `rgb(${color.join(',')})`,
    color: intensity > 0.55 ? '#06110a' : '#dfe9e2',
    fontWeight: 700
  };
};

export default function MatchByMatchView({ matches, selectedLeagues = [] }) {
  const finishedMatches = useMemo(() => matches.filter(isFinishedMatch), [matches]);
  const leagues = useMemo(() => {
    const all = getMatchByMatchLeagues(finishedMatches);
    if (selectedLeagues.length === 0) return all;
    return all.filter((league) => selectedLeagues.includes(league));
  }, [finishedMatches, selectedLeagues]);

  const [selectedLeague, setSelectedLeague] = useState('');
  const [leagueQuery, setLeagueQuery] = useState('');
  const [marketKey, setMarketKey] = useState('corners');
  const [basis, setBasis] = useState('team');
  const [venue, setVenue] = useState('all');
  const [thresholds, setThresholds] = useState({});

  const activeLeague = leagues.includes(selectedLeague) ? selectedLeague : leagues[0] || '';
  const market = MATCH_BY_MATCH_MARKETS.find((item) => item.key === marketKey) || MATCH_BY_MATCH_MARKETS[0];
  const thresholdKey = `${basis}:${marketKey}`;
  const threshold = thresholds[thresholdKey] ?? (basis === 'match' ? MATCH_MARKET_THRESHOLDS[marketKey] : TEAM_MARKET_THRESHOLDS[marketKey]);
  const maxObserved = market.max * (basis === 'match' ? 1.7 : 1);
  const maxThreshold = Math.ceil(maxObserved);

  const visibleLeagues = useMemo(() => {
    const query = leagueQuery.trim().toLowerCase();
    if (!query) return leagues;
    return leagues.filter((league) => league.toLowerCase().includes(query));
  }, [leagues, leagueQuery]);
  const quickLeagues = QUICK_LEAGUES.filter((league) => leagues.includes(league));

  const matrix = useMemo(
    () => activeLeague
      ? getTeamMatrix(finishedMatches, activeLeague, marketKey, basis, basis === 'team' ? venue : 'all')
      : { gameweeks: [], rows: [] },
    [finishedMatches, activeLeague, marketKey, basis, venue]
  );

  const uniqueMatchCells = useMemo(() => {
    const cells = new Map();
    for (const row of matrix.rows) {
      for (const cell of Object.values(row.cells)) {
        if (cell?.matchId) cells.set(cell.matchId, cell);
      }
    }
    return [...cells.values()];
  }, [matrix]);

  const summaryStats = useMemo(() => {
    const values = basis === 'team'
      ? matrix.rows.flatMap((row) => Object.values(row.cells).map((cell) => cell?.value))
      : uniqueMatchCells.map((cell) => cell.value);
    return computeLineStats(values, threshold);
  }, [basis, matrix, uniqueMatchCells, threshold]);

  const proposals = useMemo(() => {
    if (!activeLeague) return [];
    if (basis === 'team') {
      const venueScope = venue === 'home' ? ' · tylko mecze domowe (H)' : venue === 'away' ? ' · tylko mecze wyjazdowe (A)' : '';
      return matrix.rows.map((row) => {
        const latest = getLatestMatrixCell(row);
        if (!latest) return null;
        return {
          key: row.team,
          label: `---> ${row.team.toUpperCase()} [${latest.homeTeam} vs ${latest.awayTeam}]`,
          scope: `własna linia ${row.team}${venueScope}`,
          stats: getMatrixRowStats(row, threshold),
          latestValue: latest.value
        };
      }).filter((item) => item && item.stats.total > 0)
        .sort((a, b) => b.stats.hitRate - a.stats.hitRate)
        .slice(0, 5);
    }

    return getPairingGroups(finishedMatches, activeLeague).map((group) => {
      const latest = group.matches[group.matches.length - 1];
      const values = group.matches.map((match) => getMatchTotalValue(match, marketKey));
      return {
        key: group.key,
        label: `---> ${latest.homeTeam.name} vs ${latest.awayTeam.name}`,
        scope: `mecz łącznie: ${latest.homeTeam.name} + ${latest.awayTeam.name}`,
        stats: computeLineStats(values, threshold),
        latestValue: getMatchTotalValue(latest, marketKey)
      };
    }).filter((item) => item.stats.total > 0)
      .sort((a, b) => b.stats.hitRate - a.stats.hitRate)
      .slice(0, 5);
  }, [basis, finishedMatches, activeLeague, matrix, marketKey, threshold, venue]);

  if (leagues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
        Brak lig z rzeczywistymi statystykami meczowymi dla wybranych filtrów.
      </div>
    );
  }

  const summaryScope = basis === 'match'
    ? 'Mecz łącznie — suma obu drużyn w każdym meczu'
    : `Osobno — własna linia drużyny${venue === 'home' ? ' · tylko H' : venue === 'away' ? ' · tylko A' : ''}`;
  const underRate = summaryStats.total > 0 ? 100 - summaryStats.hitRate : 0;

  return (
    <div>
      <section className="rounded-2xl border border-slate-800 bg-panel p-4">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">Matrix View</p>
        <h2 className="mt-1 text-xl font-black">{activeLeague}</h2>
        <p className="mt-2 text-sm text-slate-400">
          Drużyny × kolejki. Osobno oznacza własną linię drużyny; Łącznie oznacza sumę obu drużyn w danym meczu.
        </p>

        {quickLeagues.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {quickLeagues.map((league) => (
              <button
                key={league}
                type="button"
                onClick={() => setSelectedLeague(league)}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs ${
                  activeLeague === league ? 'border-emerald-400 bg-emerald-400 text-slate-950' : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-100'
                }`}
              >
                {league}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Szukaj ligi</span>
            <input
              type="search"
              value={leagueQuery}
              onChange={(event) => setLeagueQuery(event.target.value)}
              placeholder="Wpisz ligę, np. La Liga"
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-400"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Liga macierzy</span>
            <select
              value={activeLeague}
              onChange={(event) => setSelectedLeague(event.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400"
            >
              {visibleLeagues.map((league) => <option key={league} value={league}>{league}</option>)}
              {activeLeague && !visibleLeagues.includes(activeLeague) && <option value={activeLeague}>{activeLeague}</option>}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Wartość linii</span>
            <select
              value={basis}
              onChange={(event) => {
                const nextBasis = event.target.value;
                setBasis(nextBasis);
                if (nextBasis === 'match') setVenue('all');
              }}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400"
            >
              {MATCH_BY_MATCH_BASES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Mecze domowe / wyjazdowe</span>
            <select
              value={venue}
              onChange={(event) => setVenue(event.target.value)}
              disabled={basis === 'match'}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400 disabled:opacity-50"
            >
              {MATCH_BY_MATCH_VENUES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {MATCH_BY_MATCH_MARKETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setMarketKey(item.key)}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                marketKey === item.key ? 'bg-emerald-400 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Linia Over {formatThreshold(threshold)} {market.label} · {basis === 'match' ? 'obie drużyny' : 'własna drużyna'}
          </span>
          <input
            type="range"
            min="0"
            max={maxThreshold}
            step="0.5"
            value={threshold}
            onChange={(event) => setThresholds((previous) => ({
              ...previous,
              [thresholdKey]: Number(event.target.value)
            }))}
            className="mt-2 w-full accent-emerald-400"
          />
        </label>
      </section>

      <div className="mt-4 max-h-[640px] overflow-auto rounded-xl border border-slate-800">
        {matrix.gameweeks.length === 0 ? (
          <p className="p-8 text-center text-slate-400">Brak zakończonych meczów z statystykami dla tej ligi.</p>
        ) : (
          <table className="w-full border-collapse text-xs">
            <thead className="sticky top-0 z-20 bg-slate-900">
              <tr>
                <th className="sticky left-0 z-30 min-w-44 bg-slate-900 px-3 py-2 text-left font-sans text-slate-300">Drużyna</th>
                {matrix.gameweeks.map((gameweek) => (
                  <th key={gameweek} className="border-b border-r border-slate-800 px-2 py-2 text-center font-mono text-slate-400">GW{gameweek}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.rows.map((row) => (
                <tr key={row.team}>
                  <th className="sticky left-0 z-10 min-w-44 bg-slate-900 px-3 py-2 text-left font-sans font-semibold text-slate-100">{row.team}</th>
                  {matrix.gameweeks.map((gameweek) => {
                    const cell = row.cells[gameweek];
                    const value = cell?.value;
                    const title = cell
                      ? basis === 'match'
                        ? `${cell.homeTeam} vs ${cell.awayTeam} · mecz łącznie: ${cell.homeTeam} + ${cell.awayTeam}`
                        : `${cell.homeTeam} vs ${cell.awayTeam} · własna linia ${row.team} (${cell.venue})`
                      : undefined;
                    return (
                      <td
                        key={gameweek}
                        title={title}
                        className="border-b border-r border-slate-800 px-2 py-2 text-center font-mono"
                        style={getCellStyle(value, threshold, maxObserved)}
                      >
                        {hasValue(value) ? value : '–'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-slate-500">
        <span>Poniżej linii</span>
        <span className="h-2.5 w-24 rounded-sm bg-gradient-to-r from-slate-800 via-emerald-700 to-emerald-200" />
        <span>Wyraźnie powyżej linii</span>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-3">
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Zakres</p>
          <p className="mt-1 text-sm font-bold text-slate-200">{summaryScope}</p>
        </div>
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Średnia</p>
          <p className="mt-1 text-lg font-black text-slate-100">{summaryStats.average}</p>
        </div>
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Over {formatThreshold(threshold)} {market.label}</p>
          <p className="mt-1 text-lg font-black text-emerald-300">{summaryStats.hitRate}% ({summaryStats.hits}/{summaryStats.total})</p>
          <p className="text-xs text-slate-500">Under: {underRate}%</p>
        </div>
      </div>

      <section className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
        <h3 className="font-bold text-emerald-300">Proponowane zakłady</h3>
        <div className="mt-2 space-y-2 text-sm text-slate-300">
          {proposals.length === 0 && <p>Brak wystarczających danych dla tej linii.</p>}
          {proposals.map((proposal) => {
            const over = proposal.stats.hitRate;
            const under = 100 - over;
            const preferred = over >= under ? 'Over' : 'Under';
            return (
              <p key={proposal.key}>
                <strong>{proposal.label}</strong> — <strong>{preferred} {formatThreshold(threshold)} {market.label}</strong>
                {' '}({proposal.scope}): Over {over}%, Under {under}%, średnia {proposal.stats.average}, trafienia {proposal.stats.hits}/{proposal.stats.total}.
                {' '}Ostatni mecz w macierzy: {hasValue(proposal.latestValue) ? proposal.latestValue : '–'}.
              </p>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Opis statystyczny na podstawie historycznych meczów open-matchday; nie gwarantuje wyniku.
        </p>
      </section>
    </div>
  );
}
