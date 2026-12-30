# Matchday Football Stats Dashboard

A responsive static website for exploring sample football fixtures, team statistics and decimal odds. It uses vanilla HTML, CSS and JavaScript with no runtime dependencies.

## Features

- League and team/venue filters
- Fixture cards with sample match result odds
- Team form, points and goal difference tables
- Ekstraklasa game-by-game scores and match statistics
- Sample odds board with implied probabilities
- Bookmaker price comparison with best prices highlighted
- Clear demo and responsible gambling notices

## Run locally

Open `index.html` in a browser, or serve the directory on loopback:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8000`.

## Test

Requires Node.js 22 or newer:

```bash
npm test
```

## Data notice

All data in `data.js` is synthetic sample data for demonstration only. It is not live, verified or current, and the website does not provide betting advice or predictions.
