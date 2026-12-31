'use client';

import { X } from 'lucide-react';
import { formatKickoff, formatMarketLabel } from '@/lib/trends.js';

export default function MatchDetailModal({ trend, detail, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-700 bg-panel p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">Szczegóły meczu</p>
            <h2 className="mt-1 text-xl font-black">{trend.homeTeam} vs {trend.awayTeam}</h2>
            <p className="mt-1 text-sm text-slate-400">{formatKickoff(trend.kickoff)} · {trend.venue}</p>
            <p className="mt-2 text-sm font-semibold text-emerald-300">
              {formatMarketLabel(trend)} · {trend.scope === 'match' ? 'Match total' : 'Team total'} · {trend.period === 'full' ? 'Full time' : '1st half'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:bg-slate-800" aria-label="Zamknij">
            <X size={20} />
          </button>
        </div>

        {!detail ? (
          <p className="py-10 text-center text-slate-400">Ładowanie szczegółów…</p>
        ) : (
          <div className="mt-6 space-y-6">
            {!detail.history?.length && (
              <p className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
                open-matchday nie dostarcza dodatkowej historii dla tego trendu.
              </p>
            )}

            {detail.history?.length > 0 && (
              <section>
                <h3 className="mb-3 font-bold">Historia mecz po meczu</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-900 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3 text-left">Data</th>
                        <th className="p-3 text-left">Rywal</th>
                        <th className="p-3 text-left">Wynik</th>
                        <th className="p-3 text-left">Wartość</th>
                        <th className="p-3 text-left">Próg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.history.map((match) => (
                        <tr key={match.id} className="border-t border-slate-800">
                          <td className="p-3 text-slate-400">{formatKickoff(match.date)}</td>
                          <td className="p-3">{match.opponent}</td>
                          <td className="p-3 font-bold">{match.result}</td>
                          <td className="p-3">{match.value}</td>
                          <td className="p-3">
                            <span className={`rounded-full px-2 py-1 text-xs font-bold ${match.hit ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'}`}>
                              {match.hit ? 'Tak' : 'Nie'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
