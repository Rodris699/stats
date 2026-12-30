# Nexus Football Dashboard

A responsive, futuristic static website for exploring simulated live football matches, player performance, team statistics, fixtures and decimal odds. It uses vanilla HTML, CSS and JavaScript with no runtime dependencies.

## Features

- High-tech dark interface with neon accents and animated live indicators
- Simulated live Ekstraklasa scoreboard updating every four seconds
- Player metrics for goals, assists, shots, shots on target, fouls, offsides, cards and GK saves
- Team metric cards for possession, shots, fouls, offsides, cards and GK saves
- League and team/venue filters
- Fixture cards with sample match result odds
- Team form, points and goal difference tables
- Ekstraklasa game-by-game scores and match statistics
- Sample odds board with implied probabilities
- Bookmaker price comparison with best prices highlighted
- Clear simulation and responsible gambling notices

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

All data in `data.js` is synthetic sample data for demonstration only. Live updates are generated locally and are not real-time. The website is not live, verified or current, and it does not provide betting advice or predictions.
