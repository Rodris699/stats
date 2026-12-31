# TeamTrends — All Team Trends

Nowoczesna aplikacja web do analizy serii statystycznych drużyn przed nadchodzącymi meczami. Frontend: Next.js, React, Tailwind CSS i wirtualizacja listy. Dane startowe pochodzą z mock API odniesionego do **31.12.2026**.

## Funkcje

- Ciemny, analityczny interfejs w palecie Tree House Brown, Tender Rose Gold i Cinnamon Sand
- Realne gole/BTTS z football-data.org przez cały sezon oraz wyraźnie oznaczone demo mock dla pozostałych rynków i zawodników
- Układ dwukolumnowy z filtrem po lewej i strumieniem kart po prawej
- Przełączniki Drużyny / Zawodnicy / Watchlista
- Filtry rynków, zakresu, okresu, ligi, H/A, jakości sygnału, bukmacherów i feedów kursowych
- Okna czasowe 24h / 48h / tydzień / maksimum (cały sezon)
- Karty trendów z hit rate, średnią, H2H, momentum, kursem i watchlistą
- Panel meczu z historią mecz po meczu, składem i statystykami sędziego
- Plany Darmowy / Rozszerzony / Pro oraz presety filtrów
- Sekcja „Jak czytać kartę trendu”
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
npm run build
```

Konfiguracja `output: 'export'` generuje statyczny build w katalogu `out`.

## GitHub Pages

Workflow `.github/workflows/pages.yml` buduje statyczny export z `basePath: /stats` i publikuje katalog `out` przez GitHub Actions. W **Settings → Pages → Source** wybierz **GitHub Actions**.

## football-data.org

Workflow pobiera mecze z dwóch sezonów i wszystkich lig dostępnych dla tokenu, używając secretu `FOOTBALL_DATA_API_TOKEN`, i zapisuje publiczny JSON w `public/data/football-data-matches.json`. Statystyki obejmują ponad 10 meczów na drużynę, a panel meczu pokazuje do 20 ostatnich spotkań. Aplikacja mapuje realne mecze dla rynków **Gole** i **BTTS**. Pozostałe rynki i statystyki zawodników pochodzą z wyraźnie oznaczonego demo mock, ponieważ ten endpoint ich nie dostarcza. Jeśli pobieranie API się nie powiedzie, workflow kontynuuje z danymi demo zamiast przerywać deployment.

## Podpięcie zewnętrznego feedu

Ustaw zmienną środowiskową `NEXT_PUBLIC_STATS_FEED_URL`. Jeśli jest pusta, aplikacja korzysta z mock JSON w `lib/mock-data.js`. Feed powinien zwracać rekordy w formacie trendów z mock danych.

## Dane

Wszystkie dane są syntetyczne i służą wyłącznie do demonstracji. Historia meczowa jest odświeżana względem 31.12.2026. Aplikacja nie jest źródłem live statystyk ani kursów i nie stanowi porady typu bettingowego.
