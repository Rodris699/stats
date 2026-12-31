'use client';

import { CalendarDays, Search, SlidersHorizontal, Star, Users } from 'lucide-react';

const modes = [
  { id: 'teams', label: 'Drużyny' },
  { id: 'matchByMatch', label: 'Mecz po meczu' },
  { id: 'watchlist', label: 'Watchlista' }
];

export default function TopNav({ mode, onModeChange, filters, onFiltersChange, watchlistCount, onOpenFilters }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 font-black text-slate-950">T</div>
          <div>
            <p className="font-black tracking-tight">TeamTrends</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">All Team Trends</p>
          </div>
        </div>

        <nav className="order-3 flex w-full gap-1 rounded-xl bg-slate-900 p-1 sm:order-none sm:w-auto">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onModeChange(item.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition sm:flex-none ${
                mode === item.id ? 'bg-emerald-400 text-slate-950' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.id === 'teams' && <Users size={15} />}
              {item.id === 'matchByMatch' && <CalendarDays size={15} />}
              {item.id === 'watchlist' && <Star size={15} />}
              {item.label}
              {item.id === 'watchlist' && watchlistCount > 0 && (
                <span className="rounded-full bg-slate-950/20 px-1.5 text-xs">{watchlistCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex flex-1 items-center gap-2 sm:flex-none">
          <label className="relative min-w-0 flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              value={filters.search}
              onChange={(event) => onFiltersChange({ search: event.target.value })}
              placeholder="Drużyna, liga lub mecz"
              className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-400"
            />
          </label>
          <select
            value={filters.timeWindow ?? 'max'}
            onChange={(event) => onFiltersChange({
              timeWindow: event.target.value === 'max' ? null : Number(event.target.value)
            })}
            className="rounded-xl border border-slate-800 bg-slate-900 px-2 py-2 text-sm outline-none focus:border-emerald-400"
          >
            <option value={24}>24h</option>
            <option value={48}>48h</option>
            <option value={168}>Tydzień</option>
            <option value="max">Maksymalny</option>
          </select>
          <button
            type="button"
            onClick={onOpenFilters}
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 lg:hidden"
            aria-label="Otwórz filtry"
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
