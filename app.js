/* ============================================================
   SKYE WEATHER — app.js
   API: OpenWeatherMap
   ============================================================ */

const API_KEY = '19a6dcc332eb98a3961bd831bfd7931c';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM elements ────────────────────────────────────────────── */
const cityInput     = document.getElementById('cityInput');
const searchBtn     = document.getElementById('searchBtn');
const errorMsg      = document.getElementById('errorMsg');
const weatherCard   = document.getElementById('weatherCard');
const skeletonCard  = document.getElementById('skeletonCard');
const placeholderSt = document.getElementById('placeholderState');
const localTimeEl   = document.getElementById('localTime');

/* Weather display elements */
const cityNameEl    = document.getElementById('cityName');
const countryDate   = document.getElementById('countryDate');
const weatherIcon   = document.getElementById('weatherIcon');
const tempValue     = document.getElementById('tempValue');
const weatherDesc   = document.getElementById('weatherDesc');
const feelsPill     = document.getElementById('feelsPill');
const humidity      = document.getElementById('humidity');
const windSpeed     = document.getElementById('windSpeed');
const visibility    = document.getElementById('visibility');
const pressure      = document.getElementById('pressure');
const sunriseEl     = document.getElementById('sunrise');
const sunsetEl      = document.getElementById('sunset');

/* Unit toggle */
const btnC = document.getElementById('btnC');
const btnF = document.getElementById('btnF');

// Application state ───────────────────────────────────────────────── */
let currentTempC   = null;
let currentFeelsC  = null;
let currentWindMs  = null;
let currentUnit    = 'C';

// Live clock ───────────────────────────────────────────────── */
function updateClock() {
  const now = new Date();
  localTimeEl.textContent = now.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}
updateClock();
setInterval(updateClock, 1000);

// Weather theme mapping ───────────────────── */
const THEMES = {
  clear:        { orb1: '#7c3a00', orb2: '#b85a00', orb3: '#5a2a00', accent: '#ffb347' },
  clouds:       { orb1: '#1a2a4a', orb2: '#2a3a5a', orb3: '#0d1f3c', accent: '#90b4d6' },
  rain:         { orb1: '#0a1a3a', orb2: '#102040', orb3: '#061228', accent: '#4fc3f7' },
  drizzle:      { orb1: '#0a1a3a', orb2: '#102040', orb3: '#061228', accent: '#81d4fa' },
  thunderstorm: { orb1: '#1a0a3a', orb2: '#280e50', orb3: '#0d0628', accent: '#b39ddb' },
  snow:         { orb1: '#1a2a3a', orb2: '#2a3a4a', orb3: '#0d1f2c', accent: '#e0f7fa' },
  mist:         { orb1: '#1a2535', orb2: '#202d40', orb3: '#141d2c', accent: '#b0bec5' },
  haze:         { orb1: '#2a1a0a', orb2: '#3a2a10', orb3: '#1a1005', accent: '#ffcc80' },
  default:      { orb1: '#1a3a8f', orb2: '#0a2060', orb3: '#0d3060', accent: '#00d4ff' },
};

