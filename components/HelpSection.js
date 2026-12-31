const helpItems = [
  {
    title: 'Match total vs Team total',
    text: 'Match total sumuje statystyki obu drużyn. Team total dotyczy wyłącznie drużyny wskazanej na karcie.'
  },
  {
    title: 'Full time vs 1st half',
    text: 'Full time obejmuje cały mecz. 1st half obejmuje wyłącznie pierwszą połowę, bez doliczonego czasu.'
  },
  {
    title: 'Hit rate i ułamek trafień',
    text: '7/10 oznacza 7 trafionych progów z 10 analizowanych meczów. Hit rate to 70%.'
  },
  {
    title: 'H2H i następny rywal',
    text: 'H2H pokazuje historię bezpośrednich spotkań. „Następny rywal” pokazuje, jak często ten sam próg padał z kolejnym przeciwnikiem.'
  },
  {
    title: 'Fair odds i value',
    text: 'Fair odds to kurs modelowy. Value pokazuje, o ile najlepszy dostępny kurs jest lepszy lub gorszy od modelu.'
  },
  {
    title: 'Zasady rozliczeniowe',
    text: 'Przykład: Corners Over 9.5 przy Match total liczy łączną liczbę rzutów rożnych obu drużyn. Przy Team total liczy się tylko drużyna wskazana na karcie.'
  }
];

export default function HelpSection() {
  return (
    <section className="mt-10">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">Podstawy</p>
        <h2 className="mt-1 text-2xl font-black">Jak czytać kartę trendu</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {helpItems.map((item) => (
          <article key={item.title} className="rounded-2xl border border-slate-800 bg-panel p-4">
            <h3 className="font-bold text-slate-100">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
