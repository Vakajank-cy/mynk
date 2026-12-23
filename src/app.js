/* Pedal: bike navigation like Waze. Bike routes (BRouter), turn-by-turn voice, hazard reports shared with
   other riders, bike places nearby (OpenStreetMap), wind on your route, ride recording and history. */
'use strict';
const VERSION = window.MYNK_VERSION || '1.1.0';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('mynk.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mynk.' + k, JSON.stringify(v)); } catch {} },
};

// ---------- words ----------
const T = {
  lt: {
    where: 'Kur važiuosi?', from: 'Iš', myPos: 'Mano vieta', route: 'Maršrutas', go: 'Važiuojam', stop: 'Baigti', cancel: 'Atšaukti', save: 'Išsaugoti', del: 'Ištrinti', close: 'Uždaryti',
    profiles: { safety: 'Saugiausias', trekking: 'Įprastas', fastbike: 'Greitas (plentas)', shortest: 'Trumpiausias' },
    dist: 'Atstumas', time: 'Laikas', climb: 'Įkalnės', eta: 'Atvyksi', left: 'Liko', elapsed: 'Važiuoji', avg: 'Vid. greitis', max: 'Maks.',
    steps: 'Posūkiai', noRoute: 'Nepavyko rasti maršruto. Bandyk kitą tašką ar būdą.', finding: 'Ieškau maršruto…', rerouting: 'Ieškau naujo maršruto…', arrived: 'Atvykai!',
    turn: { straight: 'Tiesiai', slightL: 'Truputį kairėn', left: 'Sukite kairėn', sharpL: 'Staigiai kairėn', slightR: 'Truputį dešinėn', right: 'Sukite dešinėn', sharpR: 'Staigiai dešinėn', uturn: 'Apsisukite', start: 'Pradėkite važiuoti', end: 'Tikslas' },
    inM: (d, w) => `Po ${d} ${w.toLowerCase()}`, then: 'Paskui', meters: 'm', km: 'km',
    report: 'Pranešti', reportWhat: 'Kas čia?', reported: 'Ačiū! Pranešimas pridėtas.', stillThere: 'Vis dar yra', gone: 'Jau nėra', ago: 'prieš', min: 'min.', h: 'val.', d: 'd.',
    reports: { pothole: 'Duobė', glass: 'Stiklai', works: 'Kelio darbai', closed: 'Uždaryta', crossing: 'Pavojinga sankryža', traffic: 'Daug mašinų', dog: 'Šuo', surface: 'Bloga danga', flood: 'Balos / potvynis', ice: 'Slidu', nice: 'Gražus kelias', other: 'Kita' },
    ahead: 'Priekyje', places: 'Netoliese', poi: { water: 'Vanduo', repair: 'Taisymo stotelė', shop: 'Dviračių parduotuvė', parking: 'Stovėjimas' },
    zoomIn: 'Priartink žemėlapį, kad matytum vietas.', rides: 'Mano važiavimai', noRides: 'Dar nėra važiavimų.', freeRide: 'Važiuoti be maršruto', recording: 'Įrašau važiavimą', total: 'Iš viso', co2: 'CO₂ sutaupyta', rideSaved: 'Važiavimas išsaugotas',
    home: 'Namai', work: 'Darbas', setHome: 'Nustatyti namus', setWork: 'Nustatyti darbą', saved: 'Išsaugotos vietos', addFav: 'Išsaugoti vietą', favName: 'Pavadinimas',
    settings: 'Nustatymai', voice: 'Balsas', voiceOn: 'Įjungtas', voiceOff: 'Išjungtas', lang: 'Kalba', server: 'Bendrų pranešimų serveris', serverHint: 'Pvz. https://mynk.example.lt – tada pranešimus matys visi Pedal vairuotojai. Tuščia – tik tavo telefone.',
    gpx: 'GPX failas', wind: 'Vėjas', headwind: 'Vėjas į priekį', tailwind: 'Vėjas į nugarą', sidewind: 'Šoninis vėjas', locErr: 'Nepavyko nustatyti vietos. Leisk programai naudoti vietą.', offline: 'Nėra interneto',
    about: 'Pedal – nemokama atviro kodo dviratininkų navigacija. Maršrutai: BRouter. Žemėlapis: OpenStreetmap, CyclOSM. Vietos: Photon, Overpass. Orai: Open-Meteo.',
    layer: 'Žemėlapis', layers: { cycle: 'Dviračių', std: 'Įprastas' }, pickOnMap: 'Paspausk žemėlapyje', here: 'Čia', share: 'Dalintis', sure: 'Tikrai ištrinti?',
    safe: 'Važiuok atsargiai ir nežiūrėk į telefoną važiuodamas.',
  },
  en: {
    where: 'Where to?', from: 'From', myPos: 'My location', route: 'Route', go: 'Go', stop: 'Finish', cancel: 'Cancel', save: 'Save', del: 'Delete', close: 'Close',
    profiles: { safety: 'Safest', trekking: 'Normal', fastbike: 'Fast (road)', shortest: 'Shortest' },
    dist: 'Distance', time: 'Time', climb: 'Climbing', eta: 'Arrive', left: 'Left', elapsed: 'Riding', avg: 'Avg speed', max: 'Max',
    steps: 'Turns', noRoute: 'Could not find a route. Try another point or mode.', finding: 'Finding a route…', rerouting: 'Finding a new route…', arrived: 'You have arrived!',
    turn: { straight: 'Go straight', slightL: 'Bear left', left: 'Turn left', sharpL: 'Sharp left', slightR: 'Bear right', right: 'Turn right', sharpR: 'Sharp right', uturn: 'Make a U-turn', start: 'Start riding', end: 'Destination' },
    inM: (d, w) => `In ${d} ${w.toLowerCase()}`, then: 'Then', meters: 'm', km: 'km',
    report: 'Report', reportWhat: 'What is here?', reported: 'Thanks! Report added.', stillThere: 'Still there', gone: 'Gone', ago: '', min: 'min ago', h: 'h ago', d: 'd ago',
    reports: { pothole: 'Pothole', glass: 'Glass', works: 'Road works', closed: 'Closed', crossing: 'Dangerous crossing', traffic: 'Heavy traffic', dog: 'Dog', surface: 'Bad surface', flood: 'Puddles / flood', ice: 'Slippery', nice: 'Nice route', other: 'Other' },
    ahead: 'Ahead', places: 'Nearby', poi: { water: 'Water', repair: 'Repair station', shop: 'Bike shop', parking: 'Parking' },
    zoomIn: 'Zoom in to see places.', rides: 'My rides', noRides: 'No rides yet.', freeRide: 'Ride without a route', recording: 'Recording ride', total: 'Total', co2: 'CO₂ saved', rideSaved: 'Ride saved',
    home: 'Home', work: 'Work', setHome: 'Set home', setWork: 'Set work', saved: 'Saved places', addFav: 'Save place', favName: 'Name',
    settings: 'Settings', voice: 'Voice', voiceOn: 'On', voiceOff: 'Off', lang: 'Language', server: 'Shared reports server', serverHint: 'For example https://mynk.example.com – then every Pedal rider sees the reports. Empty: only on your phone.',
    gpx: 'GPX file', wind: 'Wind', headwind: 'Headwind', tailwind: 'Tailwind', sidewind: 'Crosswind', locErr: 'Could not get your location. Allow the app to use location.', offline: 'No internet',
    about: 'Pedal is free, open-source bike navigation. Routes: BRouter. Map: OpenStreetMap, CyclOSM. Places: Photon, Overpass. Weather: Open-Meteo.',
    layer: 'Map', layers: { cycle: 'Cycling', std: 'Standard' }, pickOnMap: 'Tap the map', here: 'Here', share: 'Share', sure: 'Really delete?',
    safe: 'Ride carefully and do not look at your phone while riding.',
  },
  ru: {
    where: 'Куда едем?', from: 'Откуда', myPos: 'Моё место', route: 'Маршрут', go: 'Поехали', stop: 'Закончить', cancel: 'Отмена', save: 'Сохранить', del: 'Удалить', close: 'Закрыть',
    profiles: { safety: 'Самый безопасный', trekking: 'Обычный', fastbike: 'Быстрый (шоссе)', shortest: 'Самый короткий' },
    dist: 'Расстояние', time: 'Время', climb: 'Подъёмы', eta: 'Прибытие', left: 'Осталось', elapsed: 'В пути', avg: 'Ср. скорость', max: 'Макс.',
    steps: 'Повороты', noRoute: 'Маршрут не найден. Попробуй другую точку или режим.', finding: 'Ищу маршрут…', rerouting: 'Ищу новый маршрут…', arrived: 'Ты на месте!',
    turn: { straight: 'Прямо', slightL: 'Плавно налево', left: 'Поверните налево', sharpL: 'Резко налево', slightR: 'Плавно направо', right: 'Поверните направо', sharpR: 'Резко направо', uturn: 'Развернитесь', start: 'Начинайте движение', end: 'Финиш' },
    inM: (d, w) => `Через ${d} ${w.toLowerCase()}`, then: 'Затем', meters: 'м', km: 'км',
    report: 'Сообщить', reportWhat: 'Что здесь?', reported: 'Спасибо! Сообщение добавлено.', stillThere: 'Всё ещё есть', gone: 'Уже нет', ago: '', min: 'мин назад', h: 'ч назад', d: 'д назад',
    reports: { pothole: 'Яма', glass: 'Стекло', works: 'Ремонт дороги', closed: 'Закрыто', crossing: 'Опасный перекрёсток', traffic: 'Много машин', dog: 'Собака', surface: 'Плохое покрытие', flood: 'Лужи / вода', ice: 'Скользко', nice: 'Красивая дорога', other: 'Другое' },
    ahead: 'Впереди', places: 'Рядом', poi: { water: 'Вода', repair: 'Станция ремонта', shop: 'Веломагазин', parking: 'Парковка' },
    zoomIn: 'Приблизь карту, чтобы увидеть места.', rides: 'Мои поездки', noRides: 'Поездок пока нет.', freeRide: 'Ехать без маршрута', recording: 'Записываю поездку', total: 'Всего', co2: 'CO₂ сэкономлено', rideSaved: 'Поездка сохранена',
    home: 'Дом', work: 'Работа', setHome: 'Указать дом', setWork: 'Указать работу', saved: 'Сохранённые места', addFav: 'Сохранить место', favName: 'Название',
    settings: 'Настройки', voice: 'Голос', voiceOn: 'Вкл.', voiceOff: 'Выкл.', lang: 'Язык', server: 'Сервер общих сообщений', serverHint: 'Например https://mynk.example.com — тогда сообщения увидят все велосипедисты Pedal. Пусто — только на твоём телефоне.',
    gpx: 'Файл GPX', wind: 'Ветер', headwind: 'Встречный ветер', tailwind: 'Попутный ветер', sidewind: 'Боковой ветер', locErr: 'Не удалось определить место. Разреши приложению доступ к геолокации.', offline: 'Нет интернета',
    about: 'Pedal — бесплатная велонавигация с открытым кодом. Маршруты: BRouter. Карта: OpenStreetMap, CyclOSM. Места: Photon, Overpass. Погода: Open-Meteo.',
    layer: 'Карта', layers: { cycle: 'Велосипедная', std: 'Обычная' }, pickOnMap: 'Нажми на карту', here: 'Здесь', share: 'Поделиться', sure: 'Точно удалить?',
    safe: 'Езди осторожно и не смотри в телефон на ходу.',
  },
};
const LOCALE = { lt: 'lt-LT', en: 'en-GB', ru: 'ru-RU' };
let LANG = store.get('lang', null) || (/^ru|^uk|^be/i.test(navigator.language) ? 'ru' : /^lt/i.test(navigator.language) ? 'lt' : 'en');
const t = (k) => T[LANG][k] ?? T.en[k] ?? k;
const REPORT_ICONS = { pothole: '🕳️', glass: '🍾', works: '🚧', closed: '⛔', crossing: '⚠️', traffic: '🚗', dog: '🐕', surface: '🪨', flood: '💧', ice: '🧊', nice: '🌳', other: '❗' };
const POI_ICONS = { water: '🚰', repair: '🔧', shop: '🚲', parking: '🅿️' };

