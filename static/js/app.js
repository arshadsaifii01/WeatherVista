/* ======================================
   MAUSAM — Real-Time Weather App JS
   ====================================== */

const $ = id => document.getElementById(id);

// ── State ──────────────────────────────
let currentCity   = DEFAULT_CITY;
let currentUnits  = "metric";
let currentData   = null;
let refreshTimer  = null;
let clockTimer    = null;
let lastTimezone  = 0;

// ── Init ───────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  buildStars();
  bindEvents();
  fetchWeather(currentCity);
  startAutoRefresh();
});

// ── Events ─────────────────────────────
function bindEvents() {
  $("searchBtn").addEventListener("click", triggerSearch);
  $("cityInput").addEventListener("keydown", e => { if (e.key === "Enter") triggerSearch(); });
  $("btnC").addEventListener("click", () => switchUnit("metric"));
  $("btnF").addEventListener("click", () => switchUnit("imperial"));
}

function triggerSearch() {
  const city = $("cityInput").value.trim();
  if (!city) return;
  currentCity = city;
  fetchWeather(city);
}

function switchUnit(unit) {
  if (unit === currentUnits) return;
  currentUnits = unit;
  $("btnC").classList.toggle("active", unit === "metric");
  $("btnF").classList.toggle("active", unit === "imperial");
  fetchWeather(currentCity);
}

function retry() { fetchWeather(currentCity); }

// ── Fetch ──────────────────────────────
async function fetchWeather(city) {
  showLoader();
  try {
    const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}&units=${currentUnits}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "API error");
    currentData = data;
    renderAll(data);
    showMain();
  } catch (err) {
    showError(err.message);
  }
}

// ── Render ─────────────────────────────
function renderAll(d) {
  // Hero
  $("cityName").textContent     = d.city;
  $("countryTag").textContent   = d.country;
  $("tempVal").textContent      = d.temp;
  $("tempUnit").textContent     = d.unit_symbol;
  $("description").textContent  = d.description;
  $("feelsLike").textContent    = d.feels_like + d.unit_symbol;
  $("tempMax").textContent      = d.temp_max + d.unit_symbol;
  $("tempMin").textContent      = d.temp_min + d.unit_symbol;

  // Weather icon
  $("weatherIcon").src = `https://openweathermap.org/img/wn/${d.icon}@2x.png`;
  $("weatherIcon").alt = d.description;

  // Sun times
  $("sunrise").textContent = formatUnixTime(d.sunrise, d.timezone);
  $("sunset").textContent  = formatUnixTime(d.sunset,  d.timezone);

  // Stats
  $("humidity").textContent  = d.humidity + "%";
  $("windSpeed").textContent = d.wind_speed + " " + d.wind_unit;
  $("pressure").textContent  = d.pressure + " hPa";
  $("visibility").textContent = d.visibility + " km";
  $("clouds").textContent    = d.clouds + "%";

  // Animated bars
  setTimeout(() => {
    $("humidityBar").style.width = d.humidity + "%";
    $("cloudsBar").style.width   = d.clouds + "%";
  }, 100);

  // Wind compass
  $("windNeedle").style.transform =
    `translateX(-50%) rotate(${d.wind_deg}deg)`;

  // Pressure arc  (1000 hPa ≈ min, 1040 ≈ max for visual)
  const pMin = 970, pMax = 1050;
  const pPct = Math.min(Math.max((d.pressure - pMin) / (pMax - pMin), 0), 1);
  const arcLen = 94; // full arc length
  setTimeout(() => {
    $("pressureArc").setAttribute("stroke-dasharray", `${pPct * arcLen} ${arcLen}`);
  }, 100);

  // Visibility dots (max 10 km)
  renderVisDots(d.visibility);

  // Local clock
  lastTimezone = d.timezone;
  startClock(d.timezone);

  // Sky background
  updateSky(d.sunrise, d.sunset, d.timezone, d.icon);

  // Rain effect
  updateRain(d.icon);

  // Forecast
  renderForecast(d.forecast, d.unit_symbol);
}

function renderForecast(list, unit) {
  const row = $("forecastRow");
  row.innerHTML = "";
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  list.forEach((item, i) => {
    const date = new Date(item.date + "T12:00:00Z");
    const div = document.createElement("div");
    div.className = "forecast-item";
    div.style.animationDelay = (i * 0.08) + "s";
    div.innerHTML = `
      <div class="forecast-date">${days[date.getUTCDay()]}<br>${date.getUTCDate()} ${shortMonth(date)}</div>
      <img class="forecast-icon" src="https://openweathermap.org/img/wn/${item.icon}@2x.png" alt="${item.description}" />
      <div class="forecast-desc">${item.description}</div>
      <div class="forecast-temps">${item.temp_max}${unit} <span>/ ${item.temp_min}${unit}</span></div>
    `;
    row.appendChild(div);
  });
}

