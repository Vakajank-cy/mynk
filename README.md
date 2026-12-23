<p align="center"><img src="assets/icon.png" width="120" alt="Pedal icon"></p>

<h1 align="center">Pedal</h1>

<p align="center"><b>Bike navigation like Waze.</b><br>
Bike-friendly routes, voice turn-by-turn directions, hazard reports from other riders, bike places nearby and ride history.<br>
In Lithuanian, English and Russian. Free and open source.</p>

<p align="center">
  <a href="https://vakajank-cy.github.io/mynk/">Open in the browser</a> ·
  <a href="https://github.com/Vakajank-cy/mynk/releases/latest">Download</a>
</p>

<p align="center">
  <img src="docs/route.png" width="250" alt="Route with elevation and wind">
  <img src="docs/navigation.png" width="250" alt="Turn-by-turn navigation">
  <img src="docs/report.png" width="250" alt="Report a hazard">
</p>

## What it does

1. **Bike routes** that prefer cycle paths and quiet streets, from [BRouter](https://brouter.de).
2. **Four ways to ride**: Safest, Normal, Fast (road bike) and Shortest.
3. **Search** any address or place, or long-press the map to go there.
4. **Distance, time and climbing** for every route, with an **elevation profile**.
5. **Wind on your route**: shows headwind, tailwind or crosswind before you leave.
6. **Turn-by-turn navigation** with a big arrow, distance to the next turn and what comes after it.
7. **Voice directions** in Lithuanian, English or Russian ("In 150 m turn left").
8. **Automatic new route** when you leave the planned route.
9. **Hazard reports like Waze**: pothole, glass, road works, closed path, dangerous crossing, heavy traffic, dog, bad surface, puddles, slippery, nice route.
10. **Warnings ahead**: Pedal tells you (by voice too) when a report is on your route.
11. **Shared reports**: run the small Pedal server and every rider sees the reports; riders vote "still there" or "gone".
12. **Bike places nearby** from OpenStreetMap: drinking water, repair stations, bike shops and bike parking.
13. **Cycling map** ([CyclOSM](https://www.cyclosm.org)) or the standard OpenStreetMap map.
14. **Ride recording** with or without a route: distance, time, average and top speed, climbing.
15. **Ride history** with totals and CO₂ saved compared with a car.
16. **GPX export** of routes and rides (for Strava, Komoot, Garmin).
17. **Home, Work and saved places** for one-tap routes.
18. **Screen stays on** while navigating; dark mode follows your phone.

Ride carefully and do not look at your phone while riding.

## Download

| Device | File |
| --- | --- |
| Any browser | [vakajank-cy.github.io/mynk](https://vakajank-cy.github.io/mynk/) or `Pedal.html` |
| Android | `Pedal.apk` |
| iPhone | `Pedal.ipa` (install with AltStore or Sideloadly) |
| Windows | `Pedal-Setup-…exe` (installer) or `…portable.exe` |
| Mac | `.dmg` (arm64 = Apple chip, x64 = Intel) |
| Linux | `.AppImage` or `.deb` |
| Report server | `MynkServer-windows-amd64.exe`, `-linux-amd64`, `-linux-arm64`, `-darwin-arm64`, `-darwin-amd64` |

## Shared reports server

Reports stay on your phone until you connect a server. The server is one small program with no setup:

```bash
MynkServer-linux-amd64 -addr :8660 -data mynk-reports.json
```

Make it reachable from the internet over HTTPS (for example with a Cloudflare Tunnel, like the 10 FM radio), then put its address into **Pedal → ☰ → Shared reports server**. Reports disappear after 3 days, or sooner when 3 riders say "gone". Each address can add at most 30 reports or votes per hour.

API: `GET /api/reports?s=&w=&n=&e=`, `POST /api/reports`, `POST /api/reports/{id}/up`, `POST /api/reports/{id}/gone`.

## How it works

- One HTML page (`src/index.html`, `src/app.js`) with [Leaflet](https://leafletjs.com). `python3 build.py` makes `dist/index.html`.
- Routes and elevation: BRouter. Search: [Photon](https://photon.komoot.io). Bike places: [Overpass API](https://overpass-api.de). Wind: [Open-Meteo](https://open-meteo.com). Map: OpenStreetMap and CyclOSM.
- Turn directions are worked out from the shape of the route, so they work with any routing profile.
- Rides, places and your reports are kept on the device (localStorage).
- The release workflow builds apps for every device with [Nova Setup's web app builder](https://github.com/Vakajank-cy/nova-setup) and the server for Windows, Linux and Mac.

```bash
npm install          # Leaflet
python3 build.py     # dist/index.html
cd server && go build .
```

## Lietuviškai

**Pedal** – dviratininkų navigacija kaip Waze: saugūs dviračių maršrutai, balsu sakomi posūkiai, pranešimai apie duobes ir kitus pavojus (juos mato visi), vanduo ir taisymo stotelės netoliese, vėjas maršrute, važiavimų istorija. Veikia telefone, kompiuteryje ir naršyklėje, lietuvių, anglų ir rusų kalbomis.

## License

[MIT](LICENSE) © 2026 Vakaris Jonas Jankauskas. Map data © OpenStreetMap contributors.
