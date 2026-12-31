'use client';

import { useEffect, useMemo, useState } from 'react';
import TopNav from './TopNav.js';
import FilterSidebar from './FilterSidebar.js';
import TrendFeed from './TrendFeed.js';
import MatchDetailModal from './MatchDetailModal.js';
import AccessPlans from './AccessPlans.js';
import HelpSection from './HelpSection.js';
import PlayersView from './PlayersView.js';
import { fetchMatchDetail, fetchPlayers, fetchTrends } from '@/lib/api.js';
import { canAccess } from '@/lib/access.js';
import { DEFAULT_FILTERS, filterTrends, sortTrends } from '@/lib/trends.js';

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export default function TrendsApp() {
  const [trends, setTrends] = useState([]);
  const [players, setPlayers] = useState([]);
  const [playersDemo, setPlayersDemo] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('teams');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [plan, setPlan] = useState('pro');
  const [watchlist, setWatchlist] = useState([]);
  const [presets, setPresets] = useState([]);
  const [selectedTrend, setSelectedTrend] = useState(null);
  const [matchDetail, setMatchDetail] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchTrends(), fetchPlayers()])
      .then(([trendData, playerData]) => {
        if (active) {
          setTrends(trendData);
          setPlayers(playerData.items);
          setPlayersDemo(playerData.demo);
        }
      })
      .catch((feedError) => {
        if (active) setError(feedError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setWatchlist(readStorage('team-trends-watchlist', []));
    setPresets(readStorage('team-trends-presets', []));
  }, []);

  const updateFilters = (patch) => {
    setFilters((previous) => {
      const next = { ...previous, ...patch };
      if (Object.prototype.hasOwnProperty.call(patch, 'search')) {
        const query = patch.search.trim().toLowerCase();
        const match = trends.find((trend) => trend.teamName.toLowerCase() === query);
        next.activeTeamLeague = match ? match.league : null;
      }
      return next;
    });
  };

  const filteredTrends = useMemo(
    () => sortTrends(filterTrends(trends, filters), filters.sortBy),
    [trends, filters]
  );

  const visibleTrends = useMemo(() => {
    if (mode === 'watchlist') {
      return filteredTrends.filter((trend) => watchlist.includes(trend.id));
    }
    if (plan === 'free') {
      return filteredTrends.slice(0, 5);
    }
    return filteredTrends;
  }, [filteredTrends, mode, watchlist, plan]);

  const hasRealTrends = trends.some((trend) => !trend.demo);
  const bttsOnly = filters.markets.length === 1 && filters.markets[0] === 'btts';
  const bttsHitRate = useMemo(() => {
    if (!bttsOnly || filteredTrends.length === 0) return 0;
    const hits = filteredTrends.reduce((sum, trend) => sum + trend.hits, 0);
    const total = filteredTrends.reduce((sum, trend) => sum + trend.total, 0);
    return total > 0 ? Math.round((hits / total) * 100) : 0;
  }, [bttsOnly, filteredTrends]);

  const toggleWatchlist = (id) => {
    const next = watchlist.includes(id)
      ? watchlist.filter((item) => item !== id)
      : [...watchlist, id];
    setWatchlist(next);
    localStorage.setItem('team-trends-watchlist', JSON.stringify(next));
  };

  const savePreset = () => {
    if (!canAccess(plan, 'savedPresets')) return;
    const next = [...presets, { name: `Preset ${presets.length + 1}`, filters }];
    setPresets(next);
    localStorage.setItem('team-trends-presets', JSON.stringify(next));
  };

  const loadPreset = (name) => {
    const preset = presets.find((item) => item.name === name);
    if (preset) setFilters({ ...DEFAULT_FILTERS, ...preset.filters });
  };

  const openMatch = async (trend) => {
    setSelectedTrend(trend);
    setMatchDetail(null);
    const detail = await fetchMatchDetail(trend);
    setMatchDetail(detail);
  };

  const closeMatch = () => {
    setSelectedTrend(null);
    setMatchDetail(null);
  };

  const filterProps = {
    filters,
    onFiltersChange: updateFilters,
    presets,
    onSavePreset: savePreset,
    onLoadPreset: loadPreset,
    canSavePresets: canAccess(plan, 'savedPresets'),
    canFullFilters: canAccess(plan, 'fullFilters')
  };

  return (
    <div className="min-h-screen bg-ink text-slate-100">
      <TopNav
        mode={mode}
        onModeChange={setMode}
        filters={filters}
        onFiltersChange={updateFilters}
        watchlistCount={watchlist.length}
        onOpenFilters={() => setMobileFiltersOpen(true)}
      />

      <div className="mx-auto flex max-w-[1500px] gap-6 px-4 py-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-24">
            <FilterSidebar {...filterProps} />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">All Team Trends</p>
              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Analiza serii drużyn przed meczami</h1>
              <p className="mt-2 text-sm text-slate-400">
                Dane odniesione do 31.12.2026 · pełny sezon · {hasRealTrends ? 'REAL: open-matchday · DEMO: mock dla brakujących danych' : 'DEMO: dane mock'}
              </p>
              {bttsOnly && (
                <p className="mt-2 text-sm font-bold text-emerald-300">BTTS hit rate: {bttsHitRate}%</p>
              )}
            </div>
            <div className="text-right text-sm text-slate-400">
              <p className="font-bold text-slate-200">{visibleTrends.length} trendów</p>
              <p>Plan: {plan === 'pro' ? 'Pro' : plan === 'extended' ? 'Rozszerzony' : 'Darmowy'}</p>
            </div>
          </div>

          {loading && <p className="rounded-2xl border border-slate-800 bg-panel p-8 text-center text-slate-400">Ładowanie trendów…</p>}
          {error && <p className="rounded-2xl border border-red-500/40 bg-red-500/10 p-8 text-center text-red-300">Błąd feeda: {error}</p>}

          {!loading && !error && mode === 'teams' && (
            <>
              {plan === 'free' && (
                <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                  Plan Darmowy pokazuje ograniczoną liczbę 5 topowych trendów.
                </p>
              )}
              <TrendFeed
                trends={visibleTrends}
                onOpen={openMatch}
                onToggleWatchlist={toggleWatchlist}
                watchlist={watchlist}
                plan={plan}
              />
            </>
          )}

          {!loading && !error && mode === 'watchlist' && (
            <TrendFeed
              trends={visibleTrends}
              onOpen={openMatch}
              onToggleWatchlist={toggleWatchlist}
              watchlist={watchlist}
              plan={plan}
            />
          )}

          {!loading && !error && mode === 'players' && <PlayersView players={players} demo={playersDemo} />}

          <AccessPlans plan={plan} onPlanChange={setPlan} />
          <HelpSection />
        </main>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/70" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-ink p-4">
            <FilterSidebar {...filterProps} onClose={() => setMobileFiltersOpen(false)} />
          </div>
        </div>
      )}

      {selectedTrend && (
        <MatchDetailModal trend={selectedTrend} detail={matchDetail} onClose={closeMatch} />
      )}
    </div>
  );
}
