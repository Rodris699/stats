export default function PlayersView({ players, demo }) {
  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">Zawodnicy</p>
        <h2 className="mt-1 text-2xl font-black">Statystyki zawodników</h2>
        <span className="mt-2 inline-block rounded-full bg-slate-800 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-400">
          {demo ? 'Demo — dane syntetyczne' : 'REAL — open-matchday'}
        </span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-panel">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3 text-left">Zawodnik</th>
              <th className="p-3 text-left">Drużyna</th>
              <th className="p-3 text-left">Pos</th>
              <th className="p-3 text-left">Rating</th>
              <th className="p-3 text-left">Minuty</th>
              <th className="p-3 text-left">Gole</th>
              <th className="p-3 text-left">Asysty</th>
              <th className="p-3 text-left">Strzały</th>
              <th className="p-3 text-left">Celne</th>
              <th className="p-3 text-left">Faule</th>
              <th className="p-3 text-left">Spalone</th>
              <th className="p-3 text-left">Kartki</th>
              <th className="p-3 text-left">GK saves</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player) => (
              <tr key={player.id || `${player.team}-${player.name}`} className="border-t border-slate-800">
                <td className="p-3 font-semibold">{player.name}</td>
                <td className="p-3 text-slate-400">{player.team}</td>
                <td className="p-3">{player.position}</td>
                <td className="p-3 text-emerald-300">{player.rating != null ? player.rating.toFixed(1) : '—'}</td>
                <td className="p-3">{player.minutes ?? '—'}</td>
                <td className="p-3">{player.goals ?? '—'}</td>
                <td className="p-3">{player.assists ?? '—'}</td>
                <td className="p-3">{player.shots ?? '—'}</td>
                <td className="p-3">{player.shotsOnTarget ?? '—'}</td>
                <td className="p-3">{player.fouls ?? '—'}</td>
                <td className="p-3">{player.offsides ?? '—'}</td>
                <td className="p-3">Y {player.yellowCards ?? 0} / R {player.redCards ?? 0}</td>
                <td className="p-3">{player.gkSaves ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