function toast(m, ms = 2400) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), ms); }

// ---------- geometry ----------
const R = 6371000, rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
function dist(a, b) { const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]); const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function bearing(a, b) { const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0])); const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1])); return (deg(Math.atan2(y, x)) + 360) % 360; }
const angDiff = (a, b) => ((b - a + 540) % 360) - 180;
/** nearest point on a polyline: {d: metres off, along: metres from start, seg} */
function snap(p, pts, cum, from = 0, to = pts.length - 1) {
  let best = { d: Infinity, along: 0, seg: 0 };
  const k = Math.cos(rad(p[0]));
  for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) {
    const a = pts[i], b = pts[i + 1];
    const ax = (a[1] - p[1]) * k, ay = a[0] - p[0], bx = (b[1] - p[1]) * k, by = b[0] - p[0];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let u = l2 ? -(ax * dx + ay * dy) / l2 : 0; u = Math.max(0, Math.min(1, u));
    const cx = ax + u * dx, cy = ay + u * dy;
    const d = Math.sqrt(cx * cx + cy * cy) * 111320;
    if (d < best.d) best = { d, along: cum[i] + u * (cum[i + 1] - cum[i]), seg: i };
  }
  return best;
}
const fmtDist = (m) => (m >= 995 ? `${(m / 1000).toLocaleString(LOCALE[LANG], { maximumFractionDigits: m >= 10000 ? 0 : 1 })} ${t('km')}` : `${Math.max(10, Math.round(m / 10) * 10)} ${t('meters')}`);
const fmtDur = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h} ${LANG === 'en' ? 'h' : LANG === 'ru' ? 'ч' : 'val.'} ${m} min` : `${m} min`; };
const fmtTime = (d) => new Date(d).toLocaleTimeString(LOCALE[LANG], { hour: '2-digit', minute: '2-digit' });

// ---------- map ----------
const map = L.map('map', { zoomControl: false, attributionControl: true }).setView(store.get('view', [54.6872, 25.2797]), store.get('zoom', 13));
const LAYERS = {
  cycle: L.tileLayer('https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png', { maxZoom: 19, subdomains: 'abc', attribution: '© OpenStreetMap, CyclOSM' }),
  std: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }),
};
let LAYER = store.get('layer', 'cycle');
LAYERS[LAYER].addTo(map);
map.on('moveend', () => { store.set('view', [map.getCenter().lat, map.getCenter().lng]); store.set('zoom', map.getZoom()); loadPoi(); syncReports(); });
const routeLine = L.layerGroup().addTo(map), repLayer = L.layerGroup().addTo(map), poiLayer = L.layerGroup().addTo(map), trackLine = L.polyline([], { color: '#1673ff', weight: 5, opacity: 0.7 }).addTo(map);
const icon = (html, size = 34, anchor) => L.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: anchor || [size / 2, size / 2] });
const meMarker = L.marker([0, 0], { icon: icon('<div class="me"></div>', 22), zIndexOffset: 1000, interactive: false });
const destMarker = L.marker([0, 0], { icon: icon('<div class="pin" style="background:#d63b3b"><span>●</span></div>', 34, [17, 34]) });

// ---------- location ----------
let ME = null, HEADING = null, SPEED = 0, watchId = null;
function startGps() {
  if (!navigator.geolocation || watchId != null) return;
  watchId = navigator.geolocation.watchPosition(onPos, (e) => { if (e.code === 1) toast(t('locErr')); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function onPos(p) {
  const prev = ME;
  ME = [p.coords.latitude, p.coords.longitude];
  SPEED = p.coords.speed != null && p.coords.speed >= 0 ? p.coords.speed : prev && p.timestamp && onPos.at ? dist(prev, ME) / Math.max(1, (p.timestamp - onPos.at) / 1000) : 0;
  if (!(SPEED < 25)) SPEED = 0; // a GPS jump, not a real speed
  onPos.at = p.timestamp;
  if (p.coords.heading != null && !isNaN(p.coords.heading) && SPEED > 1) HEADING = p.coords.heading; else if (prev && dist(prev, ME) > 4) HEADING = bearing(prev, ME);
  if (!map.hasLayer(meMarker)) meMarker.addTo(map);
  meMarker.setLatLng(ME);
  const el = meMarker.getElement()?.firstChild;
  if (el) { el.classList.toggle('dir', HEADING != null && SPEED > 1); el.style.transform = HEADING != null && SPEED > 1 ? `rotate(${HEADING + 135}deg)` : ''; }
  if (onPos.waiters) { onPos.waiters.forEach((f) => f(ME)); onPos.waiters = null; }
  if (RIDE) rideTick(p);
  if (MODE === 'nav') navTick();
}
function whenLocated(timeout = 15000) {
  if (ME) return Promise.resolve(ME);
  startGps();
  return new Promise((res) => { (onPos.waiters ||= []).push(res); setTimeout(() => res(ME), timeout); });
}

// ---------- search (Photon) ----------
async function searchPlaces(q) {
  const c = map.getCenter();
  const lang = LANG === 'ru' ? 'default' : LANG === 'lt' ? 'default' : 'en';
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lat=${c.lat}&lon=${c.lng}&lang=${lang}`);
  const j = await r.json();
  return (j.features || []).map((f) => {
    const p = f.properties;
    return { name: p.name || [p.street, p.housenumber].filter(Boolean).join(' ') || p.city, sub: [p.street && p.name ? p.street + (p.housenumber ? ' ' + p.housenumber : '') : '', p.city || p.county, p.country].filter(Boolean).join(', '), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] };
  });
}

