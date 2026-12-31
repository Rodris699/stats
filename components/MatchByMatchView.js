'use client';

import { useMemo, useState } from 'react';
import { MARKET_THRESHOLDS } from '@/lib/open-matchday.js';
import {
  MATCH_BY_MATCH_MARKETS,
  MATCH_BY_MATCH_MODES,
  computeLineStats,
  getMatchByMatchLeagues,
  getMatchModeValues,
  getMatchSideValues,
  getMatchdayGroups,
  isFinishedMatch
} from '@/lib/match-by-match.js';

const hasValue = (value) => typeof value === 'number' && Number.isFinite(value);
const formatThreshold = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);
const formatDate = (isoDate) => new Intl.DateTimeFormat('pl-PL', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC'
}).format(new Date(isoDate));

function ValueBadge({ value, threshold, label }) {
  const hit = hasValue(value) && value >= threshold;
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-black ${
      !hasValue(value) ? 'bg-slate-800 text-slate-500' : hit ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'
    }`}>
      {label && <span className="text-[10px] font-bold uppercase">{label}</span>}
      {hasValue(value) ? value : '–'}
    </span>
  );
}

export default function MatchByMatchView({ matches, selectedLeagues = [] }) {
  const finishedMatches = useMemo(() => matches.filter(isFinishedMatch), [matches]);
  const leagues = useMemo(() => {
    const all = getMatchByMatchLeagues(finishedMatches);
    if (selectedLeagues.length === 0) return all;
    return all.filter((league) => selectedLeagues.includes(league));
  }, [finishedMatches, selectedLeagues]);

  const [selectedLeague, setSelectedLeague] = useState('');
  const [marketKey, setMarketKey] = useState('corners');
  const [mode, setMode] = useState('total');
  const [thresholds, setThresholds] = useState(() => Object.fromEntries(
    MATCH_BY_MATCH_MARKETS.map((market) => [market.key, MARKET_THRESHOLDS[market.key]])
  ));

  const activeLeague = leagues.includes(selectedLeague) ? selectedLeague : leagues[0] || '';
  const market = MATCH_BY_MATCH_MARKETS.find((item) => item.key === marketKey) || MATCH_BY_MATCH_MARKETS[0];
  const modeConfig = MATCH_BY_MATCH_MODES.find((item) => item.key === mode) || MATCH_BY_MATCH_MODES[2];
  const threshold = thresholds[marketKey];

  const groups = useMemo(
    () => activeLeague ? getMatchdayGroups(finishedMatches, activeLeague) : [],
    [finishedMatches, activeLeague]
  );
  const leagueMatches = useMemo(() => groups.flatMap((group) => group.matches), [groups]);
  const sideValues = useMemo(
    () => leagueMatches.map((match) => getMatchSideValues(match, marketKey)),
    [leagueMatches, marketKey]
  );
  const stats = useMemo(() => {
    if (mode === 'separate') return null;
    const values = leagueMatches.flatMap((match) => getMatchModeValues(match, marketKey, mode));
    return computeLineStats(values, threshold);
  }, [leagueMatches, marketKey, mode, threshold]);
  const homeStats = useMemo(
    () => computeLineStats(sideValues.map((values) => values.home), threshold),
    [sideValues, threshold]
  );
  const awayStats = useMemo(
    () => computeLineStats(sideValues.map((values) => values.away), threshold),
    [sideValues, threshold]
  );

  if (leagues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
        Brak lig z rzeczywistymi statystykami meczowymi dla wybranych filtrów.
      </div>
    );
  }

  const summaryItems = mode === 'separate'
    ? [{ label: 'Domowi (H)', stats: homeStats }, { label: 'Wyjazdowi (A)', stats: awayStats }]
    : [{ label: modeConfig.label, stats }];

  const renderMatchCell = (match) => {
    const values = getMatchSideValues(match, marketKey);
    return (
      <div key={match.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
        <p className="text-[10px] uppercase tracking-wide text-slate-500">{formatDate(match.utcDate)}</p>
        <p className="mt-1 truncate text-xs font-semibold text-slate-200">
          {match.homeTeam.name} vs {match.awayTeam.name}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {mode === 'separate' ? (
            <>
              <ValueBadge label="H" value={values.home} threshold={threshold} />
              <ValueBadge label="A" value={values.away} threshold={threshold} />
            </>
          ) : (
            <ValueBadge value={getMatchModeValues(match, marketKey, mode)[0]} threshold={threshold} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <section className="rounded-2xl border border-slate-800 bg-panel p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Liga</span>
            <select
              value={activeLeague}
              onChange={(event) => setSelectedLeague(event.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400"
            >
              {leagues.map((league) => <option key={league} value={league}>{league}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Tryb</span>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400"
            >
              {MATCH_BY_MATCH_MODES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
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
            Próg linii: Over {formatThreshold(threshold)} {market.label}
          </span>
          <input
            type="range"
            min="0"
            max="40"
            step="0.5"
            value={threshold}
            onChange={(event) => setThresholds((previous) => ({
              ...previous,
              [marketKey]: Number(event.target.value)
            }))}
            className="mt-2 w-full accent-emerald-400"
          />
        </label>
      </section>

      <div className="mt-4 max-h-[65vh] space-y-4 overflow-y-auto pr-1">
        {groups.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
            Brak zakończonych meczów z statystykami dla tej ligi.
          </p>
        )}
        {groups.map((group) => (
          <section key={group.matchday ?? 'without-matchday'}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200">Kolejka {group.matchday ?? '—'}</h3>
              <span className="text-xs text-slate-500">Meczów: {group.matches.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {group.matches.map(renderMatchCell)}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {summaryItems.map((item) => (
          <div key={item.label} className="rounded-xl bg-slate-900 p-3">
            <p className="text-[10px] uppercase tracking-wide text-slate-500">{item.label}</p>
            <p className="mt-1 text-lg font-black text-slate-100">Średnia: {item.stats.average}</p>
            <p className={`mt-1 text-sm font-bold ${item.stats.hitRate >= 50 ? 'text-emerald-300' : 'text-red-300'}`}>
              Over {formatThreshold(threshold)}: {item.stats.hitRate}% ({item.stats.hits}/{item.stats.total})
            </p>
          </div>
        ))}
      </div>

      <section className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
        <h3 className="font-bold text-emerald-300">Proponowane zakłady</h3>
        <div className="mt-2 space-y-2 text-sm text-slate-300">
          {summaryItems.map((item) => {
            const over = item.stats.hitRate;
            const under = 100 - over;
            const preferred = over >= under ? 'Over' : 'Under';
            return (
              <p key={item.label}>
                <strong>{item.label}:</strong>{' '}
                {item.stats.total > 0 ? (
                  <>
                    statystycznie częściej wypada <strong>{preferred} {formatThreshold(threshold)}</strong> {market.label}
                    {' '}(Over {over}%, Under {under}%, średnia {item.stats.average}).
                  </>
                ) : 'brak wystarczających danych.'}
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
