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
            <p className="mt-2 text-sm font-semibold text-emerald-300">{formatMarketLabel(trend)} · {trend.scope === 'match' ? 'Match total' : 'Team total'} · {trend.period === 'full' ? 'Full time' : '1st half'}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:bg-slate-800" aria-label="Zamknij">
            <X size={20} />
          </button>
        </div>

        {!detail ? (
          <p className="py-10 text-center text-slate-400">Ładowanie szczegółów…</p>
        ) : (
          <div className="mt-6 space-y-6">
            {!detail.history?.length && !detail.squad?.length && !detail.referee && (
              <p className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
                Feed football-data.org nie dostarcza dodatkowych statystyk dla tego trendu.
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

            {detail.squad?.length > 0 && (
              <section>
                <h3 className="mb-3 font-bold">Skład i statystyki zawodników</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-900 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3 text-left">Zawodnik</th>
                        <th className="p-3 text-left">Pos</th>
                        <th className="p-3 text-left">Rating</th>
                        <th className="p-3 text-left">Strzały</th>
                        <th className="p-3 text-left">Celne</th>
                        <th className="p-3 text-left">Faule</th>
                        <th className="p-3 text-left">Spalone</th>
                        <th className="p-3 text-left">Kartki</th>
                        <th className="p-3 text-left">GK saves</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.squad.map((player) => (
                        <tr key={player.id} className="border-t border-slate-800">
                          <td className="p-3 font-semibold">{player.name}</td>
                          <td className="p-3">{player.position}</td>
                          <td className="p-3 text-emerald-300">{player.rating.toFixed(1)}</td>
                          <td className="p-3">{player.shots}</td>
                          <td className="p-3">{player.shotsOnTarget}</td>
                          <td className="p-3">{player.fouls}</td>
                          <td className="p-3">{player.offsides}</td>
                          <td className="p-3">Y {player.yellowCards} / R {player.redCards}</td>
                          <td className="p-3">{player.gkSaves}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {detail.referee && (
              <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="font-bold">Statystyki sędziego · {detail.referee.name}</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div><p className="text-xs text-slate-500">Kartki / mecz</p><p className="font-bold">{detail.referee.cardsPerMatch}</p></div>
                  <div><p className="text-xs text-slate-500">Faule / mecz</p><p className="font-bold">{detail.referee.foulsPerMatch}</p></div>
                  <div><p className="text-xs text-slate-500">Spalone / mecz</p><p className="font-bold">{detail.referee.offsidesPerMatch}</p></div>
                  <div><p className="text-xs text-slate-500">Rzuty karne / mecz</p><p className="font-bold">{detail.referee.penaltiesPerMatch}</p></div>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