// ---------- routing (BRouter) ----------
let PROFILE = store.get('profile', 'safety');
let ROUTE = null; // {pts:[[lat,lon]], ele:[], cum:[], length, climb, steps:[], dest, destName}
let DEST = null, FROM = null;
const SPEEDS = { safety: 15, trekking: 16.5, fastbike: 21, shortest: 15 };

async function getRoute(from, to, profile) {
  const u = `https://brouter.de/brouter?lonlats=${from[1].toFixed(6)},${from[0].toFixed(6)}|${to[1].toFixed(6)},${to[0].toFixed(6)}&profile=${profile}&alternativeidx=0&format=geojson`;
  const r = await fetch(u);
  if (!r.ok) throw new Error(await r.text());
  const j = await r.json();
  const f = j.features[0];
  const pts = f.geometry.coordinates.map((c) => [c[1], c[0]]);
  const ele = f.geometry.coordinates.map((c) => c[2] ?? null);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const length = +f.properties['track-length'] || cum[cum.length - 1];
  const climb = +f.properties['filtered ascend'] || 0;
  const time = (length / 1000 / SPEEDS[profile]) * 3600 + climb * 6; // 1 min per 10 m up
  return { pts, ele, cum, length, climb, time, steps: makeSteps(pts, cum) };
}
/** Turn instructions from the shape of the route. */
function makeSteps(pts, cum) {
  const steps = [{ at: 0, type: 'start' }];
  const back = (i, m) => { let j = i; while (j > 0 && cum[i] - cum[j] < m) j--; return j; };
  const fwd = (i, m) => { let j = i; while (j < pts.length - 1 && cum[j] - cum[i] < m) j++; return j; };
  for (let i = 1; i < pts.length - 1; i++) {
    const a = back(i, 18), b = fwd(i, 18);
    if (a === i || b === i) continue;
    const d = angDiff(bearing(pts[a], pts[i]), bearing(pts[i], pts[b]));
    const ad = Math.abs(d);
    if (ad < 35) continue;
    // keep only the sharpest point of one bend
    const last = steps[steps.length - 1];
    if (last.type !== 'start' && cum[i] - last.at < 30) { if (ad > Math.abs(last.angle)) Object.assign(last, { at: cum[i], i, angle: d, type: turnType(d) }); continue; }
    steps.push({ at: cum[i], i, angle: d, type: turnType(d) });
  }
  steps.push({ at: cum[cum.length - 1], i: pts.length - 1, type: 'end' });
  return steps;
}
function turnType(d) {
  const a = Math.abs(d), s = d < 0 ? 'L' : 'R';
  if (a > 165) return 'uturn';
  if (a > 120) return 'sharp' + s;
  if (a > 55) return s === 'L' ? 'left' : 'right';
  return 'slight' + s;
}
function arrowSvg(type, color = 'currentColor') {
  const rot = { straight: 0, start: 0, slightL: -40, left: -90, sharpL: -135, slightR: 40, right: 90, sharpR: 135, uturn: 180, end: 0 }[type] ?? 0;
  if (type === 'end') return `<svg viewBox="0 0 24 24" fill="${color}"><path d="M5 3h2v18H5zM8 4h11l-2.5 4L19 12H8z"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${rot} 12 12)"><path d="M12 21V5M6 11l6-6 6 6"/></g></svg>`;
}
function drawRoute() {
  routeLine.clearLayers();
  if (!ROUTE) return;
  L.polyline(ROUTE.pts, { color: '#0b5f30', weight: 9, opacity: 0.5 }).addTo(routeLine);
  L.polyline(ROUTE.pts, { color: '#22c55e', weight: 6 }).addTo(routeLine);
}
function elevSvg(r) {
  const e = r.ele.filter((x) => x != null);
  if (e.length < 2) return '';
  const lo = Math.min(...e), hi = Math.max(...e), w = 300, h = 70, span = Math.max(10, hi - lo);
  const pts = r.ele.map((v, i) => [(r.cum[i] / r.length) * w, h - 6 - (((v ?? lo) - lo) / span) * (h - 14)]);
  const d = 'M0 ' + h + ' ' + pts.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ` L${w} ${h}Z`;
  return `<svg class="elev" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="var(--acc2)" stroke="var(--acc)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    <text x="4" y="12" font-size="10" fill="var(--sub)">${Math.round(hi)} m</text><text x="4" y="${h - 3}" font-size="10" fill="var(--sub)">${Math.round(lo)} m</text></svg>`;
}

