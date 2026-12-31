'use client';

import { ArrowDownRight, ArrowUpRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { canAccess } from '@/lib/access.js';
import { formatKickoff, formatMarketLabel } from '@/lib/trends.js';

function Crest({ short, color }) {
  return (
    <div
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-xs font-black"
      style={{ backgroundColor: `${color}22`, borderColor: `${color}66`, color }}
    >
      {short}
    </div>
  );
}

function AverageCompare({ label, leagueAverage, allowedAverage }) {
  return (
    <div className="rounded-lg bg-slate-900/70 p-2">
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xs text-slate-300">
        Liga <span className="font-bold text-slate-100">{leagueAverage}</span>
        <span className="mx-1 text-slate-600">/</span>
        Rywal <span className="font-bold text-slate-100">{allowedAverage}</span>
      </p>
    </div>
  );
}

export default function TrendCard({ trend, onOpen, onToggleWatchlist, isWatchlisted, plan }) {
  const showFairOdds = canAccess(plan, 'fairOdds');
  const scopeLabel = trend.scope === 'match' ? 'Match total' : 'Team total';
  const periodLabel = trend.period === 'full' ? 'Full time' : '1st half';

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(trend)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onOpen(trend);
      }}
      className="cursor-pointer rounded-2xl border border-slate-800 bg-panel p-4 transition hover:border-emerald-400/60 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Crest short={trend.teamShort} color={trend.teamColor} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-bold text-slate-100">{trend.teamName}</h3>
              {trend.momentumSupports ? (
                <ArrowUpRight className="shrink-0 text-emerald-400" size={18} />
              ) : (
                <ArrowDownRight className="shrink-0 text-red-400" size={18} />
              )}
            </div>
            <p className="truncate text-xs text-slate-500">{trend.league}{trend.matchday ? ` · Kolejka ${trend.matchday}` : ''}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-300">
            {trend.venueSide}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${trend.source === 'football-data.org' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
            {trend.source === 'football-data.org' ? 'REAL' : 'DEMO'}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
          {formatMarketLabel(trend)}
        </span>
        <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{scopeLabel}</span>
        <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{periodLabel}</span>
      </div>

      <p className="mt-3 text-sm text-slate-400">
        <span className="font-semibold text-slate-200">{trend.homeTeam}</span> vs{' '}
        <span className="font-semibold text-slate-200">{trend.awayTeam}</span>
        <span className="mx-2 text-slate-600">·</span>
        {formatKickoff(trend.kickoff)}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Trafienia</p>
          <p className="mt-1 text-lg font-black text-slate-100">{trend.hits}/{trend.total}</p>
        </div>
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Hit rate</p>
          <p className={`mt-1 text-lg font-black ${trend.hitRate >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend.hitRate}%
          </p>
        </div>
        <div className="rounded-xl bg-slate-900 p-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Średnia</p>
          <p className="mt-1 text-lg font-black text-slate-100">{trend.average}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-slate-900/70 p-2">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">H2H</p>
          <p className="mt-1 font-bold text-slate-200">{trend.h2hHits}/{trend.h2hTotal}</p>
        </div>
        <div className="rounded-lg bg-slate-900/70 p-2">
          <p className="text-[10px] uppercase tracking-wide text-slate-500">Następny rywal</p>
          <p className="mt-1 font-bold text-slate-200">{trend.nextOpponentHitRate}%</p>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <AverageCompare label="All" leagueAverage={trend.leagueAverage.all} allowedAverage={trend.allowedAverage.all} />
        <AverageCompare label="Home" leagueAverage={trend.leagueAverage.home} allowedAverage={trend.allowedAverage.home} />
        <AverageCompare label="Away" leagueAverage={trend.leagueAverage.away} allowedAverage={trend.allowedAverage.away} />
      </div>

      <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
        trend.momentumSupports ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'
      }`}>
        {trend.momentumSupports ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
        {trend.momentumSupports ? 'Impet wspiera typ' : 'Impet działa przeciw typowi'}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
        {trend.bestOdds > 0 ? (
          <>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Najlepszy kurs</p>
              <p className="text-xl font-black text-emerald-400">{trend.bestOdds.toFixed(2)}</p>
              <p className="text-[10px] text-slate-500">{trend.bookmaker} · {trend.feedProvider}</p>
            </div>
            {showFairOdds && (
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wide text-slate-500">Fair / value</p>
                <p className="text-sm font-bold text-slate-200">{trend.fairOdds.toFixed(2)}</p>
                <p className={`text-xs font-bold ${trend.valuePercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {trend.valuePercent >= 0 ? '+' : ''}{trend.valuePercent}%
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-400">Brak kursu w feedzie</p>
        )}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleWatchlist(trend.id);
          }}
          className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:border-emerald-400 hover:text-emerald-300"
          aria-label={isWatchlisted ? 'Usuń z watchlisty' : 'Dodaj do watchlisty'}
        >
          {isWatchlisted ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>
    </article>
  );
}
