# TeamTrends — All Team Trends

Nowoczesna aplikacja web do analizy serii statystycznych drużyn przed nadchodzącymi meczami. Frontend: Next.js, React, Tailwind CSS i wirtualizacja listy. Dane pochodzą wyłącznie z rzeczywistych plików open-matchday i są odniesione do **31.12.2026**.

## Funkcje

- Ciemny, analityczny interfejs w palecie Tree House Brown, Tender Rose Gold i Cinnamon Sand
- Przełączniki **Drużyny / Mecz po meczu / Watchlista**
- Filtr wielokrotnego wyboru lig z wyszukiwarką nazw oraz wyszukiwarka drużyn, lig i meczów z dedupe meczu
- Okna czasowe 24h / 48h / tydzień / maksimum (cały sezon)
- Karty trendów z hit rate, średnią, H2H, momentum, kursem i watchlistą
- Osobne domyślne progi dla `Team total` i `Match total`, zgodne ze skalą statystyki
- Widok **Mecz po meczu** dla lig z rzeczywistymi statystykami: macierz Drużyny × kolejki, wybór lig w tym La Liga, tryby osobno / łącznie oraz filtry domowe / wyjazdowe
- Suwak progu linii, średnia i procent skuteczności oraz proponowane zakłady z jednoznacznym zakresem: własna linia drużyny albo mecz łącznie obu drużyn
- Panel meczu z historią mecz po meczu
- Zapisywane presety filtrów
- Responsive design z drawerem filtrów na mobile
- Wirtualizacja listy dla tysięcy rekordów

## Uruchomienie

```bash
npm install
npm run dev
```

Otwórz `http://localhost:3000`.

## Testy i build

```bash
npm test
NEXT_PUBLIC_BASE_PATH=/stats npm run build
```

Konfiguracja `output: 'export'` generuje statyczny build w katalogu `out`.

## GitHub Pages

Workflow `.github/workflows/pages.yml` pobiera dane, buduje statyczny export z `basePath: /stats` i publikuje katalog `out` przez GitHub Actions. W **Settings → Pages → Source** wybierz **GitHub Actions**.

## open-matchday

Workflow pobiera dane CSV z [open-matchday](https://github.com/oladeeayo/open-matchday) bez klucza API i zapisuje publiczny JSON w `public/data/open-matchday.json`. Źródło obejmuje wyniki, nadchodzące fixtures, rzuty rożne, kartki, faule, strzały, strzały celne, offsides, interwencje bramkarskie i dostępne kursy. Puste pola CSV oznaczają brak danych, nie zero. Statystyki obejmują pełną dostępną historię sezonu, a panel meczu pokazuje do 20 ostatnich spotkań. Widok Mecz po meczu pokazuje tylko ligi i rynki, dla których istnieją rzeczywiste statystyki. Zdublowane nazwy lig, np. Ligue 1, są rozdzielane po kraju, aby nie mieszać drużyn z różnych rozgrywek.

## Podpięcie zewnętrznego feedu

Domyślnie aplikacja korzysta z `public/data/open-matchday.json`. Opcjonalnie można ustawić `NEXT_PUBLIC_STATS_FEED_URL`, jeśli zewnętrzny feed zwraca gotową listę trendów.

## Dane

Aplikacja nie jest źródłem live statystyk ani kursów i nie stanowi porady typu bettingowego. Proponowane zakłady są wyłącznie opisem historycznych statystyk.