function renderVisDots(km) {
  const wrap = $("visibilityDots");
  wrap.innerHTML = "";
  const steps = 10;
  const active = Math.min(Math.round(km), steps);
  for (let i = 0; i < steps; i++) {
    const d = document.createElement("div");
    d.className = "vis-dot" + (i < active ? " active" : "");
    wrap.appendChild(d);
  }
}

// ── Clock ──────────────────────────────
function startClock(timezone) {
  if (clockTimer) clearInterval(clockTimer);
  tickClock(timezone);
  clockTimer = setInterval(() => tickClock(timezone), 10000);
}

function tickClock(timezone) {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const local = new Date(utcMs + timezone * 1000);
  const h = local.getHours(), m = local.getMinutes();

  // Display
  $("localTime").textContent = `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;

  // Analog hands
  const hourDeg = (h % 12) * 30 + m * 0.5;
  const minDeg  = m * 6;
  $("clockHour").style.transform = `translateX(-50%) rotate(${hourDeg}deg)`;
  $("clockMin").style.transform  = `translateX(-50%) rotate(${minDeg}deg)`;
}

// ── Sky / Time of day ──────────────────
function updateSky(sunriseUnix, sunsetUnix, timezone, icon) {
  const nowUtcMs = Date.now();
  const utcOffset = (new Date()).getTimezoneOffset() * 60000;
  const localMs = nowUtcMs + utcOffset + timezone * 1000;
  const isNight = (localMs / 1000) < sunriseUnix || (localMs / 1000) > sunsetUnix;
  document.querySelector(".sky-bg").classList.toggle("night", isNight);
}

// ── Rain / Snow effect ─────────────────
function updateRain(icon) {
  const layer = $("rainLayer");
  layer.innerHTML = "";
  const isRain = icon.includes("09") || icon.includes("10") || icon.includes("11");
  const isSnow = icon.includes("13");

  if (!isRain && !isSnow) return;

  const count = isRain ? 80 : 40;
  for (let i = 0; i < count; i++) {
    const drop = document.createElement("div");
    drop.className = "raindrop";
    drop.style.cssText = `
      left: ${Math.random() * 100}%;
      height: ${isRain ? Math.random() * 16 + 8 : 5}px;
      opacity: ${Math.random() * 0.5 + 0.2};
      animation-duration: ${Math.random() * 0.6 + (isSnow ? 2 : 0.5)}s;
      animation-delay: ${Math.random() * 2}s;
      background: ${isSnow ? "rgba(220,240,255,0.8)" : "rgba(180,210,255,0.6)"};
      width: ${isSnow ? "4px" : "1.5px"};
      border-radius: ${isSnow ? "50%" : "2px"};
    `;
    layer.appendChild(drop);
  }
}

// ── Stars ──────────────────────────────
function buildStars() {
  const wrap = $("stars");
  for (let i = 0; i < 120; i++) {
    const s = document.createElement("div");
    s.className = "star";
    const sz = Math.random() * 2.5 + .5;
    s.style.cssText = `
      width:${sz}px; height:${sz}px;
      top:${Math.random() * 100}%; left:${Math.random() * 100}%;
      --dur:${(Math.random() * 3 + 2).toFixed(1)}s;
      --delay:-${(Math.random() * 4).toFixed(1)}s;
    `;
    wrap.appendChild(s);
  }
}

// ── Auto-refresh every 10 min ──────────
function startAutoRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => fetchWeather(currentCity), 10 * 60 * 1000);
}

// ── Helpers ────────────────────────────
function formatUnixTime(unix, timezone) {
  const d = new Date((unix + timezone) * 1000);
  const h = d.getUTCHours(), m = d.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  return `${String(h % 12 || 12).padStart(2,"0")}:${String(m).padStart(2,"0")} ${ampm}`;
}

function shortMonth(d) {
  return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()];
}

// ── UI states ──────────────────────────
function showLoader() {
  $("loaderWrap").style.display  = "flex";
  $("weatherMain").style.display = "none";
  $("errorCard").style.display   = "none";
}

function showMain() {
  $("loaderWrap").style.display  = "none";
  $("weatherMain").style.display = "flex";
  $("errorCard").style.display   = "none";
}

function showError(msg) {
  $("loaderWrap").style.display  = "none";
  $("weatherMain").style.display = "none";
  $("errorCard").style.display   = "block";
  $("errorMsg").textContent      = msg;
}
