# ClimateWatch — Weather Pattern Analyzer

Upload the contents of this folder to a GitHub repository. Then go to **Settings → Pages → Deploy from a branch → main → /docs → Save**. Your site will have two pages: `index.html` (analytics dashboard) and `map.html` (dark weather intelligence map).

## Included features
- Search and add multiple cities.
- Live weather cards for each selected city.
- Compare monthly weather patterns between two cities.
- Compare historical years for one city.
- Seasonal analysis (summer, monsoon, winter).
- Monthly temperature anomaly heatmap.
- Separate map page with searchable cities, weather markers and current-condition detail panel.

The front end uses Open-Meteo geocoding, forecast and historical archive APIs. No API key is needed. Historical archive availability can lag for recent dates. This is an educational analytics dashboard, not an official warning service or a forecast guarantee.

## Spark + Scala
`spark/ClimateWatch.scala` contains the Spark DataFrame analytics pipeline. Input CSV columns: `time, temperature_2m_max, temperature_2m_min, precipitation_sum`. Run with Spark installed:
```scala
spark-shell -i spark/ClimateWatch.scala
ClimateWatch.run("data/weather_sample.csv", "output/climatewatch")
```
The script writes monthly, seasonal, anomaly and summary CSV output folders. The sample CSV is provided in `data/`.

## Project layout
- `docs/index.html` — main dashboard
- `docs/map.html` — second-page intelligence map
- `docs/assets/` — CSS and JavaScript
- `spark/ClimateWatch.scala` — Spark + Scala analytics
- `data/weather_sample.csv` — sample input data
