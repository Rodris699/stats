'use client';

import { X } from 'lucide-react';
import { BOOKMAKERS, FEED_PROVIDERS, MARKETS } from '@/lib/mock-data.js';

const inputClass = 'w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-emerald-400 disabled:opacity-50';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500';

export default function FilterSidebar({
  filters,
  onFiltersChange,
  onClose,
  presets,
  onSavePreset,
  onLoadPreset,
  canSavePresets,
  canFullFilters
}) {
  const toggleMarket = (key) => {
    const markets = filters.markets.includes(key)
      ? filters.markets.filter((item) => item !== key)
      : [...filters.markets, key];
    onFiltersChange({ markets });
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-panel p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-bold">Filtry trendów</h2>
          <p className="text-xs text-slate-500">Zakres, rynek i jakość sygnału</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800" aria-label="Zamknij filtry">
            <X size={18} />
          </button>
        )}
      </div>

      <fieldset disabled={!canFullFilters} className="space-y-5 disabled:opacity-60">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onFiltersChange({ markets: ['btts'], sortBy: 'hitRate' })}
            className="flex-1 rounded-lg bg-emerald-400 px-3 py-2 text-sm font-bold text-slate-950"
          >
            Tylko BTTS %
          </button>
          <button
            type="button"
            onClick={() => onFiltersChange({ markets: [] })}
            className="flex-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300"
          >
            Wszystkie rynki
          </button>
        </div>
        <section>
          <p className={labelClass}>Rynki</p>
          <div className="grid grid-cols-2 gap-2">
            {MARKETS.map((market) => (
              <label key={market.key} className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={filters.markets.includes(market.key)}
                  onChange={() => toggleMarket(market.key)}
                  className="accent-emerald-400"
                />
                {market.label}
              </label>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Zakres</span>
            <select value={filters.scope} onChange={(event) => onFiltersChange({ scope: event.target.value })} className={inputClass}>
              <option value="all">Wszystkie</option>
              <option value="match">Match total</option>
              <option value="team">Team total</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Okres</span>
            <select value={filters.period} onChange={(event) => onFiltersChange({ period: event.target.value })} className={inputClass}>
              <option value="all">Wszystkie</option>
              <option value="full">Full time</option>
              <option value="half">1st half</option>
            </select>
          </label>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Rozgrywki</span>
            <select
              value={filters.leagueMode}
              onChange={(event) => onFiltersChange({ leagueMode: event.target.value })}
              className={inputClass}
            >
              <option value="all">Wszystkie</option>
              <option value="same">Ta sama liga</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>H / A</span>
            <select value={filters.venueSide} onChange={(event) => onFiltersChange({ venueSide: event.target.value })} className={inputClass}>
              <option value="all">Wszystkie</option>
              <option value="H">Tylko H</option>
              <option value="A">Tylko A</option>
              <option value="Mixed">Mieszane</option>
            </select>
          </label>
        </section>
        {filters.leagueMode === 'same' && (
          <p className="text-xs text-emerald-400">
            {filters.activeTeamLeague ? `Liga: ${filters.activeTeamLeague}` : 'Wpisz nazwę drużyny w wyszukiwarce.'}
          </p>
        )}

        <section className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Min. hit rate %</span>
            <input type="number" min="0" max="100" value={filters.minHitRate} onChange={(event) => onFiltersChange({ minHitRate: Number(event.target.value) })} className={inputClass} />
          </label>
          <label>
            <span className={labelClass}>Min. trafień</span>
            <input type="number" min="0" value={filters.minHits} onChange={(event) => onFiltersChange({ minHits: Number(event.target.value) })} className={inputClass} />
          </label>
          <label>
            <span className={labelClass}>Min. kurs</span>
            <input type="number" min="1" step="0.01" value={filters.minOdds} onChange={(event) => onFiltersChange({ minOdds: Number(event.target.value) })} className={inputClass} />
          </label>
          <label>
            <span className={labelClass}>Min. hit rywala %</span>
            <input type="number" min="0" max="100" value={filters.minOpponentHitRate} onChange={(event) => onFiltersChange({ minOpponentHitRate: Number(event.target.value) })} className={inputClass} />
          </label>
          <label className="col-span-2">
            <span className={labelClass}>Min. trafień H2H</span>
            <input type="number" min="0" value={filters.minH2hHits} onChange={(event) => onFiltersChange({ minH2hHits: Number(event.target.value) })} className={inputClass} />
          </label>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Bukmacher</span>
            <select value={filters.bookmaker} onChange={(event) => onFiltersChange({ bookmaker: event.target.value })} className={inputClass}>
              <option value="all">Wszyscy</option>
              {[...BOOKMAKERS, 'football-data.org'].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Feed kursowy</span>
            <select value={filters.feedProvider} onChange={(event) => onFiltersChange({ feedProvider: event.target.value })} className={inputClass}>
              <option value="all">Wszystkie</option>
              {FEED_PROVIDERS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </section>

        <label className="block">
          <span className={labelClass}>Sortowanie</span>
          <select value={filters.sortBy} onChange={(event) => onFiltersChange({ sortBy: event.target.value })} className={inputClass}>
            <option value="hitRate">Najwyższy hit rate</option>
            <option value="value">Value względem modelu</option>
            <option value="odds">Najwyższy kurs</option>
            <option value="kickoff">Najbliższy kickoff</option>
            <option value="average">Najwyższa średnia</option>
          </select>
        </label>
      </fieldset>

      {!canFullFilters && (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
          Pełne filtry są dostępne w planie Rozszerzony lub Pro.
        </p>
      )}

      {canSavePresets && (
        <section className="mt-5 border-t border-slate-800 pt-4">
          <p className={labelClass}>Presety</p>
          <div className="flex gap-2">
            <button type="button" onClick={onSavePreset} className="flex-1 rounded-lg bg-emerald-400 px-3 py-2 text-sm font-bold text-slate-950">
              Zapisz preset
            </button>
            <select onChange={(event) => onLoadPreset(event.target.value)} className={inputClass} defaultValue="">
              <option value="">Wczytaj</option>
              {presets.map((preset) => <option key={preset.name} value={preset.name}>{preset.name}</option>)}
            </select>
          </div>
        </section>
      )}
    </div>
  );
}