// ---------- wind ----------
async function windFor(p) {
  try {
    const c = store.get('wind', null);
    if (c && Date.now() - c.at < 20 * 60e3 && dist(c.p, p) < 5000) return c.w;
    const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p[0]}&longitude=${p[1]}&current=wind_speed_10m,wind_direction_10m,temperature_2m,precipitation&wind_speed_unit=ms`)).json();
    const w = { speed: j.current.wind_speed_10m, from: j.current.wind_direction_10m, temp: j.current.temperature_2m, rain: j.current.precipitation };
    store.set('wind', { at: Date.now(), p, w });
    return w;
  } catch { return null; }
}
function windHtml(w, r) {
  if (!w) return '';
  const course = bearing(r.pts[0], r.pts[r.pts.length - 1]);
  const rel = Math.abs(angDiff(course, w.from)); // wind blowing FROM ahead => rel small
  const kind = w.speed < 2 ? null : rel < 50 ? 'head' : rel > 130 ? 'tail' : 'side';
  return `<span class="wind ${kind || ''}"><svg viewBox="0 0 24 24" width="16" height="16"><g transform="rotate(${w.from + 180} 12 12)"><path d="M12 3l5 16-5-4-5 4z" fill="currentColor"/></g></svg>
    ${w.speed.toLocaleString(LOCALE[LANG], { maximumFractionDigits: 1 })} m/s${kind ? ' · ' + esc(t(kind + 'wind')) : ''} · ${Math.round(w.temp)}°</span>`;
}

// ---------- screens ----------
let MODE = 'browse';
function setSheet(html) {
  $('#sheet').innerHTML = '<div class="grab"></div>' + html;
  requestAnimationFrame(() => document.documentElement.style.setProperty('--sheet', $('#sheet').offsetHeight + 'px'));
}
function renderTop() {
  if (MODE === 'nav') { $('#top').innerHTML = ''; return; }
  $('#top').innerHTML = `<div class="searchbar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="q" placeholder="${esc(t('where'))}" autocomplete="off" enterkeyhint="search"><button class="ib" id="menu" aria-label="${esc(t('settings'))}">☰</button></div>
    <div class="results hide" id="res"></div>`;
  let timer;
  $('#q').oninput = (e) => { clearTimeout(timer); const v = e.target.value.trim(); if (v.length < 3) return $('#res').classList.add('hide'); timer = setTimeout(() => doSearch(v), 350); };
  $('#q').onkeydown = (e) => { if (e.key === 'Enter') doSearch(e.target.value.trim()); };
  $('#menu').onclick = openMenu;
}
async function doSearch(v) {
  if (!v) return;
  const box = $('#res');
  try {
    const r = await searchPlaces(v);
    box.innerHTML = r.map((x, k) => `<div class="res" data-k="${k}"><b>${esc(x.name)}</b><span>${esc(x.sub)}</span></div>`).join('') || '<div class="res"><span>–</span></div>';
    box.classList.remove('hide');
    $$('.res[data-k]', box).forEach((el) => (el.onclick = () => { const x = r[+el.dataset.k]; box.classList.add('hide'); $('#q').value = x.name; planTo([x.lat, x.lon], x.name); }));
  } catch { toast(t('offline')); }
}
function renderFabs() {
  const navOrRide = MODE === 'nav' || RIDE;
  $('#fabs').innerHTML = `<button class="fab report" id="rep" aria-label="${esc(t('report'))}">⚠</button>
    ${navOrRide ? '' : `<button class="fab" id="lay" aria-label="${esc(t('layer'))}">🗺️</button>`}
    <button class="fab" id="loc" aria-label="${esc(t('myPos'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>`;
  $('#rep').onclick = openReport;
  $('#loc').onclick = async () => { FOLLOW = true; const p = await whenLocated(); if (p) map.setView(p, Math.max(map.getZoom(), 16)); };
  if ($('#lay')) $('#lay').onclick = () => { map.removeLayer(LAYERS[LAYER]); LAYER = LAYER === 'cycle' ? 'std' : 'cycle'; store.set('layer', LAYER); LAYERS[LAYER].addTo(map); toast(t('layers')[LAYER]); };
  $('#speed').classList.toggle('hide', !navOrRide);
}
function render() {
  document.documentElement.lang = LANG;
  renderTop(); renderFabs();
  if (MODE === 'browse') renderBrowse();
  else if (MODE === 'route') renderRoute();
  else renderNav();
}