function applyTheme(conditionMain) {
  const key   = (conditionMain || '').toLowerCase();
  const theme = THEMES[key] || THEMES.default;
  const root  = document.documentElement;

  root.style.setProperty('--orb1',   theme.orb1);
  root.style.setProperty('--orb2',   theme.orb2);
  root.style.setProperty('--orb3',   theme.orb3);
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--cyan',   theme.accent);
  root.style.setProperty('--cyan-dim', hexToRgba(theme.accent, 0.15));
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Helper functions ──────────────────────────────────── */
const toF   = c => Math.round(c * 9/5 + 32);
const toKph = ms => (ms * 3.6).toFixed(1);
const toMph = ms => (ms * 2.237).toFixed(1);

function formatTemp(c) {
  return currentUnit === 'C' ? `${Math.round(c)}°` : `${toF(c)}°`;
}

function formatWind(ms) {
  return currentUnit === 'C'
    ? `${toKph(ms)} km/h`
    : `${toMph(ms)} mph`;
}

/* ── Unix timestamp → local 12-hr time ───────────────────── */
function unixToTime(unix, offset) {
  const d = new Date((unix + offset) * 1000);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2,'0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${m} ${ampm}`;
}

/* ── Show / hide UI sections ──────────────────────────────── */
function showSkeleton() {
  skeletonCard.style.display  = 'flex';
  weatherCard.style.display   = 'none';
  placeholderSt.style.display = 'none';
}

function hideSkeleton() {
  skeletonCard.style.display = 'none';
}

function showError(msg) {
  errorMsg.textContent = `⚠ ${msg}`;
  errorMsg.classList.add('show');
  hideSkeleton();
  weatherCard.style.display   = 'none';
  placeholderSt.style.display = 'flex';
}

function clearError() {
  errorMsg.classList.remove('show');
  errorMsg.textContent = '';
}

/* ── Render weather data ──────────────────────────────────── */
function renderWeather(data) {
  hideSkeleton();
  clearError();

  const { name, sys, weather, main, wind, visibility: vis, timezone } = data;
  const cond   = weather[0];
  const offset = timezone; // seconds offset from UTC

  /* Store raw values for unit toggle */
  currentTempC  = main.temp;
  currentFeelsC = main.feels_like;
  currentWindMs = wind.speed;

  /* City & location */
  cityNameEl.textContent  = name;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' });
  countryDate.textContent = `${sys.country} · ${dateStr}`;

  /* Icon */
  weatherIcon.src = `https://openweathermap.org/img/wn/${cond.icon}@2x.png`;
  weatherIcon.alt = cond.description;

  /* Temperature & description */
  tempValue.textContent   = formatTemp(currentTempC);
  weatherDesc.textContent = cond.description;
  feelsPill.textContent   = `Feels like ${formatTemp(currentFeelsC)}`;

  /* Stats */
  humidity.textContent  = `${main.humidity}%`;
  windSpeed.textContent = formatWind(currentWindMs);
  visibility.textContent = vis ? `${(vis / 1000).toFixed(1)} km` : '—';

  /* Extra pills */
  pressure.textContent  = `${main.pressure} hPa`;
  sunriseEl.textContent = `↑ ${unixToTime(sys.sunrise, offset)}`;
  sunsetEl.textContent  = `↓ ${unixToTime(sys.sunset, offset)}`;

  /* Apply dynamic theme */
  applyTheme(cond.main);

  /* Show card */
  weatherCard.style.display   = 'block';
  placeholderSt.style.display = 'none';

  /* Animate icon glow to match accent */
  document.querySelector('.icon-glow').style.background =
    `radial-gradient(circle, ${hexToRgba(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), 0.25)}, transparent 70%)`;
}

/* ── Fetch weather ────────────────────────────────────────── */
async function fetchWeather(city) {
  if (!city.trim()) return;

  clearError();
  showSkeleton();

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

  try {
    const res = await fetch(url);

    if (res.status === 404) {
      showError(`City "${city}" not found. Check the spelling and try again.`);
      return;
    }

    if (res.status === 401) {
      showError('Invalid API key. Please check your OpenWeatherMap API key in app.js.');
      return;
    }

    if (!res.ok) {
      showError(`Something went wrong (${res.status}). Please try again.`);
      return;
    }

    const data = await res.json();
    renderWeather(data);
  } catch (err) {
    showError('Network error. Please check your connection and try again.');
    console.error('Fetch error:', err);
  }
}

/* ── Unit toggle ─────────────────────────────────────────── */
function updateDisplayedUnits() {
  if (currentTempC === null) return;

  tempValue.textContent   = formatTemp(currentTempC);
  feelsPill.textContent   = `Feels like ${formatTemp(currentFeelsC)}`;
  windSpeed.textContent   = formatWind(currentWindMs);
}

btnC.addEventListener('click', () => {
  if (currentUnit === 'C') return;
  currentUnit = 'C';
  btnC.classList.add('active');
  btnF.classList.remove('active');
  updateDisplayedUnits();
});

btnF.addEventListener('click', () => {
  if (currentUnit === 'F') return;
  currentUnit = 'F';
  btnF.classList.add('active');
  btnC.classList.remove('active');
  updateDisplayedUnits();
});

/* ── Events ──────────────────────────────────────────────── */
searchBtn.addEventListener('click', () => fetchWeather(cityInput.value));

cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchWeather(cityInput.value);
});

/* Auto-clear error on input change */
cityInput.addEventListener('input', () => {
  if (errorMsg.classList.contains('show')) clearError();
});


