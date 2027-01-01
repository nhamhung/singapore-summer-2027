# Singapore Summer 2027

Interactive Vietnamese itinerary for 8–14 July 2027 with seven daily maps, 27 stops, guest sessions and Google Maps directions.

[Open the public map](https://nhamhung.github.io/singapore-summer-2027/)

GitHub Actions publishes the contents of `dist/` to GitHub Pages on every push to `main`.

## Run locally

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8000. No build is needed. The basemap requires internet access.

## Update the itinerary

- Edit the stops, descriptions and transfer estimates in `dist/data.js`. Coordinates use longitude first.
- Update the day labels and map logic in `dist/trip.js` and the layout in `dist/index.html`.
- Keep the downloadable `dist/trip.kml` in sync when changing the itinerary. Google Sheets and the separate ChatGPT site do not sync automatically with this repository.

Dotted lines show visit order. Travel times are estimates. Check venue opening hours and meeting points before travel.

Leaflet is bundled under the license in `dist/leaflet-LICENSE.txt`. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