function renderBrowse() {
  const favs = store.get('favs', []);
  const home = store.get('home', null), work = store.get('work', null);
  const poiOn = store.get('poi', []);
  if (RIDE) {
    setSheet(`<div class="row"><b style="flex:1">🔴 ${esc(t('recording'))}</b><button class="btn red" id="endRide">${esc(t('stop'))}</button></div>${rideStatsHtml()}`);
    $('#endRide').onclick = finishRide;
    return;
  }
  setSheet(`<div class="chips">
      <button class="chip" id="home">🏠 ${esc(home ? t('home') : t('setHome'))}</button>
      <button class="chip" id="work">💼 ${esc(work ? t('work') : t('setWork'))}</button>
      ${favs.map((f, k) => `<button class="chip" data-fav="${k}">⭐ ${esc(f.name)}</button>`).join('')}
    </div>
    <div class="chips" style="margin-top:8px"><span class="muted" style="align-self:center">${esc(t('places'))}:</span>${Object.keys(POI_ICONS).map((k) => `<button class="chip" data-poi="${k}" aria-pressed="${poiOn.includes(k)}">${POI_ICONS[k]} ${esc(t('poi')[k])}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn light" id="free" style="flex:1">⏺ ${esc(t('freeRide'))}</button><button class="btn light" id="rides">📊</button></div>`);
  const place = (key) => {
    const v = store.get(key, null);
    if (v) return planTo([v.lat, v.lon], t(key));
    pickOnMap((p) => { store.set(key, { lat: p[0], lon: p[1] }); toast('✓'); renderBrowse(); });
  };
  $('#home').onclick = () => place('home');
  $('#work').onclick = () => place('work');
  $$('[data-fav]').forEach((el) => (el.onclick = () => { const f = favs[+el.dataset.fav]; planTo([f.lat, f.lon], f.name); }));
  $$('[data-poi]').forEach((el) => (el.onclick = () => { let a = store.get('poi', []); const k = el.dataset.poi; a = a.includes(k) ? a.filter((x) => x !== k) : [...a, k]; store.set('poi', a); renderBrowse(); loadPoi(true); if (a.length && map.getZoom() < 13) toast(t('zoomIn')); }));
  $('#free').onclick = startRide;
  $('#rides').onclick = openRides;
}
function pickOnMap(cb) {
  toast(t('pickOnMap'), 4000);
  map.once('click', (e) => cb([e.latlng.lat, e.latlng.lng]));
}
// long-press / right-click on the map: route there
map.on('contextmenu', (e) => { if (MODE !== 'nav') planTo([e.latlng.lat, e.latlng.lng], t('here')); });

async function planTo(dest, name) {
  DEST = { p: dest, name };
  MODE = 'route';
  destMarker.setLatLng(dest).addTo(map);
  setSheet(`<p>${esc(t('finding'))}</p>`);
  const from = FROM || (await whenLocated(8000));
  if (!from) { toast(t('locErr')); MODE = 'browse'; render(); return; }
  try {
    ROUTE = await getRoute(from, dest, PROFILE);
    ROUTE.from = from;
    drawRoute();
    map.fitBounds(L.latLngBounds(ROUTE.pts), { paddingTopLeft: [30, 90], paddingBottomRight: [30, 340] });
  } catch (e) { console.warn(e); ROUTE = null; }
  render();
  if (ROUTE) windFor(from).then((w) => { const el = $('#wind'); if (el && w) el.innerHTML = windHtml(w, ROUTE); });
}
function renderRoute() {
  const r = ROUTE;
  const head = `<div class="row"><div style="flex:1;min-width:0"><b>${esc(DEST?.name || '')}</b></div><button class="ib" id="fav" title="${esc(t('addFav'))}">☆</button><button class="ib" id="x">✕</button></div>
    <div class="chips" style="margin-top:8px">${Object.keys(T.en.profiles).map((p) => `<button class="chip" data-p="${p}" aria-pressed="${p === PROFILE}">${esc(t('profiles')[p])}</button>`).join('')}</div>`;
  if (!r) { setSheet(head + `<p>${esc(t('noRoute'))}</p>`); bindRouteHead(); return; }
  setSheet(head + `<div class="stats"><div class="stat"><b>${fmtDist(r.length)}</b><span>${esc(t('dist'))}</span></div><div class="stat"><b>${fmtDur(r.time)}</b><span>${esc(t('time'))}</span></div><div class="stat"><b>${Math.round(r.climb)} m</b><span>${esc(t('climb'))}</span></div></div>
    ${elevSvg(r)}<div id="wind"></div>
    <details style="margin-top:8px"><summary class="muted">${esc(t('steps'))} (${r.steps.length - 2})</summary><div class="steps">${r.steps.slice(1).map((s) => `<div class="step">${arrowSvg(s.type)}<span style="flex:1">${esc(t('turn')[s.type])}</span><span class="muted">${fmtDist(s.at)}</span></div>`).join('')}</div></details>
    <div class="row" style="margin-top:12px"><button class="btn wide" id="go">▶ ${esc(t('go'))}</button><button class="btn light" id="gpx">GPX</button></div>
    <p class="muted" style="margin:8px 0 0">${esc(t('safe'))}</p>`);
  bindRouteHead();
  $('#go').onclick = startNav;
  $('#gpx').onclick = () => downloadGpx(r.pts, r.ele, DEST?.name || 'Pedal');
}
function bindRouteHead() {
  $('#x').onclick = endRoute;
  $$('[data-p]').forEach((el) => (el.onclick = () => { PROFILE = el.dataset.p; store.set('profile', PROFILE); planTo(DEST.p, DEST.name); }));
  $('#fav').onclick = () => dialog(`<div class="dtop"><h2>${esc(t('addFav'))}</h2><button class="x" data-close>×</button></div><label class="f">${esc(t('favName'))}</label><input class="i" id="fn" value="${esc(DEST.name)}"><button class="btn wide" id="fs" style="margin-top:12px">${esc(t('save'))}</button>`, () => {
    $('#fs').onclick = () => { const a = store.get('favs', []); a.push({ name: $('#fn').value.trim() || DEST.name, lat: DEST.p[0], lon: DEST.p[1] }); store.set('favs', a); closeDialog(); toast('⭐'); };
  });
}
function endRoute() { ROUTE = null; DEST = null; FROM = null; routeLine.clearLayers(); map.removeLayer(destMarker); MODE = 'browse'; render(); }

// ---------- navigation ----------
let NAV = null, FOLLOW = true, wakeLock = null;
async function startNav() {
  MODE = 'nav'; FOLLOW = true;
  NAV = { started: Date.now(), next: 1, spoken: {}, off: 0, warned: {}, lastAlong: 0 };
  startRide(true);
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {}
  render();
  say(t('turn').start);
  await whenLocated();
  navTick();
}
function stopNav(arrived) {
  if (arrived) { say(t('arrived')); toast(t('arrived'), 4000); }
  try { wakeLock?.release(); } catch {} wakeLock = null;
  finishRide();
  NAV = null; endRoute();
}
map.on('dragstart', () => { if (MODE === 'nav') FOLLOW = false; });
function renderNav() {
  setSheet(`<div class="navbar"><div><b id="nLeft">–</b><div class="muted">${esc(t('left'))}</div></div><div><b id="nEta">–</b><div class="muted">${esc(t('eta'))}</div></div><div><b id="nTime">0 min</b><div class="muted">${esc(t('elapsed'))}</div></div>
    <button class="btn red" id="nStop">${esc(t('stop'))}</button></div>`);
  $('#nStop').onclick = () => stopNav(false);
  $('#top').innerHTML = `<div class="nav" id="nav"><div class="arrow" id="nArrow">${arrowSvg('start', '#fff')}</div><div style="flex:1;min-width:0"><div class="dist" id="nDist">–</div><div class="what" id="nWhat">${esc(t('turn').start)}</div><div class="then" id="nThen"></div></div></div>`;
}
async function navTick() {
  if (MODE !== 'nav' || !ROUTE || !ME) return;
  const r = ROUTE;
  const s = snap(ME, r.pts, r.cum, NAV.seg ? NAV.seg - 30 : 0, NAV.seg ? NAV.seg + 200 : r.pts.length - 1);
  const s2 = s.d > 60 ? snap(ME, r.pts, r.cum) : s;
  NAV.seg = s2.seg;
  if (s2.d > 45) NAV.off++; else NAV.off = 0;
  if (NAV.off >= 3 && !NAV.rerouting) {
    NAV.rerouting = true; toast(t('rerouting')); say(t('rerouting'));
    try { const nr = await getRoute(ME, DEST.p, PROFILE); ROUTE = nr; drawRoute(); NAV.next = 1; NAV.spoken = {}; NAV.seg = 0; NAV.off = 0; } catch {}
    NAV.rerouting = false;
    return;
  }
  const along = s2.along;
  const left = r.length - along;
  if (left < 25) return stopNav(true);
  while (NAV.next < r.steps.length - 1 && r.steps[NAV.next].at < along + 5) NAV.next++;
  const st = r.steps[NAV.next], nx = r.steps[NAV.next + 1];
  const toTurn = Math.max(0, st.at - along);
  $('#nArrow').innerHTML = arrowSvg(st.type, '#fff');
  $('#nDist').textContent = fmtDist(toTurn);
  $('#nWhat').textContent = t('turn')[st.type];
  $('#nThen').textContent = nx && nx.at - st.at < 150 ? `${t('then')}: ${t('turn')[nx.type].toLowerCase()}` : '';
  // voice: once ~150 m before, once ~30 m before
  const key = NAV.next + ':' + (toTurn < 40 ? 'now' : toTurn < 180 ? 'soon' : '');
  if (!NAV.spoken[key] && !key.endsWith(':')) { NAV.spoken[key] = 1; say(toTurn < 40 ? t('turn')[st.type] : t('inM')(fmtDist(toTurn), t('turn')[st.type])); }
  // hazards ahead on the route
  for (const rep of allReports()) {
    if (NAV.warned[rep.id] || rep.type === 'nice') continue;
    const rs = snap([rep.lat, rep.lon], r.pts, r.cum, Math.max(0, NAV.seg - 5), NAV.seg + 120);
    if (rs.d < 25 && rs.along > along && rs.along - along < 160) { NAV.warned[rep.id] = 1; const msg = `${t('ahead')}: ${t('reports')[rep.type]}`; toast(`${REPORT_ICONS[rep.type]} ${msg}`, 4000); say(msg); }
  }
  const speedMs = RIDE && RIDE.moving > 30 ? RIDE.dist / RIDE.moving : SPEEDS[PROFILE] / 3.6;
  $('#nLeft').textContent = fmtDist(left);
  $('#nEta').textContent = fmtTime(Date.now() + (left / Math.max(2, speedMs)) * 1000);
  $('#nTime').textContent = fmtDur((Date.now() - NAV.started) / 1000);
  if (FOLLOW) map.setView(ME, Math.max(map.getZoom(), 17), { animate: true });
}
function say(text) {
  if (!store.get('voice', true) || !window.speechSynthesis) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = LOCALE[LANG]; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}

// ---------- ride recording ----------
let RIDE = null;
function startRide(withNav) {
  RIDE = { start: Date.now(), pts: [], dist: 0, moving: 0, max: 0, climb: 0, lastEle: null, nav: !!withNav };
  trackLine.setLatLngs([]);
  startGps();
  if (!withNav) { FOLLOW = true; render(); whenLocated().then((p) => p && map.setView(p, 17)); }
}
function rideTick(p) {
  const pt = [p.coords.latitude, p.coords.longitude];
  const last = RIDE.pts[RIDE.pts.length - 1];
  if (p.coords.accuracy > 40) return;
  if (last) {
    const d = dist(last, pt), dt = (p.timestamp - last[2]) / 1000;
    if (d < 3) return;
    if (dt > 0 && d / dt < 25) { RIDE.dist += d; if (d / dt > 0.8) RIDE.moving += dt; RIDE.max = Math.max(RIDE.max, d / dt); }
  }
  if (p.coords.altitude != null) { if (RIDE.lastEle != null && p.coords.altitude - RIDE.lastEle > 2) RIDE.climb += p.coords.altitude - RIDE.lastEle; if (RIDE.lastEle == null || Math.abs(p.coords.altitude - RIDE.lastEle) > 2) RIDE.lastEle = p.coords.altitude; }
  RIDE.pts.push([pt[0], pt[1], p.timestamp, p.coords.altitude ?? null]);
  trackLine.addLatLng(pt);
  $('#spd').textContent = Math.round(SPEED * 3.6);
  if (!RIDE.nav && MODE === 'browse') { const el = $('#rideStats'); if (el) el.outerHTML = rideStatsHtml(); if (FOLLOW) map.panTo(pt); }
}
function rideStatsHtml() {
  const r = RIDE || { dist: 0, moving: 0, start: Date.now(), max: 0 };
  const avg = r.moving > 0 ? (r.dist / r.moving) * 3.6 : 0;
  return `<div class="stats" id="rideStats"><div class="stat"><b>${fmtDist(r.dist)}</b><span>${esc(t('dist'))}</span></div><div class="stat"><b>${fmtDur((Date.now() - r.start) / 1000)}</b><span>${esc(t('time'))}</span></div><div class="stat"><b>${avg.toFixed(1)}</b><span>${esc(t('avg'))} km/h</span></div></div>`;
}
function finishRide() {
  if (!RIDE) return;
  const r = RIDE; RIDE = null;
  if (r.dist > 100) {
    const rides = store.get('rides', []);
    const step = Math.max(1, Math.floor(r.pts.length / 800)); // keep at most ~800 points
    rides.unshift({ id: r.start.toString(36), start: r.start, end: Date.now(), dist: Math.round(r.dist), moving: Math.round(r.moving), max: +(r.max * 3.6).toFixed(1), climb: Math.round(r.climb), to: DEST?.name || '', pts: r.pts.filter((_, i) => i % step === 0).map((p) => [+p[0].toFixed(5), +p[1].toFixed(5), p[3] != null ? Math.round(p[3]) : null]) });
    store.set('rides', rides.slice(0, 200));
    toast(t('rideSaved'));
  }
  trackLine.setLatLngs([]);
  render();
}
function openRides() {
  const rides = store.get('rides', []);
  const tot = rides.reduce((a, r) => a + r.dist, 0);
  dialog(`<div class="dtop"><h2>${esc(t('rides'))}</h2><button class="x" data-close>×</button></div>
    <div class="stats"><div class="stat"><b>${fmtDist(tot)}</b><span>${esc(t('total'))}</span></div><div class="stat"><b>${rides.length}</b><span>${esc(t('rides'))}</span></div><div class="stat"><b>${(tot / 1000 * 0.12).toFixed(1)} kg</b><span>${esc(t('co2'))}</span></div></div>
    ${rides.map((r, k) => `<div class="item" data-r="${k}"><div class="ic">🚲</div><div class="t"><b>${fmtDist(r.dist)}${r.to ? ' · ' + esc(r.to) : ''}</b><span>${new Date(r.start).toLocaleDateString(LOCALE[LANG], { day: 'numeric', month: 'short' })} ${fmtTime(r.start)} · ${fmtDur(r.moving)} · ${r.moving ? ((r.dist / r.moving) * 3.6).toFixed(1) : 0} km/h</span></div></div>`).join('') || `<p class="muted">${esc(t('noRides'))}</p>`}`, () => {
    $$('[data-r]').forEach((el) => (el.onclick = () => openRide(rides[+el.dataset.r], +el.dataset.r)));
  });
}
function openRide(r, k) {
  closeDialog();
  trackLine.setLatLngs(r.pts.map((p) => [p[0], p[1]]));
  if (r.pts.length) map.fitBounds(trackLine.getBounds(), { padding: [40, 40] });
  dialog(`<div class="dtop"><h2>🚲 ${fmtDist(r.dist)}</h2><button class="x" data-close>×</button></div>
    <div class="stats"><div class="stat"><b>${fmtDur(r.moving)}</b><span>${esc(t('time'))}</span></div><div class="stat"><b>${r.moving ? ((r.dist / r.moving) * 3.6).toFixed(1) : 0}</b><span>${esc(t('avg'))} km/h</span></div><div class="stat"><b>${r.max}</b><span>${esc(t('max'))} km/h</span></div></div>
    <p class="muted">${new Date(r.start).toLocaleString(LOCALE[LANG])} · ${esc(t('climb'))} ${r.climb} m</p>
    <div class="row"><button class="btn light" id="rg" style="flex:1">${esc(t('gpx'))}</button><button class="btn red" id="rd">${esc(t('del'))}</button></div>`, () => {
    $('#rg').onclick = () => downloadGpx(r.pts, r.pts.map((p) => p[2]), 'Pedal ' + new Date(r.start).toISOString().slice(0, 10), r.start);
    $('#rd').onclick = () => { if (!confirm(t('sure'))) return; const a = store.get('rides', []); a.splice(k, 1); store.set('rides', a); trackLine.setLatLngs([]); closeDialog(); };
  });
}
function downloadGpx(pts, ele, name, start) {
  const x = (s) => esc(s);
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Pedal ${VERSION}" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${x(name)}</name><trkseg>\n` +
    pts.map((p, i) => `<trkpt lat="${p[0]}" lon="${p[1]}">${ele && ele[i] != null ? `<ele>${ele[i]}</ele>` : ''}</trkpt>`).join('\n') + '\n</trkseg></trk></gpx>\n';
  const blob = new Blob([gpx], { type: 'application/gpx+xml' }), fname = name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.gpx';
  const file = new File([blob], fname, { type: 'application/gpx+xml' });
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
}

// ---------- hazard reports ----------
let SERVER_REPORTS = [];
const myReports = () => store.get('reports', []).filter((r) => Date.now() - r.at < 3 * 864e5 && !r.gone);
function allReports() { const mine = myReports(); return [...mine, ...SERVER_REPORTS.filter((s) => !mine.some((m) => m.id === s.id))]; }
function drawReports() {
  repLayer.clearLayers();
  for (const r of allReports()) L.marker([r.lat, r.lon], { icon: icon(`<div class="rep">${REPORT_ICONS[r.type] || '❗'}</div>`, 32) }).addTo(repLayer).on('click', () => openReportInfo(r));
}
const agoTxt = (at) => { const m = Math.round((Date.now() - at) / 60e3); return m < 60 ? `${t('ago')} ${m} ${t('min')}` : m < 1440 ? `${t('ago')} ${Math.round(m / 60)} ${t('h')}` : `${t('ago')} ${Math.round(m / 1440)} ${t('d')}`; };
async function openReport() {
  const p = ME || [map.getCenter().lat, map.getCenter().lng];
  dialog(`<div class="dtop"><h2>${esc(t('reportWhat'))}</h2><button class="x" data-close>×</button></div>
    <div class="rgrid">${Object.keys(REPORT_ICONS).map((k) => `<button class="rbtn" data-t="${k}"><i>${REPORT_ICONS[k]}</i>${esc(t('reports')[k])}</button>`).join('')}</div>`, () => {
    $$('[data-t]').forEach((el) => (el.onclick = async () => {
      const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), type: el.dataset.t, lat: +p[0].toFixed(5), lon: +p[1].toFixed(5), at: Date.now(), up: 0 };
      const a = store.get('reports', []); a.push(r); store.set('reports', a.slice(-300));
      closeDialog(); toast(t('reported')); drawReports();
      const srv = store.get('server', '');
      if (srv) fetch(srv.replace(/\/$/, '') + '/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) }).then(() => syncReports(true)).catch(() => {});
    }));
  });
}
function openReportInfo(r) {
  dialog(`<div class="dtop"><h2>${REPORT_ICONS[r.type]} ${esc(t('reports')[r.type])}</h2><button class="x" data-close>×</button></div>
    <p class="muted">${agoTxt(r.at)}${r.up ? ` · 👍 ${r.up}` : ''}</p>
    <div class="row"><button class="btn light" id="up" style="flex:1">👍 ${esc(t('stillThere'))}</button><button class="btn red" id="gone">✓ ${esc(t('gone'))}</button></div>`, () => {
    const vote = (v) => {
      const a = store.get('reports', []); const m = a.find((x) => x.id === r.id);
      if (m) { if (v === 'gone') m.gone = true; else { m.up = (m.up || 0) + 1; m.at = Date.now(); } store.set('reports', a); }
      const srv = store.get('server', '');
      if (srv) fetch(srv.replace(/\/$/, '') + `/api/reports/${encodeURIComponent(r.id)}/${v}`, { method: 'POST' }).then(() => syncReports(true)).catch(() => {});
      if (v === 'gone') SERVER_REPORTS = SERVER_REPORTS.filter((x) => x.id !== r.id);
      closeDialog(); drawReports();
    };
    $('#up').onclick = () => vote('up');
    $('#gone').onclick = () => vote('gone');
  });
}
async function syncReports(force) {
  const srv = store.get('server', '');
  if (!srv) return drawReports();
  if (!force && Date.now() - (syncReports.at || 0) < 60e3) return;
  syncReports.at = Date.now();
  try {
    const b = map.getBounds().pad(0.5);
    const j = await (await fetch(srv.replace(/\/$/, '') + `/api/reports?s=${b.getSouth()}&w=${b.getWest()}&n=${b.getNorth()}&e=${b.getEast()}`)).json();
    SERVER_REPORTS = Array.isArray(j) ? j.filter((r) => REPORT_ICONS[r.type]) : [];
  } catch {}
  drawReports();
}

// ---------- bike places (Overpass) ----------
const POI_Q = { water: 'node["amenity"="drinking_water"]', repair: 'node["amenity"="bicycle_repair_station"]', shop: 'nwr["shop"="bicycle"]', parking: 'node["amenity"="bicycle_parking"]' };
async function loadPoi(force) {
  const on = store.get('poi', []);
  if (!on.length || map.getZoom() < 13) { poiLayer.clearLayers(); return; }
  const b = map.getBounds(), key = on.join() + b.toBBoxString();
  if (!force && loadPoi.key === key) return;
  loadPoi.key = key;
  const bbox = `${b.getSouth()},${b.getWest()},${b.getNorth()},${b.getEast()}`;
  const q = `[out:json][timeout:20];(${on.map((k) => POI_Q[k] + `(${bbox});`).join('')});out center 300;`;
  try {
    const j = await (await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })).json();
    poiLayer.clearLayers();
    for (const e of j.elements || []) {
      const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; if (lat == null) continue;
      const tg = e.tags || {};
      const kind = tg.amenity === 'drinking_water' ? 'water' : tg.amenity === 'bicycle_repair_station' ? 'repair' : tg.shop === 'bicycle' ? 'shop' : 'parking';
      L.marker([lat, lon], { icon: icon(`<div class="poi">${POI_ICONS[kind]}</div>`, 26) }).addTo(poiLayer)
        .bindPopup(`<b>${esc(tg.name || t('poi')[kind])}</b>${tg.opening_hours ? `<br><small>${esc(tg.opening_hours)}</small>` : ''}<br><a href="#" data-to="${lat},${lon}">→ ${esc(t('route'))}</a>`)
        .on('popupopen', (ev) => { const a = ev.popup.getElement().querySelector('[data-to]'); if (a) a.onclick = (x) => { x.preventDefault(); map.closePopup(); planTo([lat, lon], tg.name || t('poi')[kind]); }; });
    }
  } catch {}
}

// ---------- menu ----------
function openMenu() {
  const voice = store.get('voice', true);
  dialog(`<div class="dtop"><h2>${esc(t('settings'))}</h2><button class="x" data-close>×</button></div>
    <label class="f">${esc(t('lang'))}</label><div class="lang">${['lt', 'en', 'ru'].map((l) => `<button data-l="${l}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join('')}</div>
    <label class="f">${esc(t('voice'))}</label><div class="lang"><button data-v="1" aria-pressed="${voice}">${esc(t('voiceOn'))}</button><button data-v="0" aria-pressed="${!voice}">${esc(t('voiceOff'))}</button></div>
    <label class="f">${esc(t('layer'))}</label><div class="lang">${Object.keys(LAYERS).map((k) => `<button data-ly="${k}" aria-pressed="${k === LAYER}">${esc(t('layers')[k])}</button>`).join('')}</div>
    <h3 style="margin:16px 0 4px;font-size:15px">${esc(t('saved'))}</h3>
    ${['home', 'work'].map((k) => `<div class="item"><div class="ic">${k === 'home' ? '🏠' : '💼'}</div><div class="t"><b>${esc(t(k))}</b><span>${store.get(k, null) ? '✓' : '–'}</span></div><button class="btn light" data-set="${k}">✎</button></div>`).join('')}
    ${store.get('favs', []).map((f, i) => `<div class="item"><div class="ic">⭐</div><div class="t"><b>${esc(f.name)}</b></div><button class="btn red" data-delfav="${i}">✕</button></div>`).join('')}
    <label class="f">${esc(t('server'))}</label><input class="i" id="srv" type="url" placeholder="https://" value="${esc(store.get('server', ''))}"><p class="muted">${esc(t('serverHint'))}</p>
    <p class="muted" style="margin-top:16px">${esc(t('about'))}</p><p class="muted">Pedal v${esc(VERSION)} · <a href="https://github.com/Vakajank-cy/mynk" target="_blank" rel="noopener">GitHub</a></p>`, () => {
    $$('[data-l]').forEach((b) => (b.onclick = () => { LANG = b.dataset.l; store.set('lang', LANG); closeDialog(); render(); }));
    $$('[data-v]').forEach((b) => (b.onclick = () => { store.set('voice', b.dataset.v === '1'); openMenu(); }));
    $$('[data-ly]').forEach((b) => (b.onclick = () => { map.removeLayer(LAYERS[LAYER]); LAYER = b.dataset.ly; store.set('layer', LAYER); LAYERS[LAYER].addTo(map); openMenu(); }));
    $$('[data-set]').forEach((b) => (b.onclick = () => { closeDialog(); pickOnMap((p) => { store.set(b.dataset.set, { lat: p[0], lon: p[1] }); toast('✓'); render(); }); }));
    $$('[data-delfav]').forEach((b) => (b.onclick = () => { const a = store.get('favs', []); a.splice(+b.dataset.delfav, 1); store.set('favs', a); openMenu(); render(); }));
    $('#srv').onchange = (e) => { const v = e.target.value.trim(); if (v && !/^https?:\/\//i.test(v)) return toast('https://…'); store.set('server', v); syncReports(true); };
  });
}

// ---------- dialog ----------
function dialog(html, bind) {
  const d = $('#dlg'); $('#dlgIn').innerHTML = html;
  $$('[data-close]', d).forEach((b) => (b.onclick = closeDialog));
  if (!d.open) d.showModal();
  if (bind) bind();
}
function closeDialog() { if ($('#dlg').open) $('#dlg').close(); }
$('#dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') closeDialog(); });

// ---------- start ----------
render();
startGps();
drawReports();
syncReports(true);
loadPoi(true);
setInterval(() => { if (MODE !== 'nav') syncReports(); if (MODE === 'nav' && !ME) navTick(); }, 60e3);
document.addEventListener('visibilitychange', async () => { if (!document.hidden && MODE === 'nav' && !wakeLock) { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} } });
