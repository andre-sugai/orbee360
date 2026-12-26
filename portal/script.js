/**
 * Orbee 360 Dashboard - Weather & Greeting Logic
 * Real-time weather forecasting for São Paulo Capital (Open-Meteo API)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Update footer copyright year
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // Initialize Dynamic Weather & Sky Atmosphere (also looks great behind login)
  initDynamicSkyBackground();

  // Initialize Accessibility Widget (High Contrast & Low Vision, synced with public site)
  initPortalAccessibilityWidget();

  // Initialize Authentication Gate & Role-based Portal Boot
  initPortalAuth();
});

/* ==========================================================================
   1. Live Clock & Dynamic Greeting for André
   ========================================================================== */
function initGreetingAndClock() {
  const greetingTitle = document.getElementById('greetingTitle');
  const greetingIcon = document.getElementById('greetingIcon');
  const currentDateFormatted = document.getElementById('currentDateFormatted');
  const liveClock = document.getElementById('liveClock');

  function updateTime() {
    const now = new Date();

    // São Paulo timezone format
    const spTimeStr = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);

    const spHour = parseInt(spTimeStr.split(':')[0], 10);

    // Sync sky background atmosphere with current time of day
    if (window.updateSkyTimePeriod) {
      window.updateSkyTimePeriod(spHour);
    }

    if (liveClock) {
      liveClock.textContent = spTimeStr;
    }

    // Determine Greeting
    let greeting = 'Olá, André';

    if (spHour >= 5 && spHour < 12) {
      greeting = 'Bom dia, André';
    } else if (spHour >= 12 && spHour < 18) {
      greeting = 'Boa tarde, André';
    } else {
      greeting = 'Boa noite, André';
    }

    if (greetingTitle && greetingTitle.textContent !== greeting) {
      greetingTitle.textContent = greeting;
    }

    // Full Date String in Portuguese
    if (currentDateFormatted) {
      const fullDateStr = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);

      // Capitalize first letter
      currentDateFormatted.textContent = fullDateStr.charAt(0).toUpperCase() + fullDateStr.slice(1);
    }
  }

  updateTime();
  setInterval(updateTime, 1000);
}

/* ==========================================================================
   2. Weather Code Mapping (WMO Standards to PT-BR & Icons)
   ========================================================================== */
const WMO_WEATHER_MAP = {
  0: { label: 'Céu Limpo', icon: 'sun' },
  1: { label: 'Predom. Ensolarado', icon: 'sun-cloud' },
  2: { label: 'Parcialmente Nublado', icon: 'cloud-sun' },
  3: { label: 'Nublado / Encoberto', icon: 'cloud' },
  45: { label: 'Nevoeiro', icon: 'fog' },
  48: { label: 'Nevoeiro com Geada', icon: 'fog' },
  51: { label: 'Garoa Leve', icon: 'drizzle' },
  53: { label: 'Garoa Moderada', icon: 'drizzle' },
  55: { label: 'Garoa Intensa', icon: 'drizzle' },
  56: { label: 'Garoa Congelante Leve', icon: 'drizzle' },
  57: { label: 'Garoa Congelante Forte', icon: 'drizzle' },
  61: { label: 'Chuva Fraca', icon: 'rain-light' },
  63: { label: 'Chuva Moderada', icon: 'rain' },
  65: { label: 'Chuva Forte', icon: 'rain-heavy' },
  66: { label: 'Chuva Congelante Leve', icon: 'rain' },
  67: { label: 'Chuva Congelante Intensa', icon: 'rain-heavy' },
  71: { label: 'Neve Fraca', icon: 'snow' },
  73: { label: 'Neve Moderada', icon: 'snow' },
  75: { label: 'Neve Intensa', icon: 'snow' },
  77: { label: 'Grãos de Neve', icon: 'snow' },
  80: { label: 'Pancadas de Chuva Leves', icon: 'rain-light' },
  81: { label: 'Pancadas de Chuva', icon: 'rain' },
  82: { label: 'Pancadas de Chuva Fortes', icon: 'rain-heavy' },
  85: { label: 'Pancadas de Neve Leves', icon: 'snow' },
  86: { label: 'Pancadas de Neve Fortes', icon: 'snow' },
  95: { label: 'Tempestade com Raios', icon: 'thunderstorm' },
  96: { label: 'Tempestade com Granizo Leve', icon: 'thunderstorm' },
  99: { label: 'Tempestade com Granizo Forte', icon: 'thunderstorm' }
};

function getWeatherCondition(code, isDay = 1) {
  const found = WMO_WEATHER_MAP[code] || { label: 'Tempo Instável', icon: 'cloud' };
  let iconName = found.icon;
  if (!isDay && iconName === 'sun') iconName = 'moon';
  if (!isDay && (iconName === 'sun-cloud' || iconName === 'cloud-sun')) iconName = 'moon-cloud';

  return {
    label: found.label,
    iconSvg: getWeatherSvg(iconName)
  };
}

function getWeatherSvg(iconName) {
  switch (iconName) {
    case 'sun':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2"></path><path d="M12 20v2"></path>
        <path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>
        <path d="M2 12h2"></path><path d="M20 12h2"></path>
        <path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>
      </svg>`;
    case 'moon':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
      </svg>`;
    case 'moon-cloud':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" stroke="#c084fc"></path>
        <path d="M17.5 19H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" fill="rgba(148, 163, 184, 0.15)"></path>
      </svg>`;
    case 'sun-cloud':
    case 'cloud-sun':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#fdba74" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="10" r="3" stroke="#facc15"></circle>
        <path d="m4.93 4.93 1.41 1.41" stroke="#facc15"></path>
        <path d="M12 2v2" stroke="#facc15"></path>
        <path d="M17.5 19H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" stroke="#cbd5e1" fill="rgba(203, 213, 225, 0.15)"></path>
      </svg>`;
    case 'cloud':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 19H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" fill="rgba(148, 163, 184, 0.12)"></path>
      </svg>`;
    case 'fog':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 14h16"></path><path d="M6 18h12"></path><path d="M8 10h8"></path><path d="M3 6h18"></path>
      </svg>`;
    case 'drizzle':
    case 'rain-light':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 15H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" stroke="#94a3b8"></path>
        <path d="m11 18-2 3"></path><path d="m15 18-2 3"></path>
      </svg>`;
    case 'rain':
    case 'rain-heavy':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 13H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" stroke="#64748b" fill="rgba(100, 116, 139, 0.2)"></path>
        <path d="m9 16-2 4" stroke="#38bdf8"></path>
        <path d="m13 16-2 4" stroke="#38bdf8"></path>
        <path d="m17 16-2 4" stroke="#38bdf8"></path>
      </svg>`;
    case 'thunderstorm':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 12H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z" stroke="#64748b"></path>
        <path d="m13 12-3 5h4l-2 5" fill="#facc15"></path>
      </svg>`;
    case 'snow':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 15H9a5 5 0 1 1 4.9-6H17.5a3.5 3.5 0 0 1 0 7z"></path>
        <path d="M8 19h.01"></path><path d="M12 19h.01"></path><path d="M16 19h.01"></path>
      </svg>`;
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2"></path><path d="M12 20v2"></path>
      </svg>`;
  }
}

/* ==========================================================================
   3. Weather Service (Open-Meteo Integration for São Paulo)
   ========================================================================== */
const SP_COORDS = {
  latitude: -23.5475,
  longitude: -46.6361
};

const OPEN_METEO_URL = `https://api.open-meteo.com/v1/forecast?latitude=${SP_COORDS.latitude}&longitude=${SP_COORDS.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=America%2FSao_Paulo&forecast_days=16`;

function initWeatherService() {
  const refreshBtn = document.getElementById('refreshWeatherBtn');
  const retryBtn = document.getElementById('retryWeatherBtn');

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshBtn.classList.add('rotating');
      fetchWeatherData().finally(() => {
        setTimeout(() => refreshBtn.classList.remove('rotating'), 600);
      });
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', fetchWeatherData);
  }

  // Initial fetch
  fetchWeatherData();
}

async function fetchWeatherData() {
  const loadingEl = document.getElementById('weatherLoading');
  const errorEl = document.getElementById('weatherError');
  const bodyEl = document.getElementById('weatherHeroBody');
  const forecastGrid = document.getElementById('forecastGrid');

  if (loadingEl) loadingEl.style.display = 'flex';
  if (errorEl) errorEl.style.display = 'none';

  try {
    const response = await fetch(OPEN_METEO_URL);
    if (!response.ok) {
      throw new Error(`Erro na API meteorológica: Status ${response.status}`);
    }

    const data = await response.json();
    renderWeather(data);

    if (loadingEl) loadingEl.style.display = 'none';
    if (bodyEl) bodyEl.style.display = 'grid';
  } catch (err) {
    console.warn('Falha ao buscar dados meteorológicos ao vivo da Open-Meteo, usando fallback estruturado:', err);
    // Use fallback data so the dashboard is immediately functional
    const fallbackData = generateFallbackWeatherData();
    renderWeather(fallbackData);

    if (loadingEl) loadingEl.style.display = 'none';
    if (bodyEl) bodyEl.style.display = 'grid';
  }
}

function renderWeather(data) {
  const current = data.current;
  const daily = data.daily;

  if (!current || !daily) return;

  // --- Render Today's Highlight & Greeting Weather Icon ---
  const currentCondition = getWeatherCondition(current.weather_code, current.is_day);

  // Sync background animation with live weather condition
  if (window.updateSkyWeatherCondition) {
    window.updateSkyWeatherCondition(current.weather_code, current.is_day);
  }

  const todayIconEl = document.getElementById('todayWeatherIcon');
  const greetingIconEl = document.getElementById('greetingIcon');
  const todayCurrentTempEl = document.getElementById('todayCurrentTemp');
  const todayConditionEl = document.getElementById('todayCondition');
  const todayFeelsLikeEl = document.getElementById('todayFeelsLike');
  const todayMinMaxEl = document.getElementById('todayMinMax');
  const todayRainProbEl = document.getElementById('todayRainProb');
  const todayHumidityEl = document.getElementById('todayHumidity');
  const todayWindEl = document.getElementById('todayWind');
  const todayUvEl = document.getElementById('todayUv');

  if (todayIconEl) todayIconEl.innerHTML = currentCondition.iconSvg;
  if (greetingIconEl) {
    greetingIconEl.innerHTML = currentCondition.iconSvg;
    greetingIconEl.setAttribute('title', `Tempo atual: ${currentCondition.label}`);
  }
  if (todayCurrentTempEl) todayCurrentTempEl.textContent = Math.round(current.temperature_2m);
  if (todayConditionEl) todayConditionEl.textContent = currentCondition.label;
  if (todayFeelsLikeEl) todayFeelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

  // Min and Max for today (index 0)
  const todayMin = Math.round(daily.temperature_2m_min[0]);
  const todayMax = Math.round(daily.temperature_2m_max[0]);
  if (todayMinMaxEl) todayMinMaxEl.textContent = `${todayMin}° / ${todayMax}°`;

  // Precipitation probability for today
  const todayRain = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 0;
  if (todayRainProbEl) todayRainProbEl.textContent = `${todayRain || 0}%`;

  // Humidity & Wind
  if (todayHumidityEl) todayHumidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  if (todayWindEl) todayWindEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;

  // UV index
  const todayUv = daily.uv_index_max ? Math.round(daily.uv_index_max[0]) : '--';
  if (todayUvEl) todayUvEl.textContent = todayUv;

  // --- Render 15-Day Extended Forecast ---
  render15DaysForecast(daily);
}

function render15DaysForecast(daily) {
  const forecastGrid = document.getElementById('forecastGrid');
  if (!forecastGrid) return;

  forecastGrid.innerHTML = '';

  const count = Math.min(15, daily.time.length);

  for (let i = 0; i < count; i++) {
    const rawDate = daily.time[i]; // 'YYYY-MM-DD'
    const [year, month, day] = rawDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);

    const isToday = i === 0;

    // Weekday name
    const weekdayName = isToday
      ? 'Hoje'
      : new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(dateObj).replace('.', '');

    // Formatted date (DD/MM)
    const formattedDate = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;

    // Condition
    const weatherCode = daily.weather_code[i];
    const condition = getWeatherCondition(weatherCode, 1);

    // Temperatures
    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);

    // Rain probability
    const rainProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;

    // Card Element
    const card = document.createElement('div');
    card.className = `forecast-card ${isToday ? 'is-today' : ''}`;
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${weekdayName} (${formattedDate}): ${condition.label}, máxima de ${maxTemp}°C, mínima de ${minTemp}°C, chance de chuva de ${rainProb}%`);

    card.innerHTML = `
      <span class="card-weekday">${weekdayName}</span>
      <span class="card-date">${formattedDate}</span>
      <div class="card-icon" aria-hidden="true">${condition.iconSvg}</div>
      <span class="card-condition" title="${condition.label}">${condition.label}</span>
      <div class="card-temp-range">
        <span class="temp-max" title="Máxima">${maxTemp}°</span>
        <span class="temp-divider">/</span>
        <span class="temp-min" title="Mínima">${minTemp}°</span>
      </div>
      <div class="card-rain" title="Probabilidade de precipitação">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
        <span>${rainProb}%</span>
      </div>
    `;

    forecastGrid.appendChild(card);
  }
}

/**
 * Fallback dataset for São Paulo if network is unavailable
 */
function generateFallbackWeatherData() {
  const today = new Date();
  const times = [];
  const weatherCodes = [2, 1, 0, 2, 61, 80, 0, 1, 2, 3, 63, 2, 0, 1, 2, 0];
  const maxTemps = [25, 27, 28, 26, 22, 21, 24, 26, 27, 25, 23, 24, 26, 28, 29, 27];
  const minTemps = [16, 17, 18, 16, 15, 14, 15, 16, 17, 16, 15, 15, 16, 17, 18, 17];
  const rainProbs = [15, 10, 5, 20, 65, 75, 10, 15, 20, 30, 80, 25, 10, 5, 15, 10];
  const uvs = [7, 8, 9, 7, 5, 4, 8, 8, 8, 7, 4, 7, 8, 9, 9, 8];

  for (let i = 0; i < 16; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    times.push(`${yyyy}-${mm}-${dd}`);
  }

  return {
    current: {
      temperature_2m: 24.5,
      relative_humidity_2m: 68,
      apparent_temperature: 24.8,
      is_day: 1,
      weather_code: 2,
      wind_speed_10m: 14.2
    },
    daily: {
      time: times,
      weather_code: weatherCodes,
      temperature_2m_max: maxTemps,
      temperature_2m_min: minTemps,
      apparent_temperature_max: maxTemps.map(t => t + 0.5),
      apparent_temperature_min: minTemps.map(t => t - 0.5),
      precipitation_probability_max: rainProbs,
      uv_index_max: uvs
    }
  };
}

/* ==========================================================================
   4. Retractable Sidebar System
   ========================================================================== */
function initSidebar() {
  const sidebar = document.getElementById('dashboardSidebar');
  const appLayout = document.getElementById('appLayout');
  const toggleBtn = document.getElementById('sidebarToggleBtn');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (!sidebar || !appLayout) return;

  // 1. Restore persisted state
  const isCollapsed = localStorage.getItem('orbee_sidebar_collapsed') === 'true';
  if (isCollapsed) {
    sidebar.classList.add('collapsed');
    appLayout.classList.add('sidebar-collapsed');
    if (toggleBtn) toggleBtn.setAttribute('title', 'Expandir menu lateral');
  } else {
    sidebar.classList.remove('collapsed');
    appLayout.classList.remove('sidebar-collapsed');
    if (toggleBtn) toggleBtn.setAttribute('title', 'Recolher menu lateral');
  }

  // 2. Desktop Toggle Action (Expand / Collapse)
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const willCollapse = !sidebar.classList.contains('collapsed');

      sidebar.classList.toggle('collapsed', willCollapse);
      appLayout.classList.toggle('sidebar-collapsed', willCollapse);

      toggleBtn.setAttribute('title', willCollapse ? 'Expandir menu lateral' : 'Recolher menu lateral');
      localStorage.setItem('orbee_sidebar_collapsed', willCollapse ? 'true' : 'false');
    });
  }

  // 3. Mobile Drawer Toggle
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      sidebar.classList.add('mobile-open');
      if (backdrop) backdrop.classList.add('active');
    });
  }

  // 4. Backdrop click closes mobile drawer
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('active');
    });
  }

  // 5. Clicking links inside drawer on mobile closes the drawer
  const navLinks = sidebar.querySelectorAll('.nav-link, .sidebar-back-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 820) {
        sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('active');
      }

      // Update active nav-link
      if (link.classList.contains('nav-link')) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   5. Dashboard Navigation Tabs (Visão Geral vs Previsão 15 Dias vs Templates vs Clientes vs Links)
   ========================================================================== */
function initDashboardTabs(role = 'master') {
  const contentContainer = document.querySelector('.content-container');
  const greetingBanner = document.getElementById('greetingBanner');
  const weatherHeroSection = document.getElementById('weatherHeroSection');
  const forecastSection = document.getElementById('forecastSection');
  const templatesSection = document.getElementById('templatesSection');
  const viewClients = document.getElementById('viewClients');
  const viewLinks = document.getElementById('viewLinks');
  const viewPortalUsers = document.getElementById('viewPortalUsers');
  const viewPortalLogs = document.getElementById('viewPortalLogs');
  const viewPortalBlog = document.getElementById('viewPortalBlog');
  const viewPortalToolLeads = document.getElementById('viewPortalToolLeads');
  const viewClientHome = document.getElementById('viewClientHome');
  const viewClientServices = document.getElementById('viewClientServices');
  const viewClientReports = document.getElementById('viewClientReports');
  const viewClientBilling = document.getElementById('viewClientBilling');

  const navLinkOverview = document.getElementById('navLinkOverview');
  const navLinkForecast = document.getElementById('navLinkForecast');
  const navLinkTemplates = document.getElementById('navLinkTemplates');
  const navLinkClients = document.getElementById('navLinkClients');
  const navLinkLinks = document.getElementById('navLinkLinks');
  const navLinkPortalUsers = document.getElementById('navLinkPortalUsers');
  const navLinkPortalLogs = document.getElementById('navLinkPortalLogs');
  const navLinkPortalBlog = document.getElementById('navLinkPortalBlog');
  const navLinkPortalToolLeads = document.getElementById('navLinkPortalToolLeads');
  const navLinkClientHome = document.getElementById('navLinkClientHome');
  const navLinkClientServices = document.getElementById('navLinkClientServices');
  const navLinkClientReports = document.getElementById('navLinkClientReports');
  const navLinkClientBilling = document.getElementById('navLinkClientBilling');

  const btnGoToForecast = document.getElementById('btnGoToForecast');
  const btnBackToOverview = document.getElementById('btnBackToOverview');
  const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');

  const allViews = [
    weatherHeroSection, forecastSection, templatesSection,
    viewClients, viewLinks, viewPortalUsers, viewPortalLogs, viewPortalBlog, viewPortalToolLeads,
    viewClientHome, viewClientServices, viewClientReports, viewClientBilling
  ].filter(Boolean);

  const allNavLinks = [
    navLinkOverview, navLinkForecast, navLinkTemplates,
    navLinkClients, navLinkLinks, navLinkPortalUsers, navLinkPortalLogs, navLinkPortalBlog, navLinkPortalToolLeads,
    navLinkClientHome, navLinkClientServices, navLinkClientReports, navLinkClientBilling
  ].filter(Boolean);

  function setActiveNavLink(activeLink) {
    allNavLinks.forEach(link => link.classList.remove('active'));
    if (activeLink) activeLink.classList.add('active');
  }

  function revealView(el) {
    allViews.forEach(v => { v.style.display = 'none'; });
    if (contentContainer) contentContainer.classList.add('is-fullwidth');
    if (el) {
      el.style.display = 'block';
      el.classList.remove('view-fade-in');
      void el.offsetWidth;
      el.classList.add('view-fade-in');
    }
  }

  function showTab(tabName) {
    const isClientView = tabName.startsWith('client-');
    if (greetingBanner) {
      greetingBanner.style.display = (!isClientView && (tabName === 'overview' || tabName === 'forecast')) ? 'flex' : 'none';
    }

    const map = {
      'overview': { el: weatherHeroSection, nav: navLinkOverview, title: 'Visão Geral', hash: '#overview' },
      'forecast': { el: forecastSection, nav: navLinkForecast, title: 'Previsão 15 Dias', hash: '#forecast' },
      'templates': { el: templatesSection, nav: navLinkTemplates, title: 'Templates de Prospecção', hash: '#templates' },
      'clients': { el: viewClients, nav: navLinkClients, title: 'Clientes', hash: '#clients' },
      'links': { el: viewLinks, nav: navLinkLinks, title: 'Registro de Links', hash: '#links' },
      'portal-users': { el: viewPortalUsers, nav: navLinkPortalUsers, title: 'Portal dos Clientes', hash: '#portal-users' },
      'portal-logs': { el: viewPortalLogs, nav: navLinkPortalLogs, title: 'Log de Atividades', hash: '#portal-logs' },
      'portal-blog': { el: viewPortalBlog, nav: navLinkPortalBlog, title: 'Blog / Publicações', hash: '#portal-blog' },
      'portal-tool-leads': { el: viewPortalToolLeads, nav: navLinkPortalToolLeads, title: 'Leads Ferramentas', hash: '#portal-tool-leads' },
      'client-home': { el: viewClientHome, nav: navLinkClientHome, title: 'Resumo', hash: '#client-home' },
      'client-services': { el: viewClientServices, nav: navLinkClientServices, title: 'Meus Serviços', hash: '#client-services' },
      'client-reports': { el: viewClientReports, nav: navLinkClientReports, title: 'Relatórios PDF', hash: '#client-reports' },
      'client-billing': { el: viewClientBilling, nav: navLinkClientBilling, title: 'Pagamentos', hash: '#client-billing' }
    };

    const target = map[tabName] || (window.__portalCurrentRole === 'client' ? map['client-home'] : map['overview']);
    revealView(target.el);
    setActiveNavLink(target.nav);
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = target.title;
    history.replaceState(null, '', target.hash);

    if (tabName === 'portal-logs' && window.refreshPortalLogs) {
      window.refreshPortalLogs();
    }
    if (tabName === 'portal-blog' && window.refreshPortalBlog) {
      window.refreshPortalBlog();
    }
    if (tabName === 'portal-tool-leads' && window.refreshPortalToolLeads) {
      window.refreshPortalToolLeads();
    }

    if (isClientView && window.OrbeeTracker && window.OrbeeTracker.canTrack()) {
      window.OrbeeTracker.track('view_tab', `Visualizou a aba ${target.title}`, target.title, `tab-${tabName}`);
    }
  }

  const bindNav = (el, tab) => {
    if (!el) return;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showTab(tab);
    });
  };

  bindNav(navLinkOverview, 'overview');
  bindNav(navLinkForecast, 'forecast');
  bindNav(navLinkTemplates, 'templates');
  bindNav(navLinkClients, 'clients');
  bindNav(navLinkLinks, 'links');
  bindNav(navLinkPortalUsers, 'portal-users');
  bindNav(navLinkPortalLogs, 'portal-logs');
  bindNav(navLinkPortalBlog, 'portal-blog');
  bindNav(navLinkPortalToolLeads, 'portal-tool-leads');
  bindNav(navLinkClientHome, 'client-home');
  bindNav(navLinkClientServices, 'client-services');
  bindNav(navLinkClientReports, 'client-reports');
  bindNav(navLinkClientBilling, 'client-billing');

  if (btnGoToForecast) {
    btnGoToForecast.addEventListener('click', () => {
      showTab('forecast');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (btnBackToOverview) {
    btnBackToOverview.addEventListener('click', () => {
      showTab('overview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const validHashTab = () => {
    const h = window.location.hash.replace('#', '');
    const masterTabs = ['overview', 'forecast', 'templates', 'clients', 'links', 'portal-users', 'portal-logs', 'portal-blog', 'portal-tool-leads'];
    const clientTabs = ['client-home', 'client-services', 'client-reports', 'client-billing'];
    const activeRole = window.__portalCurrentRole || role;
    if (activeRole === 'client') {
      return clientTabs.includes(h) ? h : 'client-home';
    }
    if (window.__portalPreviewingClient && clientTabs.includes(h)) return h;
    return masterTabs.includes(h) ? h : 'overview';
  };

  showTab(validHashTab());

  window.addEventListener('hashchange', () => {
    showTab(validHashTab());
  });

  window.showDashboardTab = showTab;
}

/* ==========================================================================
   5.5. Supabase Cloud Connection Health Monitoring
   ========================================================================== */
async function initSupabaseConnection() {
  const badge = document.getElementById('supabaseStatusCard');
  const text = document.getElementById('supabaseStatusText');
  if (!badge) return;

  async function check() {
    if (!window.OrbeeSupabase) {
      badge.classList.remove('connected');
      badge.classList.add('offline');
      if (text) text.textContent = 'Supabase Indisponível';
      return;
    }

    try {
      const health = await window.OrbeeSupabase.checkHealth();
      if (health.online) {
        badge.classList.remove('offline');
        badge.classList.add('connected');
        if (text) text.textContent = `Supabase Conectado (${health.latencyMs}ms)`;
        badge.setAttribute('title', `Conectado ao Supabase: ${health.project} • Latência: ${health.latencyMs}ms`);
      } else {
        badge.classList.remove('connected');
        badge.classList.add('offline');
        if (text) text.textContent = 'Supabase Offline';
        badge.setAttribute('title', `Supabase Offline: ${health.error || 'Falha de conexão'}`);
      }
    } catch (e) {
      badge.classList.remove('connected');
      badge.classList.add('offline');
      if (text) text.textContent = 'Supabase Offline';
    }
  }

  // Initial check
  await check();

  // Periodic health check every 45s
  setInterval(check, 45000);
}

/* ==========================================================================
   6. Prospecting Text Templates Management
   ========================================================================== */
const DEFAULT_PROSPECT_TEMPLATES = [
  {
    id: 'tpl-1',
    title: 'Apresentação de Redesign sem Preço',
    channel: 'WhatsApp',
    category: 'Apresentação Site',
    body: `Olá, {nome}! Tudo bem?

Meu nome é André, sou especialista em experiência digital e desenvolvimento web na Orbee 360 aqui em São Paulo.

Estive pesquisando empresas de destaque no setor em {cidade} e encontrei a {empresa}. Achei o trabalho de vocês excelente!

Notei que o site atual de vocês tem um potencial enorme para converter muito mais clientes pelo celular. Como gosto de mostrar na prática em vez de só falar, montei uma demonstração exclusiva de redesign para a {empresa}:

👉 {link_site}

Ficou bem mais veloz, moderno e focado em gerar contatos diretos no WhatsApp. Dê uma olhada quando puder! Gostaria muito de saber o que achou da nova cara.

Um abraço!`
  },
  {
    id: 'tpl-2',
    title: 'Abordagem Elogio + Oportunidade',
    channel: 'WhatsApp',
    category: 'Primeiro Contato',
    body: `Oi, {nome}! Tudo ótimo?

Parabéns pela reputação da {empresa} no Google, as avaliações dos clientes são impecáveis!

Estava analisando a presença online do setor e vi que a maioria das pessoas hoje acessa pelo smartphone. Desenvolvemos uma versão atualizada da página de vocês para carregar em menos de 1 segundo e multiplicar os orçamentos:

👉 {link_site}

Não tem compromisso algum, preparei como cortesia para vocês conhecerem nosso padrão de entrega. O que achou?`
  },
  {
    id: 'tpl-3',
    title: 'Follow-up Rápido 48h',
    channel: 'Follow-up',
    category: 'Follow-up',
    body: `Olá, {nome}! Tudo bem por aí?

Passando só para saber se você conseguiu dar uma olhada na demonstração do novo site que preparei para a {empresa}:

👉 {link_site}

Se tiver 5 minutinhos hoje ou amanhã, posso te mostrar como colocamos essa versão no ar sem nenhuma interrupção nas suas operações atuais!`
  },
  {
    id: 'tpl-4',
    title: 'Proposta Executiva por E-mail',
    channel: 'E-mail',
    category: 'Apresentação Site',
    body: `Assunto: Uma nova versão moderna e veloz para o site da {empresa}

Olá, {nome},

Espero que este e-mail o encontre bem.

Meu nome é André e faço parte da equipe de tecnologia e experiência digital da Orbee 360.

Estivemos acompanhando o crescimento da {empresa} e identificamos ótimas oportunidades para modernizar a experiência de navegação dos seus clientes, especialmente nos dispositivos móveis.

Para ilustrar o que queremos dizer, nossa equipe preparou uma demonstração funcional de redesign para a sua página:

🔗 Link de visualização: {link_site}

Destaques da nova versão:
• Velocidade de carregamento ultrarrápida (menos de 1.5s).
• Layout responsivo adaptado aos padrões de 2026.
• Botões estratégicos de conversão imediata para atendimento.

Gostaríamos de conversar brevemente para coletar o seu feedback sobre o projeto. Qual o melhor dia e horário para um bate-papo de 10 minutos esta semana?

Atenciosamente,
André Sugai
Orbee 360 • Soluções Digitais`
  },
  {
    id: 'tpl-5',
    title: 'Fechamento e Próximos Passos',
    channel: 'WhatsApp',
    category: 'Fechamento',
    body: `Oi, {nome}! Como estão as coisas?

Que bom que gostou do layout! Para darmos o próximo passo e colocar o novo site da {empresa} no ar com domínio próprio, segurança SSL e alta performance, preparei o resumo com as condições e prazos:

Podemos ativar a publicação esta semana e você já começa a receber os novos visitantes com essa experiência premium.

Quer que eu te envie o link para confirmarmos os detalhes?`
  }
];

function initTemplateManager() {
  const STORAGE_KEY = 'orbee_prospect_templates';
  const grid = document.getElementById('templatesGrid');
  const searchInput = document.getElementById('templateSearchInput');
  const filterChips = document.querySelectorAll('.channel-filter-chip');
  const btnNewTemplate = document.getElementById('btnNewTemplate');

  // Modal elements
  const modalBackdrop = document.getElementById('templateModalBackdrop');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const btnCancelModal = document.getElementById('btnCancelModal');
  const templateForm = document.getElementById('templateForm');
  const modalTitle = document.getElementById('modalTitle');
  const templateIdInput = document.getElementById('templateIdInput');
  const templateTitleInput = document.getElementById('templateTitleInput');
  const templateChannelSelect = document.getElementById('templateChannelSelect');
  const templateCategorySelect = document.getElementById('templateCategorySelect');
  const templateBodyInput = document.getElementById('templateBodyInput');

  let activeChannel = 'all';
  let searchTerm = '';

  // Read templates
  function getTemplates() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Erro ao ler templates do localStorage:', e);
    }
    saveTemplates(DEFAULT_PROSPECT_TEMPLATES);
    return DEFAULT_PROSPECT_TEMPLATES;
  }

  function saveTemplates(templates) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch (e) {
      console.warn('Erro ao salvar templates no localStorage:', e);
    }
  }

  function highlightVariables(text) {
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped.replace(/(\{[\w_]+\})/g, '<mark>$1</mark>');
  }

  function getChannelClass(channel) {
    const map = {
      'WhatsApp': 'whatsapp',
      'E-mail': 'email',
      'Instagram': 'instagram',
      'Follow-up': 'follow-up'
    };
    return map[channel] || 'geral';
  }

  function renderTemplates() {
    if (!grid) return;
    const templates = getTemplates();

    const filtered = templates.filter(t => {
      const matchesChannel = activeChannel === 'all' || t.channel.toLowerCase() === activeChannel.toLowerCase();
      const matchesSearch = !searchTerm ||
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.channel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesChannel && matchesSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="templates-empty-state">
          <div class="empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="9" y1="15" x2="15" y2="15"></line>
            </svg>
          </div>
          <h3>Nenhum template encontrado</h3>
          <p>Tente ajustar os filtros ou crie um novo template clicando no botão acima.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(t => {
      const channelClass = getChannelClass(t.channel);
      return `
        <article class="template-card" data-id="${t.id}">
          <div class="template-card-top">
            <div class="template-card-header">
              <div class="template-badges">
                <span class="badge-channel ${channelClass}">${t.channel}</span>
                <span class="badge-category">${t.category}</span>
              </div>
              <div class="template-card-actions">
                <button class="template-action-btn edit-btn" data-id="${t.id}" title="Editar template" aria-label="Editar template">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="template-action-btn delete-btn" data-id="${t.id}" title="Excluir template" aria-label="Excluir template">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
            <h3 class="template-title">${t.title}</h3>
          </div>

          <div class="template-content-preview">${highlightVariables(t.body)}</div>

          <button class="btn-copy-template" data-id="${t.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect>
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
            </svg>
            <span>Copiar Texto</span>
          </button>
        </article>
      `;
    }).join('');

    attachCardEvents();
  }

  function attachCardEvents() {
    // Copy
    grid.querySelectorAll('.btn-copy-template').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const templates = getTemplates();
        const found = templates.find(t => t.id === id);
        if (!found) return;

        try {
          await navigator.clipboard.writeText(found.body);
          const originalHtml = btn.innerHTML;
          btn.classList.add('copied');
          btn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>✓ Copiado para a Área de Transferência!</span>
          `;
          setTimeout(() => {
            btn.classList.remove('copied');
            btn.innerHTML = originalHtml;
          }, 2000);
        } catch (err) {
          console.warn('Erro ao copiar:', err);
          alert('Não foi possível copiar automaticamente. Selecione e copie manualmente o texto.');
        }
      });
    });

    // Edit
    grid.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const templates = getTemplates();
        const found = templates.find(t => t.id === id);
        if (!found) return;

        openModal(found);
      });
    });

    // Delete
    grid.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const templates = getTemplates();
        const found = templates.find(t => t.id === id);
        if (!found) return;

        if (confirm(`Deseja realmente excluir o template "${found.title}"?`)) {
          const updated = templates.filter(t => t.id !== id);
          saveTemplates(updated);
          renderTemplates();

          // Sync deletion to Supabase
          if (window.OrbeeSupabase) {
            window.OrbeeSupabase.deleteTemplate(id).catch(err => {
              console.warn('[OrbeeSupabase] Erro ao sincronizar exclusão no Supabase:', err);
            });
          }
        }
      });
    });
  }

  function openModal(template = null) {
    if (!modalBackdrop) return;
    if (template) {
      modalTitle.textContent = 'Editar Template de Texto';
      templateIdInput.value = template.id;
      templateTitleInput.value = template.title;
      templateChannelSelect.value = template.channel;
      templateCategorySelect.value = template.category;
      templateBodyInput.value = template.body;
    } else {
      modalTitle.textContent = 'Novo Template de Texto';
      templateForm.reset();
      templateIdInput.value = '';
    }
    modalBackdrop.style.display = 'flex';
    templateTitleInput.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.style.display = 'none';
    templateForm.reset();
  }

  if (btnNewTemplate) {
    btnNewTemplate.addEventListener('click', () => openModal());
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (btnCancelModal) {
    btnCancelModal.addEventListener('click', closeModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  if (templateForm) {
    templateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = templateIdInput.value;
      const title = templateTitleInput.value.trim();
      const channel = templateChannelSelect.value;
      const category = templateCategorySelect.value;
      const body = templateBodyInput.value.trim();

      if (!title || !body) return;

      const templates = getTemplates();
      let targetTemplate = null;

      if (id) {
        const idx = templates.findIndex(t => t.id === id);
        if (idx !== -1) {
          targetTemplate = { id, title, channel, category, body };
          templates[idx] = targetTemplate;
        }
      } else {
        targetTemplate = {
          id: 'tpl-' + Date.now(),
          title,
          channel,
          category,
          body
        };
        templates.unshift(targetTemplate);
      }

      saveTemplates(templates);
      closeModal();
      renderTemplates();

      // Sync create/update to Supabase
      if (window.OrbeeSupabase && targetTemplate) {
        window.OrbeeSupabase.saveTemplate(targetTemplate).catch(err => {
          console.warn('[OrbeeSupabase] Erro ao salvar template no Supabase:', err);
        });
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim();
      renderTemplates();
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeChannel = chip.getAttribute('data-channel');
      renderTemplates();
    });
  });

  renderTemplates();

  // Asynchronously synchronize with Supabase Cloud
  if (window.OrbeeSupabase) {
    window.OrbeeSupabase.fetchTemplates().then(cloudTemplates => {
      if (cloudTemplates && Array.isArray(cloudTemplates) && cloudTemplates.length > 0) {
        const cleanCloudTemplates = cloudTemplates.map(t => ({
          id: t.id,
          title: t.title,
          channel: t.channel,
          category: t.category,
          body: t.body
        }));
        saveTemplates(cleanCloudTemplates);
        renderTemplates();
      }
    }).catch(err => {
      console.warn('[OrbeeSupabase] Erro ao sincronizar templates com nuvem:', err);
    });
  }
}

/* ==========================================================================
   5.7. Registered Clients Management (Base de Clientes)
   ========================================================================== */
const DEFAULT_REGISTERED_CLIENTS = [
  {
    id: 'client-1',
    name: 'Dra. Juliana Costa - Odontologia Avançada',
    join_date: '2026-02-15',
    service: 'Redesign de Site & SEO',
    status: 'ativo',
    contact: '(11) 98765-4321',
    value: 2400,
    notes: 'Cliente fechou redesign completo + manutenção mensal de hospedagem.',
    created_at: new Date(Date.now() - 3600000 * 24 * 35).toISOString()
  },
  {
    id: 'client-2',
    name: 'Studio Alpha Arquitetura',
    join_date: '2026-03-01',
    service: 'Landing Page de Alta Conversão',
    status: 'em_andamento',
    contact: '(11) 99887-1122',
    value: 1800,
    notes: 'Fase de aprovação de layout no Figma.',
    created_at: new Date(Date.now() - 3600000 * 24 * 20).toISOString()
  },
  {
    id: 'client-3',
    name: 'Clínica Bella Pele Dermatologia',
    join_date: '2026-01-10',
    service: 'Criação de Site Institucional',
    status: 'concluido',
    contact: '(11) 97123-4567',
    value: 3200,
    notes: 'Site publicado e indexado com sucesso no Google.',
    created_at: new Date(Date.now() - 3600000 * 24 * 70).toISOString()
  }
];

function initClientsManager() {
  const CLIENTS_STORAGE_KEY = 'orbee_registered_clients';

  // DOM Elements
  const clientsGrid = document.getElementById('clientsGrid');
  const clientsEmptyState = document.getElementById('clientsEmptyState');
  const clientsSearchInput = document.getElementById('clientsSearchInput');
  const clientsStatusFilters = document.querySelectorAll('.clients-filter-chip');
  const totalClientsBadge = document.getElementById('totalClientsBadge');
  const activeClientsBadge = document.getElementById('activeClientsBadge');
  const btnNewClient = document.getElementById('btnNewClient');
  const btnEmptyNewClient = document.getElementById('btnEmptyNewClient');

  // Modal Elements
  const clientModalBackdrop = document.getElementById('clientModalBackdrop');
  const clientModalTitle = document.getElementById('clientModalTitle');
  const clientModalCloseBtn = document.getElementById('clientModalCloseBtn');
  const btnCancelClientModal = document.getElementById('btnCancelClientModal');
  const clientForm = document.getElementById('clientForm');
  const clientIdInput = document.getElementById('clientIdInput');
  const clientNameInput = document.getElementById('clientNameInput');
  const clientJoinDateInput = document.getElementById('clientJoinDateInput');
  const clientServiceSelect = document.getElementById('clientServiceSelect');
  const customClientServiceRow = document.getElementById('customClientServiceRow');
  const clientCustomServiceInput = document.getElementById('clientCustomServiceInput');
  const clientStatusSelect = document.getElementById('clientStatusSelect');
  const clientContactInput = document.getElementById('clientContactInput');
  const clientValueInput = document.getElementById('clientValueInput');
  const clientNotesInput = document.getElementById('clientNotesInput');

  let activeStatus = 'all';
  let searchTerm = '';

  // LocalStorage Helpers
  function getClients() {
    try {
      const stored = localStorage.getItem(CLIENTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('[Clients] Erro ao carregar clientes do LocalStorage:', e);
    }
    return [...DEFAULT_REGISTERED_CLIENTS];
  }

  function saveClients(clients) {
    try {
      localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients));
    } catch (e) {
      console.warn('[Clients] Erro ao salvar clientes no LocalStorage:', e);
    }
  }

  // Format Helpers
  function formatDate(dateStr) {
    if (!dateStr) return 'Data não informada';
    try {
      const parts = String(dateStr).split('T')[0].split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  }

  function getInitials(name) {
    if (!name) return 'CL';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  function formatCurrency(val) {
    if (val === null || val === undefined || val === '') return 'R$ 0,00';
    const num = Number(val);
    if (isNaN(num)) return 'R$ 0,00';
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function cleanPhoneForWhatsApp(phone) {
    if (!phone) return '';
    const digits = String(phone).replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length <= 11 && !digits.startsWith('55')) {
      return '55' + digits;
    }
    return digits;
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getStatusLabel(status) {
    switch (status) {
      case 'ativo': return 'Ativo';
      case 'em_andamento': return 'Em Andamento';
      case 'concluido': return 'Concluído';
      case 'pausado': return 'Pausado';
      default: return status || 'Ativo';
    }
  }

  // Render Clients Grid
  function renderClients() {
    const clients = getClients();

    // Update Counts & Badges
    const activeCount = clients.filter(c => c.status === 'ativo').length;
    if (totalClientsBadge) {
      totalClientsBadge.textContent = `${clients.length} ${clients.length === 1 ? 'Cliente' : 'Clientes'}`;
    }
    if (activeClientsBadge) {
      activeClientsBadge.textContent = `${activeCount} ${activeCount === 1 ? 'Ativo' : 'Ativos'}`;
    }

    // Filter by Status and Search Term
    const filtered = clients.filter(client => {
      const matchesStatus = (activeStatus === 'all' || client.status === activeStatus);
      if (!matchesStatus) return false;

      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const name = (client.name || '').toLowerCase();
      const service = (client.service || '').toLowerCase();
      const contact = (client.contact || '').toLowerCase();
      const notes = (client.notes || '').toLowerCase();

      return name.includes(term) || service.includes(term) || contact.includes(term) || notes.includes(term);
    });

    // Toggle Empty State vs Grid
    if (filtered.length === 0) {
      if (clientsGrid) clientsGrid.innerHTML = '';
      if (clientsEmptyState) clientsEmptyState.style.display = 'flex';
      return;
    }

    if (clientsEmptyState) clientsEmptyState.style.display = 'none';

    // Render Cards
    if (clientsGrid) {
      clientsGrid.innerHTML = filtered.map(client => {
        const initials = getInitials(client.name);
        const formattedDate = formatDate(client.join_date);
        const formattedVal = formatCurrency(client.value);
        const statusClass = client.status ? client.status.replace(/[^a-zA-Z0-9_-]/g, '_') : 'ativo';
        const statusLabel = getStatusLabel(client.status);
        const waPhone = cleanPhoneForWhatsApp(client.contact);

        const waButton = waPhone ? `
          <a href="https://wa.me/${waPhone}" target="_blank" rel="noopener noreferrer" class="btn-client-whatsapp" title="Abrir conversa no WhatsApp">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.1-.477-.15-.678.15-.2.3-.778.98-.954 1.18-.176.2-.351.226-.652.075s-1.272-.469-2.424-1.496c-.896-.799-1.501-1.787-1.677-2.088-.176-.301-.019-.464.132-.614.135-.135.301-.351.451-.527.151-.176.2-.301.301-.502.1-.2.05-.376-.025-.526s-.678-1.633-.929-2.238c-.244-.59-.493-.51-.678-.52l-.578-.01c-.2 0-.527.075-.803.376s-1.054 1.029-1.054 2.509 1.079 2.909 1.23 3.11c.15.2 2.124 3.243 5.146 4.549.719.311 1.281.497 1.719.636.723.23 1.381.197 1.901.12.579-.087 1.782-.728 2.033-1.431.251-.703.251-1.305.176-1.431-.076-.126-.276-.201-.577-.351z"/>
              <path d="M12 2C6.48 2 2 6.48 2 12c0 1.95.56 3.77 1.53 5.32L2 22l4.82-1.5A9.957 9.957 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18.2c-1.63 0-3.15-.49-4.44-1.33l-.32-.21-2.87.89.9-2.8-.22-.35A8.153 8.153 0 0 1 3.8 12c0-4.52 3.68-8.2 8.2-8.2 4.52 0 8.2 3.68 8.2 8.2 0 4.52-3.68 8.2-8.2 8.2z"/>
            </svg>
            <span>WhatsApp</span>
          </a>
        ` : '';

        return `
          <div class="client-card" data-id="${escapeHtml(client.id)}">
            <div class="client-card-top">
              <div class="client-avatar-info">
                <div class="client-avatar">${escapeHtml(initials)}</div>
                <div class="client-name-details">
                  <h4 class="client-card-name" title="${escapeHtml(client.name)}">${escapeHtml(client.name)}</h4>
                  <span class="client-card-phone">${client.contact ? escapeHtml(client.contact) : 'Sem contato cadastrado'}</span>
                </div>
              </div>
              <span class="client-status-badge status-${escapeHtml(statusClass)}">${escapeHtml(statusLabel)}</span>
            </div>

            <div class="client-card-body">
              <div class="client-meta-row">
                <span class="client-service-tag" title="Serviço prestado">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                  <span>${escapeHtml(client.service || 'Serviço não especificado')}</span>
                </span>
                <span class="client-join-date" title="Data de adesão">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span>Adesão: ${escapeHtml(formattedDate)}</span>
                </span>
                <span class="client-value-badge" title="Valor do contrato / mensalidade">${escapeHtml(formattedVal)}</span>
              </div>

              ${client.notes ? `
                <div class="client-card-notes" title="${escapeHtml(client.notes)}">
                  ${escapeHtml(client.notes)}
                </div>
              ` : ''}
            </div>

            <div class="client-card-footer">
              <div class="client-main-actions">
                ${waButton}
              </div>

              <div class="client-item-tools">
                <button type="button" class="btn-tool-icon edit btn-edit-client" data-id="${escapeHtml(client.id)}" title="Editar cliente">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button type="button" class="btn-tool-icon delete btn-delete-client" data-id="${escapeHtml(client.id)}" title="Excluir cliente">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    attachClientInteractions();
  }

  // Attach Edit and Delete Handlers
  function attachClientInteractions() {
    // Edit
    document.querySelectorAll('.btn-edit-client').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const clients = getClients();
        const client = clients.find(c => String(c.id) === String(id));
        if (client) {
          openClientModal(client);
        }
      });
    });

    // Delete
    document.querySelectorAll('.btn-delete-client').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const clients = getClients();
        const client = clients.find(c => String(c.id) === String(id));
        const clientName = client ? client.name : 'este cliente';

        if (confirm(`Tem certeza que deseja remover "${clientName}" da sua base de clientes?`)) {
          const updated = clients.filter(c => String(c.id) !== String(id));
          saveClients(updated);
          renderClients();

          // Sync Delete with Supabase
          if (window.OrbeeSupabase) {
            try {
              await window.OrbeeSupabase.deleteRegisteredClient(id);
            } catch (err) {
              console.warn('[OrbeeSupabase] Erro ao deletar cliente do Supabase:', err);
            }
          }
        }
      });
    });
  }

  // Modal Handlers
  function openClientModal(client = null) {
    if (!clientModalBackdrop) return;

    if (client) {
      if (clientModalTitle) clientModalTitle.textContent = 'Editar Cliente';
      if (clientIdInput) clientIdInput.value = client.id || '';
      if (clientNameInput) clientNameInput.value = client.name || '';
      if (clientJoinDateInput) clientJoinDateInput.value = client.join_date ? String(client.join_date).split('T')[0] : '';

      // Check if service is in default list or 'Outro'
      const knownServices = [
        'Redesign de Site & SEO',
        'Criação de Site Institucional',
        'Landing Page de Alta Conversão',
        'Manutenção & Hospedagem',
        'Otimização de SEO / Performance',
        'Consultoria Digital & Tráfego'
      ];
      if (clientServiceSelect) {
        if (knownServices.includes(client.service)) {
          clientServiceSelect.value = client.service;
          if (customClientServiceRow) customClientServiceRow.style.display = 'none';
        } else {
          clientServiceSelect.value = 'Outro';
          if (customClientServiceRow) customClientServiceRow.style.display = 'flex';
          if (clientCustomServiceInput) clientCustomServiceInput.value = client.service || '';
        }
      }

      if (clientStatusSelect) clientStatusSelect.value = client.status || 'ativo';
      if (clientContactInput) clientContactInput.value = client.contact || '';
      if (clientValueInput) clientValueInput.value = (client.value !== undefined && client.value !== null) ? client.value : '';
      if (clientNotesInput) clientNotesInput.value = client.notes || '';
    } else {
      if (clientModalTitle) clientModalTitle.textContent = 'Cadastrar Novo Cliente';
      if (clientForm) clientForm.reset();
      if (clientIdInput) clientIdInput.value = '';
      if (clientJoinDateInput) {
        clientJoinDateInput.value = new Date().toISOString().split('T')[0];
      }
      if (customClientServiceRow) customClientServiceRow.style.display = 'none';
      if (clientStatusSelect) clientStatusSelect.value = 'ativo';
    }

    clientModalBackdrop.style.display = 'flex';
    clientModalBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (clientNameInput) clientNameInput.focus();
    }, 100);
  }

  function closeClientModal() {
    if (!clientModalBackdrop) return;
    clientModalBackdrop.style.display = 'none';
    clientModalBackdrop.setAttribute('aria-hidden', 'true');
    if (clientForm) clientForm.reset();
  }

  // Event Listeners
  if (btnNewClient) btnNewClient.addEventListener('click', () => openClientModal());
  if (btnEmptyNewClient) btnEmptyNewClient.addEventListener('click', () => openClientModal());
  if (clientModalCloseBtn) clientModalCloseBtn.addEventListener('click', closeClientModal);
  if (btnCancelClientModal) btnCancelClientModal.addEventListener('click', closeClientModal);

  if (clientModalBackdrop) {
    clientModalBackdrop.addEventListener('click', (e) => {
      if (e.target === clientModalBackdrop) closeClientModal();
    });
  }

  // Toggle Custom Service Input
  if (clientServiceSelect) {
    clientServiceSelect.addEventListener('change', () => {
      if (clientServiceSelect.value === 'Outro') {
        if (customClientServiceRow) customClientServiceRow.style.display = 'flex';
        if (clientCustomServiceInput) clientCustomServiceInput.focus();
      } else {
        if (customClientServiceRow) customClientServiceRow.style.display = 'none';
      }
    });
  }

  // Form Submit (Save / Update)
  if (clientForm) {
    clientForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const id = clientIdInput ? clientIdInput.value.trim() : '';
      const name = clientNameInput ? clientNameInput.value.trim() : '';
      const join_date = clientJoinDateInput ? clientJoinDateInput.value : '';
      let service = clientServiceSelect ? clientServiceSelect.value : 'Redesign de Site & SEO';
      if (service === 'Outro' && clientCustomServiceInput && clientCustomServiceInput.value.trim()) {
        service = clientCustomServiceInput.value.trim();
      }
      const status = clientStatusSelect ? clientStatusSelect.value : 'ativo';
      const contact = clientContactInput ? clientContactInput.value.trim() : '';
      const valStr = clientValueInput ? clientValueInput.value.trim() : '';
      const value = valStr ? parseFloat(valStr) : 0;
      const notes = clientNotesInput ? clientNotesInput.value.trim() : '';

      if (!name) {
        alert('Por favor, informe o nome do cliente.');
        return;
      }

      const clients = getClients();
      let targetClient = null;

      if (id) {
        // Update existing
        const index = clients.findIndex(c => String(c.id) === String(id));
        if (index !== -1) {
          targetClient = {
            ...clients[index],
            name,
            join_date,
            service,
            status,
            contact,
            value,
            notes,
            updated_at: new Date().toISOString()
          };
          clients[index] = targetClient;
        }
      } else {
        // Create new
        targetClient = {
          id: 'client-' + Date.now(),
          name,
          join_date: join_date || new Date().toISOString().split('T')[0],
          service,
          status,
          contact,
          value,
          notes,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        clients.unshift(targetClient);
      }

      saveClients(clients);
      closeClientModal();
      renderClients();

      // Sync Create/Update with Supabase
      if (window.OrbeeSupabase && targetClient) {
        try {
          await window.OrbeeSupabase.saveRegisteredClient(targetClient);
        } catch (err) {
          console.warn('[OrbeeSupabase] Erro ao sincronizar cliente com Supabase:', err);
        }
      }
    });
  }

  // Search Input
  if (clientsSearchInput) {
    clientsSearchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim();
      renderClients();
    });
  }

  // Status Filter Chips
  clientsStatusFilters.forEach(chip => {
    chip.addEventListener('click', () => {
      clientsStatusFilters.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeStatus = chip.getAttribute('data-status');
      renderClients();
    });
  });

  // Initial Render
  renderClients();

  // Cloud Sync from Supabase
  if (window.OrbeeSupabase) {
    window.OrbeeSupabase.fetchRegisteredClients().then(cloudClients => {
      if (cloudClients && Array.isArray(cloudClients) && cloudClients.length > 0) {
        saveClients(cloudClients);
        renderClients();
      }
    }).catch(err => {
      console.warn('[OrbeeSupabase] Falha ao sincronizar clientes da nuvem:', err);
    });
  }
}

/* ==========================================================================
   5.8. Important Links & Useful Resources Management (Central de Links)
   ========================================================================== */
const DEFAULT_IMPORTANT_LINKS = [
  {
    id: 'link-1',
    title: 'Supabase Dashboard',
    url: 'https://supabase.com/dashboard',
    category: 'Ferramentas & IA',
    description: 'Painel de controle do banco de dados PostgreSQL, autenticação e Edge Functions.',
    icon: '⚡',
    created_at: new Date(Date.now() - 604800000).toISOString()
  },
  {
    id: 'link-2',
    title: 'Google AI Studio',
    url: 'https://aistudio.google.com/',
    category: 'Ferramentas & IA',
    description: 'Ambiente de desenvolvimento e prototipação com modelos Gemini.',
    icon: '🤖',
    created_at: new Date(Date.now() - 518400000).toISOString()
  },
  {
    id: 'link-3',
    title: 'HostGator cPanel',
    url: 'https://cpanel.orbee360.com.br',
    category: 'Hospedagem & Deploy',
    description: 'Painel administrativo de hospedagem, zonas de DNS, emails e gerenciador de arquivos.',
    icon: '🐊',
    created_at: new Date(Date.now() - 432000000).toISOString()
  },
  {
    id: 'link-4',
    title: 'GitHub Repositories',
    url: 'https://github.com/',
    category: 'Ferramentas & IA',
    description: 'Repositórios de código, controle de versão e deploy contínuo.',
    icon: '🐙',
    created_at: new Date(Date.now() - 345600000).toISOString()
  },
  {
    id: 'link-5',
    title: 'Google Maps Business',
    url: 'https://maps.google.com/',
    category: 'Prospecção & Vendas',
    description: 'Pesquisa local de empresas, comércios e nichos para prospecção ativa.',
    icon: '📍',
    created_at: new Date(Date.now() - 259200000).toISOString()
  },
  {
    id: 'link-6',
    title: 'Dribbble',
    url: 'https://dribbble.com/',
    category: 'Design & Inspiração',
    description: 'Inspiração de UI/UX, layouts modernos e tendências visuais.',
    icon: '🎨',
    created_at: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'link-7',
    title: 'Awwwards',
    url: 'https://www.awwwards.com/',
    category: 'Design & Inspiração',
    description: 'Sites premiados mundialmente para referências visuais de ponta.',
    icon: '🏆',
    created_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'link-8',
    title: 'WhatsApp Web',
    url: 'https://web.whatsapp.com/',
    category: 'Prospecção & Vendas',
    description: 'Atendimento rápido a clientes e envio de propostas de redesign.',
    icon: '💬',
    created_at: new Date().toISOString()
  }
];

function initLinksManager() {
  const STORAGE_KEY = 'orbee_important_links';

  // DOM Elements
  const btnNewLink = document.getElementById('btnNewLink');
  const btnEmptyNewLink = document.getElementById('btnEmptyNewLink');
  const linksSearchInput = document.getElementById('linksSearchInput');
  const linksCategoryFilters = document.getElementById('linksCategoryFilters');
  const linksGrid = document.getElementById('linksGrid');
  const linksEmptyState = document.getElementById('linksEmptyState');
  const totalLinksBadge = document.getElementById('totalLinksBadge');
  const totalCategoriesBadge = document.getElementById('totalCategoriesBadge');

  // Modal elements
  const modalBackdrop = document.getElementById('linkModalBackdrop');
  const modalCloseBtn = document.getElementById('linkModalCloseBtn');
  const btnCancelLinkModal = document.getElementById('btnCancelLinkModal');
  const linkForm = document.getElementById('linkForm');
  const linkModalTitle = document.getElementById('linkModalTitle');
  const linkIdInput = document.getElementById('linkIdInput');
  const linkTitleInput = document.getElementById('linkTitleInput');
  const linkCategorySelect = document.getElementById('linkCategorySelect');
  const customCategoryRow = document.getElementById('customCategoryRow');
  const linkCustomCategoryInput = document.getElementById('linkCustomCategoryInput');
  const linkUrlInput = document.getElementById('linkUrlInput');
  const linkIconInput = document.getElementById('linkIconInput');
  const linkDescriptionInput = document.getElementById('linkDescriptionInput');

  let activeCategory = 'all';
  let searchTerm = '';

  // Storage Helpers
  function getLinks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Erro ao ler links do LocalStorage:', e);
    }
    return DEFAULT_IMPORTANT_LINKS;
  }

  function saveLinks(links) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    } catch (e) {
      console.warn('Erro ao salvar links no LocalStorage:', e);
    }
  }

  function getDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
      return url;
    }
  }

  function getFaviconUrl(url) {
    try {
      const parsed = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
    } catch (e) {
      return null;
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Render Filter Chips
  function renderFilterChips(links) {
    if (!linksCategoryFilters) return;

    // Collect distinct categories and counts
    const categoryCounts = {};
    links.forEach(l => {
      const cat = l.category || 'Geral';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const uniqueCategories = Object.keys(categoryCounts).sort();

    // Update categories stat badge
    if (totalCategoriesBadge) {
      totalCategoriesBadge.textContent = `${uniqueCategories.length} Categoria${uniqueCategories.length !== 1 ? 's' : ''}`;
    }

    let chipsHtml = `
      <button class="links-filter-chip ${activeCategory === 'all' ? 'active' : ''}" data-category="all">
        Todos os Links (${links.length})
      </button>
    `;

    uniqueCategories.forEach(cat => {
      const count = categoryCounts[cat];
      const isActive = activeCategory === cat;
      chipsHtml += `
        <button class="links-filter-chip ${isActive ? 'active' : ''}" data-category="${escapeHtml(cat)}">
          ${escapeHtml(cat)} (${count})
        </button>
      `;
    });

    linksCategoryFilters.innerHTML = chipsHtml;

    // Attach click events
    linksCategoryFilters.querySelectorAll('.links-filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        activeCategory = chip.getAttribute('data-category');
        renderLinks();
      });
    });
  }

  // Render Links Grid
  function renderLinks() {
    const links = getLinks();
    renderFilterChips(links);

    // Filter by category and search
    const filtered = links.filter(item => {
      const matchesCategory = (activeCategory === 'all' || item.category === activeCategory);
      if (!matchesCategory) return false;

      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const title = (item.title || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      const url = (item.url || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();

      return title.includes(term) || desc.includes(term) || url.includes(term) || cat.includes(term);
    });

    // Update total count badge
    if (totalLinksBadge) {
      totalLinksBadge.textContent = `${links.length} Link${links.length !== 1 ? 's' : ''}`;
    }

    // Toggle Empty State vs Grid
    if (filtered.length === 0) {
      if (linksGrid) linksGrid.innerHTML = '';
      if (linksEmptyState) linksEmptyState.style.display = 'flex';
      return;
    }

    if (linksEmptyState) linksEmptyState.style.display = 'none';

    // Build Cards HTML
    if (linksGrid) {
      linksGrid.innerHTML = filtered.map(link => {
        const domain = getDomain(link.url);
        const favicon = getFaviconUrl(link.url);
        const iconOrEmoji = link.icon ? link.icon.trim() : '';

        let iconMarkup = '';
        if (iconOrEmoji) {
          iconMarkup = `<span class="link-custom-emoji">${escapeHtml(iconOrEmoji)}</span>`;
        } else if (favicon) {
          iconMarkup = `<img src="${favicon}" alt="" class="link-favicon-img" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"><span class="link-fallback-icon" style="display:none;">🌐</span>`;
        } else {
          iconMarkup = `<span class="link-fallback-icon">🌐</span>`;
        }

        return `
          <div class="link-card" data-id="${escapeHtml(link.id)}">
            <div class="link-card-top">
              <div class="link-header-info">
                <div class="link-favicon-wrap">
                  ${iconMarkup}
                </div>
                <div class="link-titles">
                  <h4 class="link-card-title" title="${escapeHtml(link.title)}">${escapeHtml(link.title)}</h4>
                  <span class="link-card-domain" title="${escapeHtml(link.url)}">${escapeHtml(domain)}</span>
                </div>
              </div>
              <span class="link-category-tag">${escapeHtml(link.category || 'Geral')}</span>
            </div>

            <p class="link-card-desc" title="${escapeHtml(link.description || '')}">
              ${link.description ? escapeHtml(link.description) : '<span style="color: var(--text-muted); font-style: italic;">Sem descrição.</span>'}
            </p>

            <div class="link-card-footer">
              <div class="link-main-actions">
                <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn-open-link" title="Abrir link em nova aba">
                  <span>Acessar</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
                <button type="button" class="btn-copy-url" data-url="${escapeHtml(link.url)}" title="Copiar URL para área de transferência">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span class="copy-label">Copiar</span>
                </button>
              </div>

              <div class="link-item-tools">
                <button type="button" class="btn-tool-icon edit btn-edit-link" data-id="${escapeHtml(link.id)}" title="Editar link">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button type="button" class="btn-tool-icon delete btn-delete-link" data-id="${escapeHtml(link.id)}" title="Excluir link">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    attachCardInteractions();
  }

  // Attach Card Actions (Copy, Edit, Delete)
  function attachCardInteractions() {
    // Copy URL
    document.querySelectorAll('.btn-copy-url').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const url = btn.getAttribute('data-url');
        if (!url) return;

        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
            copied = true;
          }
        } catch (e) {
          // ignore and fallback
        }

        if (!copied) {
          try {
            const temp = document.createElement('textarea');
            temp.value = url;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
            copied = true;
          } catch (err) {
            console.warn('Fallback copy failed:', err);
          }
        }

        if (copied) {
          const label = btn.querySelector('.copy-label');
          btn.classList.add('copied');
          if (label) label.textContent = 'Copiado!';

          setTimeout(() => {
            btn.classList.remove('copied');
            if (label) label.textContent = 'Copiar';
          }, 2000);
        }
      });
    });

    // Edit Link
    document.querySelectorAll('.btn-edit-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const links = getLinks();
        const found = links.find(l => l.id === id);
        if (found) openModal(found);
      });
    });

    // Delete Link
    document.querySelectorAll('.btn-delete-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const links = getLinks();
        const found = links.find(l => l.id === id);
        if (!found) return;

        if (confirm(`Deseja remover o link "${found.title}" da sua central de recursos?`)) {
          const updated = links.filter(l => l.id !== id);
          saveLinks(updated);
          renderLinks();

          if (window.OrbeeSupabase) {
            window.OrbeeSupabase.deleteImportantLink(id).catch(err => {
              console.warn('[OrbeeSupabase] Erro ao excluir link no Supabase:', err);
            });
          }
        }
      });
    });
  }

  // Modal open / close
  function openModal(link = null) {
    if (!modalBackdrop) return;

    if (link) {
      if (linkModalTitle) linkModalTitle.textContent = 'Editar Link Importante';
      if (linkIdInput) linkIdInput.value = link.id || '';
      if (linkTitleInput) linkTitleInput.value = link.title || '';
      if (linkUrlInput) linkUrlInput.value = link.url || '';
      if (linkIconInput) linkIconInput.value = link.icon || '';
      if (linkDescriptionInput) linkDescriptionInput.value = link.description || '';

      const standardCats = ['Ferramentas & IA', 'Hospedagem & Deploy', 'Prospecção & Vendas', 'Design & Inspiração', 'Documentação & APIs', 'Utilitários'];
      if (standardCats.includes(link.category)) {
        if (linkCategorySelect) linkCategorySelect.value = link.category;
        if (customCategoryRow) customCategoryRow.style.display = 'none';
        if (linkCustomCategoryInput) linkCustomCategoryInput.value = '';
      } else {
        if (linkCategorySelect) linkCategorySelect.value = 'Outro';
        if (customCategoryRow) customCategoryRow.style.display = 'flex';
        if (linkCustomCategoryInput) linkCustomCategoryInput.value = link.category || '';
      }
    } else {
      if (linkModalTitle) linkModalTitle.textContent = 'Novo Link Importante';
      if (linkIdInput) linkIdInput.value = '';
      if (linkTitleInput) linkTitleInput.value = '';
      if (linkUrlInput) linkUrlInput.value = '';
      if (linkIconInput) linkIconInput.value = '';
      if (linkDescriptionInput) linkDescriptionInput.value = '';
      if (linkCategorySelect) linkCategorySelect.value = 'Ferramentas & IA';
      if (customCategoryRow) customCategoryRow.style.display = 'none';
      if (linkCustomCategoryInput) linkCustomCategoryInput.value = '';
    }

    modalBackdrop.style.display = 'flex';
    if (linkTitleInput) linkTitleInput.focus();
  }

  function closeModal() {
    if (modalBackdrop) modalBackdrop.style.display = 'none';
    if (linkForm) linkForm.reset();
    if (customCategoryRow) customCategoryRow.style.display = 'none';
  }

  // Category select change listener (show custom row if 'Outro')
  if (linkCategorySelect) {
    linkCategorySelect.addEventListener('change', () => {
      if (linkCategorySelect.value === 'Outro') {
        if (customCategoryRow) customCategoryRow.style.display = 'flex';
        if (linkCustomCategoryInput) linkCustomCategoryInput.focus();
      } else {
        if (customCategoryRow) customCategoryRow.style.display = 'none';
      }
    });
  }

  // Modal triggers
  if (btnNewLink) {
    btnNewLink.addEventListener('click', () => openModal(null));
  }
  if (btnEmptyNewLink) {
    btnEmptyNewLink.addEventListener('click', () => openModal(null));
  }
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }
  if (btnCancelLinkModal) {
    btnCancelLinkModal.addEventListener('click', closeModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  // Form Submit (Create / Edit)
  if (linkForm) {
    linkForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = linkIdInput.value;
      const title = linkTitleInput.value.trim();
      let url = linkUrlInput.value.trim();
      const icon = linkIconInput.value.trim();
      const description = linkDescriptionInput.value.trim();

      let category = linkCategorySelect.value;
      if (category === 'Outro') {
        const customCat = linkCustomCategoryInput.value.trim();
        category = customCat || 'Geral';
      }

      if (!title || !url) return;

      // Ensure proper URL protocol
      if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
      }

      const links = getLinks();
      let targetLink = null;

      if (id) {
        const idx = links.findIndex(l => l.id === id);
        if (idx !== -1) {
          targetLink = {
            ...links[idx],
            title,
            url,
            category,
            icon,
            description,
            updated_at: new Date().toISOString()
          };
          links[idx] = targetLink;
        }
      } else {
        targetLink = {
          id: 'link-' + Date.now(),
          title,
          url,
          category,
          icon,
          description,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        links.unshift(targetLink);
      }

      saveLinks(links);
      closeModal();
      renderLinks();

      // Synchronize with Supabase Cloud
      if (window.OrbeeSupabase && targetLink) {
        window.OrbeeSupabase.saveImportantLink(targetLink).catch(err => {
          console.warn('[OrbeeSupabase] Erro ao salvar link no Supabase:', err);
        });
      }
    });
  }

  // Search filter
  if (linksSearchInput) {
    linksSearchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim();
      renderLinks();
    });
  }

  // Initial render
  renderLinks();

  // Asynchronously synchronize with Supabase Cloud
  if (window.OrbeeSupabase) {
    window.OrbeeSupabase.fetchImportantLinks().then(cloudLinks => {
      if (cloudLinks && Array.isArray(cloudLinks) && cloudLinks.length > 0) {
        saveLinks(cloudLinks);
        renderLinks();
      }
    }).catch(err => {
      console.warn('[OrbeeSupabase] Falha ao sincronizar links da nuvem:', err);
    });
  }
}

/* ==========================================================================
   6. Dynamic Sky & Weather Background Engine
   ========================================================================== */
function initDynamicSkyBackground() {
  const canvas = document.getElementById('weatherSkyCanvas');
  const flashOverlay = document.getElementById('weatherFlashOverlay');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animFrameId = null;
  let isTabVisible = true;

  // Current Atmospheric State
  let currentTimePeriod = 'tarde'; // 'manha' | 'tarde' | 'noite'
  let currentWeatherCategory = 'drizzle'; // 'drizzle' | 'rain' | 'thunderstorm' | 'cloudy' | 'clear' | 'fog'

  // Particle pools
  let drops = [];
  let mists = [];
  let splashes = [];
  let stars = [];
  let sunMotes = [];
  let clouds = [];
  let shootingStars = [];

  let lightningTimeout = null;
  let shootingStarTimer = 0;

  // --- Resize Handler ---
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    rebuildParticles();
  }

  window.addEventListener('resize', () => {
    clearTimeout(window.__skyResizeTimeout);
    window.__skyResizeTimeout = setTimeout(resizeCanvas, 120);
  });

  // --- Map Weather Code to Category ---
  function mapWeatherCodeToCategory(code) {
    if (code === 0) return 'clear';
    if ([1, 2, 3].includes(code)) return 'cloudy';
    if ([45, 48].includes(code)) return 'fog';
    if ([51, 53, 55, 56, 57].includes(code)) return 'drizzle';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
    if ([95, 96, 99].includes(code)) return 'thunderstorm';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'rain'; // fallback snow to precipitation
    return 'drizzle';
  }

  // --- Map Hour to Period ---
  function mapHourToPeriod(hour) {
    if (hour >= 5 && hour < 12) return 'manha';
    if (hour >= 12 && hour < 18) return 'tarde';
    return 'noite';
  }

  // --- Rebuild Particle Pools based on Weather & Time ---
  function rebuildParticles() {
    drops = [];
    mists = [];
    splashes = [];
    stars = [];
    sunMotes = [];
    clouds = [];
    shootingStars = [];

    if (lightningTimeout) {
      clearTimeout(lightningTimeout);
      lightningTimeout = null;
    }

    const isDrizzle = currentWeatherCategory === 'drizzle';
    const isRain = currentWeatherCategory === 'rain';
    const isThunder = currentWeatherCategory === 'thunderstorm';

    // 1. Precipitation (Drizzle / Rain / Storm)
    if (isDrizzle || isRain || isThunder) {
      const dropCount = isDrizzle ? 160 : isRain ? 250 : 320;
      for (let i = 0; i < dropCount; i++) {
        drops.push({
          x: Math.random() * (width + 120) - 60,
          y: Math.random() * height,
          vx: isDrizzle ? 0.6 + Math.random() * 0.7 : 1.4 + Math.random() * 1.2,
          vy: isDrizzle ? 4.2 + Math.random() * 2.8 : 9.5 + Math.random() * 5.0,
          length: isDrizzle ? 12 + Math.random() * 12 : 24 + Math.random() * 14,
          width: isDrizzle ? 1.0 + Math.random() * 0.4 : 1.4 + Math.random() * 0.6,
          alpha: isDrizzle ? 0.22 + Math.random() * 0.28 : 0.35 + Math.random() * 0.3
        });
      }

      // Soft ambient mist puffs for drizzle & rain
      const mistCount = isDrizzle ? 7 : 5;
      for (let i = 0; i < mistCount; i++) {
        mists.push({
          x: Math.random() * width,
          y: height * 0.25 + Math.random() * (height * 0.65),
          radius: 200 + Math.random() * 180,
          vx: 0.18 + Math.random() * 0.25,
          alpha: 0.035 + Math.random() * 0.04,
          angle: Math.random() * Math.PI * 2
        });
      }

      // Schedule thunder flashes for storms
      if (isThunder) {
        scheduleNextThunder();
      }
    }

    // 2. Clear Sky Particles
    else if (currentWeatherCategory === 'clear') {
      if (currentTimePeriod === 'noite') {
        // Twinkling stars
        for (let i = 0; i < 110; i++) {
          stars.push({
            x: Math.random() * width,
            y: Math.random() * (height * 0.85),
            radius: 0.7 + Math.random() * 1.5,
            baseAlpha: 0.2 + Math.random() * 0.55,
            twinkleSpeed: 0.02 + Math.random() * 0.04,
            phase: Math.random() * Math.PI * 2,
            isWarm: Math.random() > 0.6
          });
        }
      } else {
        // Daytime / Afternoon Sun Dust & Solar Glow Particles
        for (let i = 0; i < 42; i++) {
          sunMotes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 2.5 + Math.random() * 5.0,
            vy: -(0.3 + Math.random() * 0.45),
            vx: (Math.random() - 0.5) * 0.3,
            alpha: 0.14 + Math.random() * 0.24,
            pulseSpeed: 0.02 + Math.random() * 0.03,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }

    // 3. Cloudy
    else if (currentWeatherCategory === 'cloudy') {
      for (let i = 0; i < 14; i++) {
        clouds.push({
          x: Math.random() * (width + 200) - 100,
          y: Math.random() * (height * 0.7),
          radius: 160 + Math.random() * 180,
          vx: 0.2 + Math.random() * 0.35,
          alpha: 0.04 + Math.random() * 0.05
        });
      }
    }

    // 4. Fog
    else if (currentWeatherCategory === 'fog') {
      for (let i = 0; i < 10; i++) {
        mists.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 260 + Math.random() * 220,
          vx: 0.15 + Math.random() * 0.2,
          alpha: 0.07 + Math.random() * 0.06,
          angle: Math.random() * Math.PI * 2
        });
      }
    }
  }

  // --- Thunder Flash Simulation ---
  function scheduleNextThunder() {
    const delay = 6000 + Math.random() * 10000;
    lightningTimeout = setTimeout(() => {
      triggerLightningFlash();
      scheduleNextThunder();
    }, delay);
  }

  function triggerLightningFlash() {
    if (!flashOverlay) return;
    flashOverlay.classList.add('flashing');
    setTimeout(() => {
      flashOverlay.classList.remove('flashing');
      // Secondary echo flash
      setTimeout(() => {
        flashOverlay.classList.add('flashing');
        setTimeout(() => flashOverlay.classList.remove('flashing'), 70);
      }, 60);
    }, 120);
  }

  // --- Public State Updaters ---
  window.updateSkyTimePeriod = function(spHour) {
    const newPeriod = mapHourToPeriod(spHour);
    if (newPeriod !== currentTimePeriod) {
      currentTimePeriod = newPeriod;
      document.body.setAttribute('data-time-period', newPeriod);
      rebuildParticles();
    }
  };

  window.updateSkyWeatherCondition = function(weatherCode, isDay) {
    const newCategory = mapWeatherCodeToCategory(weatherCode);
    if (newCategory !== currentWeatherCategory) {
      currentWeatherCategory = newCategory;
      document.body.setAttribute('data-weather-type', newCategory);
      rebuildParticles();
    }
  };

  // --- Main Animation Render Loop ---
  function renderLoop() {
    if (!isTabVisible) {
      animFrameId = requestAnimationFrame(renderLoop);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Draw Drizzle / Rain / Storm Drops
    if (drops.length > 0) {
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];

        drop.x += drop.vx;
        drop.y += drop.vy;

        // Reset if off-screen
        if (drop.y > height + 20 || drop.x > width + 50) {
          drop.y = -20 - Math.random() * 30;
          drop.x = Math.random() * (width + 60) - 30;

          // Spawn ground splash with 12% probability
          if (splashes.length < 24 && Math.random() < 0.12) {
            splashes.push({
              x: drop.x,
              y: height - 12 + (Math.random() - 0.5) * 16,
              rx: 1,
              alpha: 0.32
            });
          }
        }

        // Color based on time of day and weather
        ctx.save();
        ctx.lineWidth = drop.width;
        ctx.lineCap = 'round';

        const grad = ctx.createLinearGradient(
          drop.x,
          drop.y,
          drop.x + drop.vx * 2,
          drop.y + drop.length
        );

        if (currentTimePeriod === 'tarde') {
          // Warm sunset/dusk tint reflecting afternoon São Paulo light
          grad.addColorStop(0, `rgba(254, 215, 170, 0)`);
          grad.addColorStop(0.6, `rgba(254, 215, 170, ${drop.alpha * 0.75})`);
          grad.addColorStop(1, `rgba(224, 231, 255, ${drop.alpha})`);
        } else if (currentTimePeriod === 'manha') {
          // Fresh morning golden-silver dawn drizzle
          grad.addColorStop(0, `rgba(253, 230, 138, 0)`);
          grad.addColorStop(0.6, `rgba(253, 230, 138, ${drop.alpha * 0.75})`);
          grad.addColorStop(1, `rgba(224, 242, 254, ${drop.alpha})`);
        } else {
          // Midnight celestial silver-indigo drizzle
          grad.addColorStop(0, `rgba(186, 230, 253, 0)`);
          grad.addColorStop(0.6, `rgba(186, 230, 253, ${drop.alpha * 0.7})`);
          grad.addColorStop(1, `rgba(216, 180, 254, ${drop.alpha})`);
        }

        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + drop.vx * (drop.length / drop.vy), drop.y + drop.length);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Draw Soft Ambient Mist Orbs
    if (mists.length > 0) {
      for (let i = 0; i < mists.length; i++) {
        const mist = mists[i];
        mist.x += mist.vx;
        mist.angle += 0.008;

        if (mist.x - mist.radius > width) {
          mist.x = -mist.radius;
        }

        const floatingY = mist.y + Math.sin(mist.angle) * 12;

        ctx.save();
        const mistGrad = ctx.createRadialGradient(
          mist.x,
          floatingY,
          0,
          mist.x,
          floatingY,
          mist.radius
        );

        if (currentTimePeriod === 'tarde') {
          mistGrad.addColorStop(0, `rgba(251, 146, 60, ${mist.alpha * 0.9})`);
          mistGrad.addColorStop(0.5, `rgba(148, 163, 184, ${mist.alpha * 0.5})`);
          mistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        } else if (currentTimePeriod === 'manha') {
          mistGrad.addColorStop(0, `rgba(245, 158, 11, ${mist.alpha * 0.85})`);
          mistGrad.addColorStop(0.5, `rgba(56, 189, 248, ${mist.alpha * 0.45})`);
          mistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        } else {
          mistGrad.addColorStop(0, `rgba(99, 102, 241, ${mist.alpha * 0.9})`);
          mistGrad.addColorStop(0.5, `rgba(30, 41, 59, ${mist.alpha * 0.5})`);
          mistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        }

        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(mist.x, floatingY, mist.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Draw Splashes on Floor / Cards
    if (splashes.length > 0) {
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        ctx.save();
        ctx.strokeStyle = currentTimePeriod === 'tarde'
          ? `rgba(254, 215, 170, ${s.alpha})`
          : `rgba(186, 230, 253, ${s.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.rx, s.rx * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        s.rx += 0.55;
        s.alpha *= 0.91;

        if (s.alpha < 0.02) {
          splashes.splice(i, 1);
        }
      }
    }

    // 4. Clear Night Stars
    if (stars.length > 0) {
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.phase += star.twinkleSpeed;
        const currentAlpha = star.baseAlpha + Math.sin(star.phase) * 0.25;

        ctx.save();
        ctx.fillStyle = star.isWarm
          ? `rgba(254, 240, 138, ${Math.max(0, currentAlpha)})`
          : `rgba(224, 242, 254, ${Math.max(0, currentAlpha)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Random shooting star
      shootingStarTimer++;
      if (shootingStarTimer > 400 && Math.random() < 0.02 && shootingStars.length === 0) {
        shootingStars.push({
          x: Math.random() * (width * 0.7),
          y: Math.random() * (height * 0.4),
          vx: 8 + Math.random() * 6,
          vy: 4 + Math.random() * 3,
          length: 60 + Math.random() * 40,
          alpha: 0.95
        });
        shootingStarTimer = 0;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx;
        ss.y += ss.vy;
        ss.alpha *= 0.94;

        ctx.save();
        const ssGrad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 4, ss.y - ss.vy * 4);
        ssGrad.addColorStop(0, `rgba(255, 255, 255, ${ss.alpha})`);
        ssGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = ssGrad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 3.5, ss.y - ss.vy * 3.5);
        ctx.stroke();
        ctx.restore();

        if (ss.alpha < 0.03) {
          shootingStars.splice(i, 1);
        }
      }
    }

    // 5. Clear Day Sun Motes
    if (sunMotes.length > 0) {
      for (let i = 0; i < sunMotes.length; i++) {
        const mote = sunMotes[i];
        mote.y += mote.vy;
        mote.phase += mote.pulseSpeed;
        mote.x += Math.sin(mote.phase) * 0.35;

        if (mote.y < -20) {
          mote.y = height + 20;
          mote.x = Math.random() * width;
        }

        const alpha = mote.alpha * (0.8 + Math.sin(mote.phase) * 0.2);

        ctx.save();
        const moteGrad = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, mote.radius);
        const col = currentTimePeriod === 'tarde' ? '249, 115, 22' : '250, 204, 21';
        moteGrad.addColorStop(0, `rgba(${col}, ${alpha})`);
        moteGrad.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = moteGrad;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 6. Clouds
    if (clouds.length > 0) {
      for (let i = 0; i < clouds.length; i++) {
        const cl = clouds[i];
        cl.x += cl.vx;
        if (cl.x - cl.radius > width) {
          cl.x = -cl.radius;
        }

        ctx.save();
        const cGrad = ctx.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.radius);
        cGrad.addColorStop(0, `rgba(148, 163, 184, ${cl.alpha})`);
        cGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    animFrameId = requestAnimationFrame(renderLoop);
  }

  // --- Page Visibility Listener (saves CPU when user is on another tab) ---
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
  });

  // --- Initial Setup ---
  // Initial time of day sync
  const now = new Date();
  const spTimeStr = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    hour12: false
  }).format(now);
  const initialHour = parseInt(spTimeStr, 10);
  currentTimePeriod = mapHourToPeriod(initialHour);
  document.body.setAttribute('data-time-period', currentTimePeriod);
  document.body.setAttribute('data-weather-type', currentWeatherCategory);

  resizeCanvas();
  renderLoop();
}

/* ==========================================================================
   10. Portal Orbee 360 — Authentication, Master Vault & Client Portal
   ========================================================================== */
let __portalBootedOnce = false;
let __masterModulesBooted = false;
let __portalProfile = null;
let __portalUsersCache = [];
let __previewingClientProfile = null;

function portalEscape(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function portalFormatBRL(val) {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function portalFormatDate(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).split('T')[0].split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

function portalFormatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function portalGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Bom dia';
  if (h >= 12 && h < 18) return 'Boa tarde';
  return 'Boa noite';
}

/* ==========================================================================
   Portal Visual Captcha (Espelha padrão Cabeceira — canvas distorcido 5 chars)
   ========================================================================== */
function initPortalCaptcha() {
  const challengeWrap = document.getElementById('portalCaptchaChallenge');
  const verifiedWrap = document.getElementById('portalCaptchaVerified');
  const canvas = document.getElementById('portalCaptchaCanvas');
  const input = document.getElementById('portalCaptchaInput');
  const btnOk = document.getElementById('btnPortalCaptchaOk');
  const btnRefresh = document.getElementById('btnPortalCaptchaRefresh');
  const errorEl = document.getElementById('portalCaptchaError');
  const submitBtn = document.getElementById('btnLoginSubmit');

  let challengeCode = '';
  let verified = false;

  const setSubmitState = () => {
    if (submitBtn && !submitBtn.classList.contains('is-loading')) {
      submitBtn.disabled = !verified;
    }
  };

  const drawCaptchaCanvas = (code) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.floor(Math.random() * 140)}, ${Math.floor(Math.random() * 140)}, ${Math.floor(Math.random() * 140)}, 0.35)`;
      ctx.lineWidth = 1.2 + Math.random();
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width, Math.random() * height,
        Math.random() * width, Math.random() * height,
        Math.random() * width, Math.random() * height
      );
      ctx.stroke();
    }

    for (let i = 0; i < 35; i++) {
      ctx.fillStyle = `rgba(${Math.floor(Math.random() * 150)}, ${Math.floor(Math.random() * 150)}, ${Math.floor(Math.random() * 150)}, 0.35)`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const charWidth = width / (code.length + 1);
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    const colors = ['#013220', '#1e293b', '#0f766e', '#831843', '#1e1b4b', '#1c1917'];

    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      ctx.save();
      const x = (i + 1) * charWidth + (Math.random() * 4 - 2);
      const y = height / 2 + (Math.random() * 4 - 2);
      const angle = (Math.random() * 30 - 15) * (Math.PI / 180);
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillText(char, -7, 0);
      ctx.restore();
    }
  };

  const setErrorVisible = (show) => {
    if (errorEl) errorEl.style.display = show ? 'block' : 'none';
    if (input) input.classList.toggle('is-error', show);
  };

  const generateChallenge = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    challengeCode = code;
    verified = false;
    if (input) input.value = '';
    setErrorVisible(false);
    if (challengeWrap) challengeWrap.style.display = 'flex';
    if (verifiedWrap) verifiedWrap.style.display = 'none';
    setSubmitState();
    setTimeout(() => drawCaptchaCanvas(code), 40);
  };

  const markVerified = () => {
    verified = true;
    setErrorVisible(false);
    if (challengeWrap) challengeWrap.style.display = 'none';
    if (verifiedWrap) verifiedWrap.style.display = 'flex';
    const loginErr = document.getElementById('loginErrorMsg');
    if (loginErr && /verificação de segurança/i.test(loginErr.textContent || '')) {
      loginErr.style.display = 'none';
    }
    setSubmitState();
  };

  const validateManual = () => {
    if (!input) return;
    const val = input.value.trim().toUpperCase();
    if (val.length === 5 && val === challengeCode.toUpperCase()) {
      markVerified();
    } else {
      generateChallenge();
      setErrorVisible(true);
    }
  };

  if (input) {
    input.addEventListener('input', () => {
      const upper = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
      if (input.value !== upper) input.value = upper;
      if (errorEl && errorEl.style.display === 'block') setErrorVisible(false);

      if (upper.length === 5) {
        if (upper === challengeCode.toUpperCase()) {
          markVerified();
        } else {
          setErrorVisible(true);
        }
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        validateManual();
      }
    });
  }

  if (btnOk) {
    btnOk.addEventListener('click', (e) => {
      e.preventDefault();
      validateManual();
    });
  }

  if (btnRefresh) {
    btnRefresh.addEventListener('click', (e) => {
      e.preventDefault();
      generateChallenge();
    });
  }

  generateChallenge();

  return {
    isVerified: () => verified,
    reset: () => generateChallenge()
  };
}

/* ==========================================================================
   Portal Activity Tracker (Client-only, Auto-Extensible)
   ========================================================================== */
const OrbeeTracker = (() => {
  const recentMap = new Map();
  let globalClickBound = false;

  const canTrack = () => Boolean(
    __portalProfile &&
    __portalProfile.role === 'client' &&
    !window.__portalPreviewingClient &&
    window.OrbeeSupabase &&
    typeof window.OrbeeSupabase.logPortalActivity === 'function'
  );

  const getCurrentSection = () => {
    const bc = document.getElementById('breadcrumbCurrent');
    const txt = bc ? bc.textContent.trim() : '';
    if (txt) return txt;
    const h = (window.location.hash || '').replace('#', '');
    const map = {
      'client-home': 'Resumo',
      'client-services': 'Meus Serviços',
      'client-reports': 'Relatórios PDF',
      'client-billing': 'Pagamentos'
    };
    return map[h] || 'Portal do Cliente';
  };

  const truncate = (str, max = 90) => {
    const clean = String(str || '').replace(/\s+/g, ' ').trim();
    return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
  };

  const track = (eventType, actionLabel, section = '', targetId = '', extraMeta = {}, options = {}) => {
    if (!canTrack()) return Promise.resolve(false);

    const resolvedSection = section || getCurrentSection();
    const dedupeKey = `${eventType}|${targetId}|${actionLabel}`;
    const now = Date.now();
    const prev = recentMap.get(dedupeKey) || 0;
    if (!options.skipDedupe && now - prev < 400) {
      return Promise.resolve(false);
    }
    recentMap.set(dedupeKey, now);

    const entry = {
      user_id: __portalProfile.user_id,
      company_name: __portalProfile.company_name || __portalProfile.display_name || __portalProfile.email || 'Cliente',
      event_type: eventType,
      action_label: truncate(actionLabel, 280),
      section: resolvedSection,
      target_id: targetId || '',
      metadata: {
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        is_mobile: window.innerWidth <= 768,
        hash: window.location.hash || '',
        ...extraMeta
      }
    };

    const insertPromise = window.OrbeeSupabase.logPortalActivity(entry).catch(() => false);
    if (options.awaitInsert) {
      return Promise.race([
        insertPromise,
        new Promise(resolve => setTimeout(() => resolve(false), 1200))
      ]);
    }
    return insertPromise;
  };

  const initGlobalClickTracker = () => {
    if (globalClickBound) return;
    const appLayout = document.getElementById('appLayout');
    if (!appLayout) return;
    globalClickBound = true;

    appLayout.addEventListener('click', (e) => {
      if (!canTrack() || e.__orbeeTracked) return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const el = target.closest('[data-track], button, a, input, select, summary, [role="button"], [role="tab"], .client-kpi-card, .client-service-card, .client-report-card, .client-billing-card, .portal-report-row');
      if (!el) return;
      if (el.getAttribute('data-track-manual') === 'true') return;

      e.__orbeeTracked = true;

      const targetId = el.getAttribute('data-track') || el.id || el.getAttribute('name') || el.tagName.toLowerCase();
      const isWaLink = el.matches('a[href*="wa.me"]');
      const eventType = el.getAttribute('data-track-type') || (isWaLink ? 'click_support' : 'click_element');
      const inSidebar = Boolean(el.closest('#dashboardSidebar'));
      const section = inSidebar ? 'Menu Lateral' : getCurrentSection();

      let label = el.getAttribute('data-track-label') || '';
      if (!label) {
        if (el.matches('.client-kpi-card')) {
          const kLabel = el.querySelector('.client-kpi-label')?.textContent?.trim() || 'Indicador';
          const kVal = el.querySelector('.client-kpi-value')?.textContent?.trim() || '';
          label = kVal ? `Clicou no indicador: ${kLabel} (${kVal})` : `Clicou no indicador: ${kLabel}`;
        } else if (el.matches('.client-service-card')) {
          const sTitle = el.querySelector('h4')?.textContent?.trim() || 'Serviço';
          label = `Clicou no serviço: ${sTitle}`;
        } else if (el.matches('.client-billing-card')) {
          const bTitle = el.querySelector('h4')?.textContent?.trim() || 'Pagamento';
          label = `Clicou no card financeiro: ${bTitle}`;
        } else if (el.matches('.client-report-card')) {
          const rTitle = el.querySelector('h4')?.textContent?.trim() || 'Relatório';
          label = `Clicou no card do relatório: ${rTitle}`;
        } else {
          const visible = el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('placeholder') || el.id || el.tagName;
          label = `Clicou em "${truncate(visible, 90)}"`;
        }
      }

      const meta = { tag: el.tagName.toLowerCase() };
      const href = el.getAttribute('href');
      if (href) meta.href = href;

      track(eventType, label, section, targetId, meta);
    }, false);
  };

  return {
    canTrack,
    getCurrentSection,
    track,
    initGlobalClickTracker
  };
})();
window.OrbeeTracker = OrbeeTracker;

function initPortalAuth() {
  const loginScreen = document.getElementById('portalLoginScreen');
  const authLoading = document.getElementById('portalAuthLoading');
  const appLayout = document.getElementById('appLayout');
  const loginForm = document.getElementById('portalLoginForm');
  const loginEmailInput = document.getElementById('loginEmailInput');
  const loginPasswordInput = document.getElementById('loginPasswordInput');
  const togglePwdBtn = document.getElementById('toggleLoginPassword');
  const loginErrorMsg = document.getElementById('loginErrorMsg');
  const btnLoginSubmit = document.getElementById('btnLoginSubmit');
  const btnLogout = document.getElementById('btnLogout');
  const captcha = initPortalCaptcha();

  const showLogin = (errorText = '', shouldResetCaptcha = true) => {
    if (authLoading) authLoading.style.display = 'none';
    if (appLayout) appLayout.style.display = 'none';
    if (loginScreen) loginScreen.style.display = 'flex';
    if (shouldResetCaptcha && captcha) {
      captcha.reset();
    }
    if (loginErrorMsg) {
      if (errorText) {
        loginErrorMsg.textContent = errorText;
        loginErrorMsg.style.display = 'block';
      } else {
        loginErrorMsg.style.display = 'none';
      }
    }
  };

  if (togglePwdBtn && loginPasswordInput) {
    togglePwdBtn.addEventListener('click', () => {
      loginPasswordInput.type = loginPasswordInput.type === 'password' ? 'text' : 'password';
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      if (OrbeeTracker.canTrack()) {
        await OrbeeTracker.track('logout', 'Saiu do Portal', OrbeeTracker.getCurrentSection(), 'btnLogout', {}, { awaitInsert: true });
      }
      try {
        if (window.OrbeeSupabase) await window.OrbeeSupabase.signOut();
      } catch (err) {
        console.warn('[Portal] Erro ao sair:', err);
      }
      clearSensitivePortalDOM();
      __portalProfile = null;
      __previewingClientProfile = null;
      window.__portalPreviewingClient = false;
      window.__portalCurrentRole = null;
      if (loginForm) loginForm.reset();
      history.replaceState(null, '', '#');
      showLogin('', true);
    });
  }

  // LGPD: encerramento automático de sessão após 30 min de inatividade
  initInactivityGuard(async () => {
    if (!__portalProfile) return;
    if (OrbeeTracker.canTrack()) {
      await OrbeeTracker.track('logout', 'Sessão encerrada por inatividade (30 min)', OrbeeTracker.getCurrentSection(), 'inactivity-timeout', { reason: 'inactivity_timeout' }, { awaitInsert: true });
    }
    try {
      if (window.OrbeeSupabase) await window.OrbeeSupabase.signOut();
    } catch (_) {}
    clearSensitivePortalDOM();
    __portalProfile = null;
    __previewingClientProfile = null;
    window.__portalPreviewingClient = false;
    window.__portalCurrentRole = null;
    if (loginForm) loginForm.reset();
    history.replaceState(null, '', '#');
    showLogin('Sua sessão foi encerrada por inatividade para proteção dos seus dados (LGPD).', true);
  });

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.OrbeeSupabase) {
        showLogin('Serviço de autenticação indisponível no momento.', false);
        return;
      }

      if (!captcha.isVerified()) {
        showLogin('Por favor, conclua a verificação de segurança (código da imagem).', false);
        return;
      }

      const email = loginEmailInput ? loginEmailInput.value.trim() : '';
      const password = loginPasswordInput ? loginPasswordInput.value : '';

      if (btnLoginSubmit) {
        btnLoginSubmit.disabled = true;
        btnLoginSubmit.classList.add('is-loading');
        btnLoginSubmit.querySelector('span').textContent = 'Entrando...';
      }
      if (loginErrorMsg) loginErrorMsg.style.display = 'none';

      try {
        await window.OrbeeSupabase.signIn(email, password);
        const profile = await window.OrbeeSupabase.getCurrentPortalProfile();
        if (!profile) {
          await window.OrbeeSupabase.signOut();
          throw new Error('Seu usuário não possui um perfil configurado no Portal.');
        }
        await bootPortalForProfile(profile, { loginMode: 'password' });
      } catch (err) {
        const msg = /invalid login credentials/i.test(err?.message || '')
          ? 'E-mail ou senha incorretos. Confira seus dados e tente novamente.'
          : (err?.message || 'Não foi possível entrar no Portal.');
        showLogin(msg, true);
      } finally {
        if (btnLoginSubmit) {
          btnLoginSubmit.classList.remove('is-loading');
          btnLoginSubmit.disabled = !captcha.isVerified();
          btnLoginSubmit.querySelector('span').textContent = 'Entrar no Portal';
        }
      }
    });
  }

  // Boot check for existing active session
  (async () => {
    if (!window.OrbeeSupabase) {
      showLogin('', false);
      return;
    }
    if (authLoading) authLoading.style.display = 'flex';
    if (loginScreen) loginScreen.style.display = 'none';

    try {
      const session = await window.OrbeeSupabase.getSession();
      if (!session?.user) {
        showLogin('', false);
        return;
      }
      const profile = await window.OrbeeSupabase.getCurrentPortalProfile();
      if (!profile) {
        await window.OrbeeSupabase.signOut();
        showLogin('', true);
        return;
      }
      await bootPortalForProfile(profile, { loginMode: 'session_restore' });
    } catch (err) {
      console.warn('[Portal] Falha ao restaurar sessão:', err);
      showLogin('', false);
    }
  })();
}

function setSidebarRoleMode(role, displayName, roleLabel) {
  const sidebarBrandSub = document.getElementById('sidebarBrandSub');
  const avatarEl = document.getElementById('sidebarUserAvatar');
  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  const supabaseCard = document.getElementById('supabaseStatusCard');
  const footerAttr = document.querySelector('.footer-attribution');

  document.querySelectorAll('.sidebar-nav .nav-item[data-role]').forEach(li => {
    li.style.display = li.getAttribute('data-role') === role ? '' : 'none';
  });

  if (sidebarBrandSub) sidebarBrandSub.textContent = role === 'master' ? 'Master' : 'Área do Cliente';
  if (avatarEl) avatarEl.textContent = (displayName || 'O').trim().slice(0, 1).toUpperCase();
  if (nameEl) nameEl.textContent = displayName || 'Usuário';
  if (roleEl) roleEl.textContent = roleLabel || (role === 'master' ? 'Master' : 'Cliente');
  if (supabaseCard) supabaseCard.style.display = role === 'master' ? '' : 'none';
  if (footerAttr) footerAttr.style.display = role === 'master' ? '' : 'none';
}

async function bootPortalForProfile(profile, options = {}) {
  __portalProfile = profile;
  __previewingClientProfile = null;
  window.__portalPreviewingClient = false;
  window.__portalCurrentRole = profile.role;

  const loginScreen = document.getElementById('portalLoginScreen');
  const authLoading = document.getElementById('portalAuthLoading');
  const appLayout = document.getElementById('appLayout');
  const impersonateBanner = document.getElementById('impersonateBanner');

  if (authLoading) authLoading.style.display = 'none';
  if (loginScreen) loginScreen.style.display = 'none';
  if (appLayout) appLayout.style.display = '';
  if (impersonateBanner) impersonateBanner.style.display = 'none';

  const displayName = profile.display_name || profile.company_name || profile.email;
  setSidebarRoleMode(profile.role, displayName, profile.role === 'master' ? 'Administrador Master' : 'Cliente');

  OrbeeTracker.initGlobalClickTracker();

  if (profile.role === 'client') {
    const loginMode = options.loginMode || 'session_restore';
    OrbeeTracker.track(
      'login',
      loginMode === 'password' ? 'Fez login no Portal' : 'Acessou o Portal (sessão ativa)',
      'Login',
      'portal-auth',
      { login_mode: loginMode }
    );
  }

  if (!__portalBootedOnce) {
    __portalBootedOnce = true;
    initGreetingAndClock();
    initSidebar();
    initDashboardTabs(profile.role);
    initClientQuickButtons();
  } else if (window.showDashboardTab) {
    window.showDashboardTab(profile.role === 'client' ? 'client-home' : 'overview');
  }

  if (profile.role === 'master') {
    if (!__masterModulesBooted) {
      __masterModulesBooted = true;
      initSupabaseConnection();
      initTemplateManager();
      initClientsManager();
      initLinksManager();
      initWeatherService();
      initPortalUsersManager();
      initPortalLogsManager();
      initPortalBlogManager();
      initPortalToolLeadsManager();
    } else if (window.refreshPortalUsersList) {
      window.refreshPortalUsersList();
    }
  } else {
    await renderClientPortal(profile);
  }
}

function initClientQuickButtons() {
  const goReports = document.getElementById('btnClientGoReports');
  const goBilling = document.getElementById('btnClientGoBilling');
  const exitImp = document.getElementById('btnExitImpersonate');

  if (goReports) goReports.addEventListener('click', () => window.showDashboardTab && window.showDashboardTab('client-reports'));
  if (goBilling) goBilling.addEventListener('click', () => window.showDashboardTab && window.showDashboardTab('client-billing'));
  if (exitImp) {
    exitImp.addEventListener('click', () => {
      if (!__portalProfile || __portalProfile.role !== 'master') return;
      __previewingClientProfile = null;
      window.__portalPreviewingClient = false;
      window.__portalCurrentRole = 'master';
      const banner = document.getElementById('impersonateBanner');
      if (banner) banner.style.display = 'none';
      setSidebarRoleMode('master', __portalProfile.display_name || 'André', 'Administrador Master');
      if (window.showDashboardTab) window.showDashboardTab('portal-users');
    });
  }
}

/* ---------- Client Portal Renderer ---------- */
async function renderClientPortal(profile) {
  const companyName = profile.company_name || profile.display_name || 'Cliente';
  const welcomeTitle = document.getElementById('clientWelcomeTitle');
  const welcomeSub = document.getElementById('clientWelcomeSub');
  const kpiGrid = document.getElementById('clientKpiGrid');
  const homeReportsList = document.getElementById('clientHomeReportsList');
  const homeBillingSummary = document.getElementById('clientHomeBillingSummary');
  const servicesGrid = document.getElementById('clientServicesGrid');
  const reportsGrid = document.getElementById('clientReportsGrid');
  const billingGrid = document.getElementById('clientBillingGrid');
  const supportNav = document.getElementById('navLinkClientSupport');
  const supportHeader = document.getElementById('clientSupportHeaderBtn');

  const waUrl = `https://wa.me/5511995313856?text=${encodeURIComponent(`Olá! Sou da ${companyName} e estou entrando em contato pelo Portal Orbee 360.`)}`;
  if (supportNav) supportNav.href = waUrl;
  if (supportHeader) supportHeader.href = waUrl;

  if (welcomeTitle) welcomeTitle.textContent = `${portalGreeting()}, ${companyName}!`;
  if (welcomeSub) welcomeSub.textContent = 'Confira o resumo de desempenho, seus serviços contratados e seus relatórios mensais em PDF.';

  // Big Numbers KPIs
  const metrics = Array.isArray(profile.metrics) && profile.metrics.length > 0
    ? profile.metrics
    : [
        { label: 'Total de Cliques', value: '—', delta: 'Atualizado mensalmente' },
        { label: 'Visualizações no Google', value: '—', delta: 'Atualizado mensalmente' },
        { label: 'Avaliações Respondidas', value: '—', delta: 'Atualizado mensalmente' },
        { label: 'Rotas e Ligações', value: '—', delta: 'Atualizado mensalmente' }
      ];

  if (kpiGrid) {
    kpiGrid.innerHTML = metrics.map(m => `
      <div class="client-kpi-card">
        <span class="client-kpi-label">${portalEscape(m.label)}</span>
        <div class="client-kpi-value">${portalEscape(m.value)}</div>
        ${m.delta ? `<span class="client-kpi-delta">${portalEscape(m.delta)}</span>` : ''}
      </div>
    `).join('');
  }

  // Services
  const services = Array.isArray(profile.services) ? profile.services : [];
  if (servicesGrid) {
    if (services.length === 0) {
      servicesGrid.innerHTML = `<div class="client-empty-inline">Nenhum serviço listado ainda.</div>`;
    } else {
      servicesGrid.innerHTML = services.map(s => {
        const st = s.status || 'ativo';
        const stClass = st === 'ativo' ? 'ok' : (st === 'pausado' ? 'danger' : 'warn');
        const stLabel = st === 'ativo' ? 'Ativo' : (st === 'em_andamento' ? 'Em Andamento' : (st === 'concluido' ? 'Concluído' : 'Pausado'));
        return `
          <div class="client-service-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;">
              <h4>${portalEscape(s.name)}</h4>
              <span class="portal-meta-pill ${stClass}">${portalEscape(stLabel)}</span>
            </div>
            ${s.description ? `<p>${portalEscape(s.description)}</p>` : ''}
            <span class="portal-meta-pill">Início: ${portalEscape(portalFormatDate(s.start_date || profile.join_date))}</span>
          </div>
        `;
      }).join('');
    }
  }

  // Billing
  const payStatus = profile.payment_status || 'em_dia';
  const payStatusLabel = payStatus === 'em_dia' ? 'Em dia' : (payStatus === 'pendente' ? 'Pendente' : 'Atrasado');
  const payStatusClass = payStatus === 'em_dia' ? 'ok' : (payStatus === 'pendente' ? 'warn' : 'danger');
  const monthlyStr = portalFormatBRL(profile.monthly_value);
  const dueText = profile.next_payment_date
    ? portalFormatDate(profile.next_payment_date)
    : (profile.payment_day ? `Todo dia ${profile.payment_day}` : 'A combinar');

  if (homeBillingSummary) {
    homeBillingSummary.innerHTML = `
      <div class="client-billing-big">${portalEscape(monthlyStr)}<span style="font-size:0.9rem;color:var(--text-muted);font-weight:500;"> /mês</span></div>
      <div class="portal-user-meta">
        <span class="portal-meta-pill ${payStatusClass}">Status: ${portalEscape(payStatusLabel)}</span>
        <span class="portal-meta-pill">Forma: ${portalEscape(profile.payment_method || 'Pix')}</span>
        <span class="portal-meta-pill">Vencimento: ${portalEscape(dueText)}</span>
      </div>
    `;
  }

  if (billingGrid) {
    billingGrid.innerHTML = `
      <div class="client-billing-card">
        <h4>Valor Mensal do Plano</h4>
        <div class="client-billing-big">${portalEscape(monthlyStr)}</div>
        <span class="portal-meta-pill ${payStatusClass}" style="align-self:flex-start;">Situação: ${portalEscape(payStatusLabel)}</span>
      </div>
      <div class="client-billing-card">
        <h4>Forma de Pagamento</h4>
        <div class="client-billing-big" style="font-size:1.75rem;">${portalEscape(profile.payment_method || 'Pix')}</div>
        <p>Em caso de dúvidas ou segunda via, fale com nosso atendimento pelo WhatsApp.</p>
      </div>
      <div class="client-billing-card">
        <h4>Data de Pagamento</h4>
        <div class="client-billing-big" style="font-size:1.75rem;">${portalEscape(dueText)}</div>
        <span class="portal-meta-pill" style="align-self:flex-start;">Adesão: ${portalEscape(portalFormatDate(profile.join_date))}</span>
      </div>
    `;
  }

  // Reports (PDFs)
  let reports = [];
  try {
    reports = await window.OrbeeSupabase.fetchClientReports(profile.user_id);
  } catch (err) {
    console.warn('[Portal] Erro ao carregar relatórios PDF:', err);
  }

  const bindReportButtons = (container) => {
    container.querySelectorAll('[data-pdf-path]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const path = btn.getAttribute('data-pdf-path');
        const mode = btn.getAttribute('data-pdf-mode');
        const fname = btn.getAttribute('data-pdf-name') || 'relatorio.pdf';
        const rId = btn.getAttribute('data-pdf-id') || '';
        const rTitle = btn.getAttribute('data-pdf-title') || fname;
        const rMonth = btn.getAttribute('data-pdf-month') || '';

        if (OrbeeTracker.canTrack()) {
          const eventType = mode === 'download' ? 'download_pdf' : 'view_pdf';
          const verb = mode === 'download' ? 'Baixou o relatório' : 'Visualizou o relatório';
          const label = rMonth ? `${verb}: ${rTitle} (${rMonth})` : `${verb}: ${rTitle}`;
          OrbeeTracker.track(eventType, label, OrbeeTracker.getCurrentSection(), `pdf-${rId || fname}`, {
            file_name: fname,
            reference_month: rMonth,
            mode
          });
        }

        btn.disabled = true;
        try {
          const url = await window.OrbeeSupabase.getReportSignedUrl(path, mode === 'download' ? fname : undefined);
          if (url) window.open(url, '_blank', 'noopener,noreferrer');
        } catch (err) {
          alert('Erro ao abrir o relatório PDF: ' + (err?.message || err));
        } finally {
          btn.disabled = false;
        }
      });
    });
  };

  if (homeReportsList) {
    if (reports.length === 0) {
      homeReportsList.innerHTML = `<div class="client-empty-inline">Ainda não há relatórios em PDF disponíveis. Assim que o próximo fechamento for enviado, ele aparecerá aqui.</div>`;
    } else {
      homeReportsList.innerHTML = reports.slice(0, 3).map(r => `
        <div class="portal-report-row">
          <div class="portal-report-row-info">
            <strong>${portalEscape(r.title)}</strong>
            <span>${portalEscape(r.reference_month)} • ${portalEscape(portalFormatBytes(r.file_size))}</span>
          </div>
          <button type="button" class="btn-pdf-download" data-track-manual="true" data-pdf-id="${portalEscape(r.id)}" data-pdf-title="${portalEscape(r.title)}" data-pdf-month="${portalEscape(r.reference_month)}" data-pdf-path="${portalEscape(r.file_path)}" data-pdf-name="${portalEscape(r.file_name)}" data-pdf-mode="download">Baixar PDF</button>
        </div>
      `).join('');
      bindReportButtons(homeReportsList);
    }
  }

  if (reportsGrid) {
    if (reports.length === 0) {
      reportsGrid.innerHTML = `<div class="client-empty-inline">Nenhum relatório PDF enviado até o momento.</div>`;
    } else {
      reportsGrid.innerHTML = reports.map(r => `
        <div class="client-report-card">
          <div>
            <span class="portal-meta-pill ok">${portalEscape(r.reference_month)}</span>
            <h4 style="margin-top:0.75rem;">${portalEscape(r.title)}</h4>
            ${r.summary ? `<p style="margin-top:0.4rem;">${portalEscape(r.summary)}</p>` : ''}
            <p style="margin-top:0.5rem;font-size:0.78rem;color:var(--text-muted);">${portalEscape(r.file_name)} • ${portalEscape(portalFormatBytes(r.file_size))}</p>
          </div>
          <div class="client-report-actions">
            <button type="button" class="btn-pdf-download" data-track-manual="true" data-pdf-id="${portalEscape(r.id)}" data-pdf-title="${portalEscape(r.title)}" data-pdf-month="${portalEscape(r.reference_month)}" data-pdf-path="${portalEscape(r.file_path)}" data-pdf-name="${portalEscape(r.file_name)}" data-pdf-mode="download">Baixar PDF</button>
            <button type="button" class="btn-pdf-view" data-track-manual="true" data-pdf-id="${portalEscape(r.id)}" data-pdf-title="${portalEscape(r.title)}" data-pdf-month="${portalEscape(r.reference_month)}" data-pdf-path="${portalEscape(r.file_path)}" data-pdf-name="${portalEscape(r.file_name)}" data-pdf-mode="view">Visualizar</button>
          </div>
        </div>
      `).join('');
      bindReportButtons(reportsGrid);
    }
  }
}

/* ---------- Master: Portal dos Clientes (Inline Workspace) ---------- */
function initPortalUsersManager() {
  const selectorBar = document.getElementById('portalClientSelectorBar');
  const workspace = document.getElementById('portalClientWorkspace');
  const emptyState = document.getElementById('portalUsersEmptyState');
  const totalBadge = document.getElementById('totalPortalUsersBadge');
  const btnNew = document.getElementById('btnNewPortalUser');
  const btnEmptyNew = document.getElementById('btnEmptyNewPortalUser');

  // Workspace Identity & Creds Elements
  const wsAvatar = document.getElementById('wsAvatar');
  const wsCompanyName = document.getElementById('wsCompanyName');
  const wsContactText = document.getElementById('wsContactText');
  const wsPayBadge = document.getElementById('wsPayBadge');
  const wsLoginEmail = document.getElementById('wsLoginEmail');
  const wsPwdDisplay = document.getElementById('wsPwdDisplay');
  const btnWsTogglePwd = document.getElementById('btnWsTogglePwd');
  const btnWsCopyEmail = document.getElementById('btnWsCopyEmail');
  const btnWsCopyPwd = document.getElementById('btnWsCopyPwd');
  const btnWsPreview = document.getElementById('btnWsPreview');
  const btnWsViewLogs = document.getElementById('btnWsViewLogs');
  const btnWsEditCreds = document.getElementById('btnWsEditCreds');
  const btnWsDeleteClient = document.getElementById('btnWsDeleteClient');

  // Workspace Reports Elements
  const wsReportsCountBadge = document.getElementById('wsReportsCountBadge');
  const wsReportUploadForm = document.getElementById('wsReportUploadForm');
  const wsRepTitle = document.getElementById('wsRepTitle');
  const wsRepMonth = document.getElementById('wsRepMonth');
  const wsRepSummary = document.getElementById('wsRepSummary');
  const wsRepFile = document.getElementById('wsRepFile');
  const wsUploadFeedback = document.getElementById('wsUploadFeedback');
  const btnWsUploadReport = document.getElementById('btnWsUploadReport');
  const wsReportsList = document.getElementById('wsReportsList');

  // Workspace Inline Editor Form
  const wsEditorForm = document.getElementById('wsEditorForm');
  const wsMetricsList = document.getElementById('wsMetricsList');
  const wsServicesList = document.getElementById('wsServicesList');
  const btnWsAddMetric = document.getElementById('btnWsAddMetric');
  const btnWsAddService = document.getElementById('btnWsAddService');
  const wsCompanyInput = document.getElementById('wsCompanyInput');
  const wsContactInput = document.getElementById('wsContactInput');
  const wsStatusSelect = document.getElementById('wsStatusSelect');
  const wsMonthlyValueInput = document.getElementById('wsMonthlyValueInput');
  const wsPaymentDayInput = document.getElementById('wsPaymentDayInput');
  const wsNextPaymentInput = document.getElementById('wsNextPaymentInput');
  const wsJoinDateInput = document.getElementById('wsJoinDateInput');
  const wsPaymentMethodSelect = document.getElementById('wsPaymentMethodSelect');
  const wsPaymentStatusSelect = document.getElementById('wsPaymentStatusSelect');
  const wsNotesInput = document.getElementById('wsNotesInput');
  const wsSaveFeedback = document.getElementById('wsSaveFeedback');
  const btnWsSaveProfile = document.getElementById('btnWsSaveProfile');

  // User Create Modal
  const userModal = document.getElementById('portalUserModalBackdrop');
  const userModalTitle = document.getElementById('portalUserModalTitle');
  const userModalClose = document.getElementById('portalUserModalCloseBtn');
  const btnCancelUser = document.getElementById('btnCancelPortalUserModal');
  const userForm = document.getElementById('portalUserForm');
  const puUserId = document.getElementById('puUserIdInput');
  const puCompany = document.getElementById('puCompanyInput');
  const puStatus = document.getElementById('puStatusSelect');
  const puAuthFieldsRow = document.getElementById('puAuthFieldsRow');
  const puEmail = document.getElementById('puEmailInput');
  const puPassword = document.getElementById('puPasswordInput');
  const puContact = document.getElementById('puContactInput');
  const puJoinDate = document.getElementById('puJoinDateInput');
  const puMonthlyValue = document.getElementById('puMonthlyValueInput');
  const puPaymentDay = document.getElementById('puPaymentDayInput');
  const puNextPayment = document.getElementById('puNextPaymentInput');
  const puPaymentMethod = document.getElementById('puPaymentMethodSelect');
  const puPaymentStatus = document.getElementById('puPaymentStatusSelect');
  const puNotes = document.getElementById('puNotesInput');
  const puServicesList = document.getElementById('puServicesList');
  const puMetricsList = document.getElementById('puMetricsList');
  const btnAddService = document.getElementById('btnAddServiceRow');
  const btnAddMetric = document.getElementById('btnAddMetricRow');

  // Creds Modal
  const credsModal = document.getElementById('portalCredsModalBackdrop');
  const credsClose = document.getElementById('portalCredsModalCloseBtn');
  const btnCancelCreds = document.getElementById('btnCancelCredsModal');
  const credsForm = document.getElementById('portalCredsForm');
  const pcUserId = document.getElementById('pcUserIdInput');
  const pcCompanyLabel = document.getElementById('pcCompanyLabel');
  const pcEmail = document.getElementById('pcEmailInput');
  const pcPassword = document.getElementById('pcPasswordInput');
  const btnGenPwd = document.getElementById('btnGeneratePassword');
  const btnCopyCredsModal = document.getElementById('btnCopyCredsFromModal');

  let selectedClientId = null;

  const setFeedback = (el, text, isError = false, autoClear = true) => {
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('is-error', isError);
    if (autoClear && text) {
      setTimeout(() => { if (el.textContent === text) el.textContent = ''; }, 4500);
    }
  };

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
    let out = 'Orbee';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  };

  const addServiceRow = (container, item = { name: '', status: 'ativo', description: '' }) => {
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'portal-dyn-row';
    row.innerHTML = `
      <input type="text" class="form-input srv-name" placeholder="Nome do serviço" value="${portalEscape(item.name || '')}">
      <select class="form-select srv-status">
        <option value="ativo" ${item.status === 'ativo' ? 'selected' : ''}>Ativo</option>
        <option value="em_andamento" ${item.status === 'em_andamento' ? 'selected' : ''}>Em andamento</option>
        <option value="concluido" ${item.status === 'concluido' ? 'selected' : ''}>Concluído</option>
        <option value="pausado" ${item.status === 'pausado' ? 'selected' : ''}>Pausado</option>
      </select>
      <input type="text" class="form-input srv-desc" placeholder="Resumo curto" value="${portalEscape(item.description || '')}">
      <button type="button" class="btn-row-remove" title="Remover">×</button>
    `;
    row.querySelector('.btn-row-remove').addEventListener('click', () => row.remove());
    container.appendChild(row);
  };

  const addMetricRow = (container, item = { label: '', value: '', delta: '' }) => {
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'portal-dyn-row';
    row.innerHTML = `
      <input type="text" class="form-input met-label" placeholder="Ex: Total de Cliques" value="${portalEscape(item.label || '')}">
      <input type="text" class="form-input met-value" placeholder="Ex: 1.840" value="${portalEscape(item.value || '')}">
      <input type="text" class="form-input met-delta" placeholder="Ex: +18% este mês" value="${portalEscape(item.delta || '')}">
      <button type="button" class="btn-row-remove" title="Remover">×</button>
    `;
    row.querySelector('.btn-row-remove').addEventListener('click', () => row.remove());
    container.appendChild(row);
  };

  const getSelectedUser = () => __portalUsersCache.find(u => u.user_id === selectedClientId) || null;

  const renderSelectorBar = () => {
    if (!selectorBar) return;
    selectorBar.innerHTML = __portalUsersCache.map(u => {
      const company = u.company_name || u.display_name || u.email;
      const isActive = u.user_id === selectedClientId;
      return `
        <button type="button" class="portal-selector-pill ${isActive ? 'active' : ''}" data-select-uid="${portalEscape(u.user_id)}">
          <span class="selector-pill-avatar">${portalEscape(company.slice(0, 2).toUpperCase())}</span>
          <span>${portalEscape(company)}</span>
          <span class="selector-pill-count">${u.reports_count || 0} PDF</span>
        </button>
      `;
    }).join('');

    selectorBar.querySelectorAll('[data-select-uid]').forEach(btn => {
      btn.addEventListener('click', async () => {
        selectedClientId = btn.getAttribute('data-select-uid');
        renderSelectorBar();
        await populateWorkspace(getSelectedUser());
      });
    });
  };

  const loadWorkspaceReports = async (clientUserId) => {
    if (!wsReportsList) return;
    wsReportsList.innerHTML = `<div class="client-empty-inline">Carregando relatórios...</div>`;
    try {
      const reports = await window.OrbeeSupabase.fetchClientReports(clientUserId);
      const userObj = __portalUsersCache.find(u => u.user_id === clientUserId);
      if (userObj) userObj.reports_count = reports.length;
      if (wsReportsCountBadge) wsReportsCountBadge.textContent = `${reports.length} PDF(s)`;
      renderSelectorBar();

      if (reports.length === 0) {
        wsReportsList.innerHTML = `<div class="client-empty-inline">Nenhum PDF enviado ainda para este cliente.</div>`;
        return;
      }

      wsReportsList.innerHTML = reports.map(r => `
        <div class="portal-report-row">
          <div class="portal-report-row-info">
            <strong>${portalEscape(r.title)}</strong>
            <span>${portalEscape(r.reference_month)} • ${portalEscape(r.file_name)} (${portalEscape(portalFormatBytes(r.file_size))})</span>
          </div>
          <div style="display:flex;gap:0.45rem;">
            <button type="button" class="btn-portal-action accent" data-open-pdf="${portalEscape(r.file_path)}">Abrir</button>
            <button type="button" class="btn-portal-action danger" data-del-pdf="${portalEscape(r.id)}">Excluir</button>
          </div>
        </div>
      `).join('');

      wsReportsList.querySelectorAll('[data-open-pdf]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const url = await window.OrbeeSupabase.getReportSignedUrl(btn.getAttribute('data-open-pdf'));
          if (url) window.open(url, '_blank', 'noopener,noreferrer');
        });
      });

      wsReportsList.querySelectorAll('[data-del-pdf]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const rep = reports.find(r => r.id === btn.getAttribute('data-del-pdf'));
          if (!rep || !confirm(`Excluir o relatório "${rep.title}"?`)) return;
          try {
            await window.OrbeeSupabase.deleteClientReport(rep);
            setFeedback(wsUploadFeedback, '✓ PDF excluído.');
            await loadWorkspaceReports(clientUserId);
          } catch (err) {
            setFeedback(wsUploadFeedback, 'Erro ao excluir PDF: ' + (err?.message || err), true, false);
          }
        });
      });
    } catch (err) {
      wsReportsList.innerHTML = `<div class="client-empty-inline">Erro ao carregar PDFs: ${portalEscape(err?.message || err)}</div>`;
    }
  };

  const populateWorkspace = async (user) => {
    if (!user || !workspace) {
      if (workspace) workspace.style.display = 'none';
      return;
    }
    workspace.style.display = 'flex';
    setFeedback(wsSaveFeedback, '');
    setFeedback(wsUploadFeedback, '');

    const company = user.company_name || user.display_name || user.email;
    const loginEmail = user.vault?.login_email || user.email || '';
    const pwd = user.vault?.access_password || '';
    const payStatus = user.payment_status || 'em_dia';
    const payClass = payStatus === 'em_dia' ? 'ok' : (payStatus === 'pendente' ? 'warn' : 'danger');
    const payLabel = payStatus === 'em_dia' ? 'Em dia' : (payStatus === 'pendente' ? 'Pendente' : 'Atrasado');

    if (wsAvatar) wsAvatar.textContent = company.slice(0, 2).toUpperCase();
    if (wsCompanyName) wsCompanyName.textContent = company;
    if (wsContactText) wsContactText.textContent = user.contact || 'Cliente Portal Orbee 360';
    if (wsPayBadge) {
      wsPayBadge.className = `portal-meta-pill ${payClass}`;
      wsPayBadge.textContent = payLabel;
    }
    if (wsLoginEmail) wsLoginEmail.textContent = loginEmail;
    if (wsPwdDisplay) {
      wsPwdDisplay.setAttribute('data-pwd', pwd);
      wsPwdDisplay.setAttribute('data-masked', 'true');
      wsPwdDisplay.textContent = pwd ? '••••••••••' : '(não salva)';
    }
    if (btnWsTogglePwd) {
      btnWsTogglePwd.style.display = pwd ? '' : 'none';
      btnWsTogglePwd.textContent = 'Ver';
    }
    if (btnWsCopyPwd) btnWsCopyPwd.style.display = pwd ? '' : 'none';

    // Populate Inline Editor Fields
    if (wsCompanyInput) wsCompanyInput.value = user.company_name || user.display_name || '';
    if (wsContactInput) wsContactInput.value = user.contact || '';
    if (wsStatusSelect) wsStatusSelect.value = user.status || 'ativo';
    if (wsMonthlyValueInput) wsMonthlyValueInput.value = user.monthly_value ?? '';
    if (wsPaymentDayInput) wsPaymentDayInput.value = user.payment_day ?? '';
    if (wsNextPaymentInput) wsNextPaymentInput.value = user.next_payment_date ? String(user.next_payment_date).split('T')[0] : '';
    if (wsJoinDateInput) wsJoinDateInput.value = user.join_date ? String(user.join_date).split('T')[0] : '';
    if (wsPaymentMethodSelect) wsPaymentMethodSelect.value = user.payment_method || 'Pix';
    if (wsPaymentStatusSelect) wsPaymentStatusSelect.value = user.payment_status || 'em_dia';
    if (wsNotesInput) wsNotesInput.value = user.notes || '';

    if (wsMetricsList) {
      wsMetricsList.innerHTML = '';
      (Array.isArray(user.metrics) && user.metrics.length ? user.metrics : [{ label: 'Total de Cliques', value: '0', delta: '' }])
        .forEach(m => addMetricRow(wsMetricsList, m));
    }
    if (wsServicesList) {
      wsServicesList.innerHTML = '';
      (Array.isArray(user.services) && user.services.length ? user.services : [{ name: '', status: 'ativo', description: '' }])
        .forEach(s => addServiceRow(wsServicesList, s));
    }

    await loadWorkspaceReports(user.user_id);
  };

  const openCreateModal = () => {
    puServicesList.innerHTML = '';
    puMetricsList.innerHTML = '';
    userModalTitle.textContent = 'Novo Acesso Cliente';
    userForm.reset();
    puUserId.value = '';
    puAuthFieldsRow.style.display = 'flex';
    puEmail.required = true;
    puPassword.required = true;
    puPassword.value = generateStrongPassword();
    puJoinDate.value = new Date().toISOString().split('T')[0];
    addServiceRow(puServicesList, { name: 'Google Meu Negócio — Gestão Estratégica', status: 'ativo', description: '' });
    [
      { label: 'Total de Cliques', value: '0', delta: '' },
      { label: 'Visualizações no Google', value: '0', delta: '' },
      { label: 'Avaliações Respondidas', value: '0', delta: '' },
      { label: 'Rotas e Ligações', value: '0', delta: '' }
    ].forEach(m => addMetricRow(puMetricsList, m));
    userModal.style.display = 'flex';
    userModal.setAttribute('aria-hidden', 'false');
  };

  const closeUserModal = () => {
    userModal.style.display = 'none';
    userModal.setAttribute('aria-hidden', 'true');
  };

  const openCredsModal = (user) => {
    pcUserId.value = user.user_id;
    pcCompanyLabel.textContent = user.company_name || user.display_name || user.email;
    pcEmail.value = user.vault?.login_email || user.email || '';
    pcPassword.value = user.vault?.access_password || '';
    credsModal.style.display = 'flex';
    credsModal.setAttribute('aria-hidden', 'false');
  };

  const closeCredsModal = () => {
    credsModal.style.display = 'none';
    credsModal.setAttribute('aria-hidden', 'true');
  };

  const loadAndRenderUsers = async (preserveId = true) => {
    if (!selectorBar) return;
    selectorBar.innerHTML = `<span class="client-card-phone">Carregando clientes...</span>`;
    try {
      const users = await window.OrbeeSupabase.fetchPortalClientsWithVault();
      __portalUsersCache = users;

      if (totalBadge) {
        totalBadge.textContent = `${users.length} ${users.length === 1 ? 'Cliente' : 'Clientes'}`;
      }

      if (users.length === 0) {
        selectorBar.innerHTML = '';
        if (workspace) workspace.style.display = 'none';
        if (emptyState) emptyState.style.display = 'flex';
        selectedClientId = null;
        return;
      }

      if (emptyState) emptyState.style.display = 'none';
      if (!preserveId || !users.some(u => u.user_id === selectedClientId)) {
        selectedClientId = users[0].user_id;
      }

      renderSelectorBar();
      await populateWorkspace(getSelectedUser());
    } catch (err) {
      selectorBar.innerHTML = `<div class="client-empty-inline">Erro ao carregar clientes: ${portalEscape(err?.message || err)}</div>`;
    }
  };

  window.refreshPortalUsersList = () => loadAndRenderUsers(true);

  // Header & Workspace Actions
  if (btnNew) btnNew.addEventListener('click', openCreateModal);
  if (btnEmptyNew) btnEmptyNew.addEventListener('click', openCreateModal);
  if (userModalClose) userModalClose.addEventListener('click', closeUserModal);
  if (btnCancelUser) btnCancelUser.addEventListener('click', closeUserModal);
  if (btnAddService) btnAddService.addEventListener('click', () => addServiceRow(puServicesList));
  if (btnAddMetric) btnAddMetric.addEventListener('click', () => addMetricRow(puMetricsList));
  if (btnWsAddService) btnWsAddService.addEventListener('click', () => addServiceRow(wsServicesList));
  if (btnWsAddMetric) btnWsAddMetric.addEventListener('click', () => addMetricRow(wsMetricsList));
  if (credsClose) credsClose.addEventListener('click', closeCredsModal);
  if (btnCancelCreds) btnCancelCreds.addEventListener('click', closeCredsModal);

  if (btnWsTogglePwd) {
    btnWsTogglePwd.addEventListener('click', () => {
      const masked = wsPwdDisplay.getAttribute('data-masked') === 'true';
      wsPwdDisplay.textContent = masked ? wsPwdDisplay.getAttribute('data-pwd') : '••••••••••';
      wsPwdDisplay.setAttribute('data-masked', masked ? 'false' : 'true');
      btnWsTogglePwd.textContent = masked ? 'Ocultar' : 'Ver';
    });
  }

  const copyBtnFeedback = async (btn, text) => {
    try {
      await navigator.clipboard.writeText(text);
      const prev = btn.textContent;
      btn.textContent = '✓';
      setTimeout(() => { btn.textContent = prev; }, 1200);
    } catch (_) {}
  };

  if (btnWsCopyEmail) btnWsCopyEmail.addEventListener('click', () => copyBtnFeedback(btnWsCopyEmail, wsLoginEmail.textContent.trim()));
  if (btnWsCopyPwd) btnWsCopyPwd.addEventListener('click', () => copyBtnFeedback(btnWsCopyPwd, wsPwdDisplay.getAttribute('data-pwd') || ''));

  if (btnWsEditCreds) {
    btnWsEditCreds.addEventListener('click', () => {
      const user = getSelectedUser();
      if (user) openCredsModal(user);
    });
  }

  if (btnWsPreview) {
    btnWsPreview.addEventListener('click', async () => {
      const user = getSelectedUser();
      if (!user) return;
      __previewingClientProfile = user;
      window.__portalPreviewingClient = true;
      window.__portalCurrentRole = 'client';
      const banner = document.getElementById('impersonateBanner');
      const bannerName = document.getElementById('impersonateClientName');
      if (bannerName) bannerName.textContent = user.company_name || user.display_name || user.email;
      if (banner) banner.style.display = 'flex';
      setSidebarRoleMode('client', user.company_name || user.display_name, 'Pré-visualização');
      await renderClientPortal(user);
      if (window.showDashboardTab) window.showDashboardTab('client-home');
    });
  }

  if (btnWsViewLogs) {
    btnWsViewLogs.addEventListener('click', () => {
      const user = getSelectedUser();
      if (!user) return;
      if (window.showDashboardTab) window.showDashboardTab('portal-logs');
      if (window.refreshPortalLogs) window.refreshPortalLogs(user.user_id);
    });
  }

  if (btnWsDeleteClient) {
    btnWsDeleteClient.addEventListener('click', async () => {
      const user = getSelectedUser();
      if (!user) return;
      if (!confirm(`Tem certeza que deseja excluir o acesso e todos os relatórios PDF de "${user.company_name || user.email}"?`)) return;
      try {
        await window.OrbeeSupabase.deletePortalClient(user.user_id);
        selectedClientId = null;
        await loadAndRenderUsers(false);
      } catch (err) {
        alert('Erro ao excluir usuário: ' + (err?.message || err));
      }
    });
  }

  // Inline Save Client Portal Profile (KPIs, Services, Billing)
  if (wsEditorForm) {
    wsEditorForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = getSelectedUser();
      if (!user) return;

      const services = Array.from(wsServicesList.querySelectorAll('.portal-dyn-row')).map(r => ({
        name: r.querySelector('.srv-name').value.trim(),
        status: r.querySelector('.srv-status').value,
        description: r.querySelector('.srv-desc').value.trim()
      })).filter(s => s.name);

      const metrics = Array.from(wsMetricsList.querySelectorAll('.portal-dyn-row')).map(r => ({
        label: r.querySelector('.met-label').value.trim(),
        value: r.querySelector('.met-value').value.trim(),
        delta: r.querySelector('.met-delta').value.trim()
      })).filter(m => m.label);

      const updates = {
        display_name: wsCompanyInput.value.trim(),
        company_name: wsCompanyInput.value.trim(),
        contact: wsContactInput.value.trim(),
        status: wsStatusSelect.value,
        monthly_value: Number(wsMonthlyValueInput.value) || 0,
        payment_day: wsPaymentDayInput.value ? Number(wsPaymentDayInput.value) : null,
        next_payment_date: wsNextPaymentInput.value || null,
        join_date: wsJoinDateInput.value || null,
        payment_method: wsPaymentMethodSelect.value,
        payment_status: wsPaymentStatusSelect.value,
        services,
        metrics,
        notes: wsNotesInput.value.trim()
      };

      if (btnWsSaveProfile) { btnWsSaveProfile.disabled = true; btnWsSaveProfile.textContent = 'Salvando...'; }
      try {
        const updated = await window.OrbeeSupabase.updatePortalClientProfile(user.user_id, updates);
        Object.assign(user, updated);
        renderSelectorBar();
        if (wsCompanyName) wsCompanyName.textContent = user.company_name || user.display_name;
        if (wsAvatar) wsAvatar.textContent = (user.company_name || user.display_name || 'CL').slice(0, 2).toUpperCase();
        if (wsContactText) wsContactText.textContent = user.contact || 'Cliente Portal Orbee 360';
        const payClass = user.payment_status === 'em_dia' ? 'ok' : (user.payment_status === 'pendente' ? 'warn' : 'danger');
        const payLabel = user.payment_status === 'em_dia' ? 'Em dia' : (user.payment_status === 'pendente' ? 'Pendente' : 'Atrasado');
        if (wsPayBadge) { wsPayBadge.className = `portal-meta-pill ${payClass}`; wsPayBadge.textContent = payLabel; }
        setFeedback(wsSaveFeedback, '✓ Alterações salvas! Já visíveis no portal do cliente.');
      } catch (err) {
        setFeedback(wsSaveFeedback, 'Erro ao salvar: ' + (err?.message || err), true, false);
      } finally {
        if (btnWsSaveProfile) { btnWsSaveProfile.disabled = false; btnWsSaveProfile.textContent = 'Salvar Alterações no Portal'; }
      }
    });
  }

  // Inline Upload PDF Report
  if (wsReportUploadForm) {
    wsReportUploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = getSelectedUser();
      if (!user) return;
      const file = wsRepFile.files && wsRepFile.files[0];
      if (!file) {
        setFeedback(wsUploadFeedback, 'Selecione um arquivo PDF.', true, false);
        return;
      }

      if (btnWsUploadReport) { btnWsUploadReport.disabled = true; btnWsUploadReport.textContent = 'Enviando...'; }
      try {
        await window.OrbeeSupabase.uploadClientReport(user.user_id, file, {
          title: wsRepTitle.value.trim(),
          reference_month: wsRepMonth.value.trim(),
          summary: wsRepSummary.value.trim()
        });
        wsReportUploadForm.reset();
        setFeedback(wsUploadFeedback, '✓ PDF enviado e liberado para o cliente!');
        await loadWorkspaceReports(user.user_id);
      } catch (err) {
        setFeedback(wsUploadFeedback, 'Erro ao enviar PDF: ' + (err?.message || err), true, false);
      } finally {
        if (btnWsUploadReport) { btnWsUploadReport.disabled = false; btnWsUploadReport.textContent = 'Enviar PDF'; }
      }
    });
  }

  // Generate password / copy WhatsApp creds inside modal
  if (btnGenPwd) btnGenPwd.addEventListener('click', () => { pcPassword.value = generateStrongPassword(); });
  if (btnCopyCredsModal) {
    btnCopyCredsModal.addEventListener('click', async () => {
      const msg = `Acesso ao Portal Orbee 360\nLink: ${window.location.origin}/portal/\nLogin: ${pcEmail.value.trim()}\nSenha: ${pcPassword.value}`;
      try {
        await navigator.clipboard.writeText(msg);
        btnCopyCredsModal.textContent = 'Copiado!';
        setTimeout(() => { btnCopyCredsModal.textContent = 'Copiar para WhatsApp'; }, 1500);
      } catch (_) {}
    });
  }

  // Create New Client Modal Submit
  if (userForm) {
    userForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const services = Array.from(puServicesList.querySelectorAll('.portal-dyn-row')).map(r => ({
        name: r.querySelector('.srv-name').value.trim(),
        status: r.querySelector('.srv-status').value,
        description: r.querySelector('.srv-desc').value.trim()
      })).filter(s => s.name);
      const metrics = Array.from(puMetricsList.querySelectorAll('.portal-dyn-row')).map(r => ({
        label: r.querySelector('.met-label').value.trim(),
        value: r.querySelector('.met-value').value.trim(),
        delta: r.querySelector('.met-delta').value.trim()
      })).filter(m => m.label);

      const profileFields = {
        display_name: puCompany.value.trim(),
        company_name: puCompany.value.trim(),
        status: puStatus.value,
        contact: puContact.value.trim(),
        join_date: puJoinDate.value || null,
        monthly_value: Number(puMonthlyValue.value) || 0,
        payment_day: puPaymentDay.value ? Number(puPaymentDay.value) : null,
        next_payment_date: puNextPayment.value || null,
        payment_method: puPaymentMethod.value,
        payment_status: puPaymentStatus.value,
        services,
        metrics,
        notes: puNotes.value.trim(),
        email: puEmail.value.trim().toLowerCase(),
        password: puPassword.value
      };

      const saveBtn = document.getElementById('btnSavePortalUser');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Criando...'; }
      try {
        const res = await window.OrbeeSupabase.createPortalClient(profileFields);
        closeUserModal();
        if (res?.user_id) selectedClientId = res.user_id;
        await loadAndRenderUsers(true);
      } catch (err) {
        alert('Erro ao criar acesso: ' + (err?.message || err));
      } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Salvar Acesso'; }
      }
    });
  }

  // Update Credentials Modal Submit
  if (credsForm) {
    credsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const uid = pcUserId.value.trim();
      const email = pcEmail.value.trim().toLowerCase();
      const password = pcPassword.value;
      const saveBtn = document.getElementById('btnSaveCreds');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Atualizando...'; }

      try {
        await window.OrbeeSupabase.updatePortalClientCredentials(uid, email, password);
        closeCredsModal();
        await loadAndRenderUsers(true);
      } catch (err) {
        alert('Erro ao atualizar credenciais: ' + (err?.message || err));
      } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Atualizar Credenciais'; }
      }
    });
  }

  loadAndRenderUsers(false);
}

/* ---------- Master: Log de Atividades dos Clientes ---------- */
function initPortalLogsManager() {
  const feed = document.getElementById('portalLogsFeed');
  const emptyEl = document.getElementById('portalLogsEmpty');
  const clientFilter = document.getElementById('logsClientFilter');
  const typePills = document.getElementById('logsTypePills');
  const searchInput = document.getElementById('logsSearchInput');
  const btnRefresh = document.getElementById('btnRefreshPortalLogs');
  const btnClear = document.getElementById('btnClearPortalLogs');
  const statTotal = document.getElementById('logsStatTotal');
  const statToday = document.getElementById('logsStatToday');
  const statPdfs = document.getElementById('logsStatPdfs');
  const statClients = document.getElementById('logsStatClients');

  let allLogs = [];
  let selectedType = 'all';

  const eventLabels = {
    login: 'Login',
    logout: 'Saída',
    view_tab: 'Aba Visitada',
    download_pdf: 'Download PDF',
    view_pdf: 'Visualizou PDF',
    click_support: 'Suporte WhatsApp',
    click_element: 'Clique'
  };

  const spDateFormatter = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const spDayKeyFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  const formatRelativeTime = (iso) => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const diffSec = Math.max(0, Math.floor(diffMs / 1000));
    if (diffSec < 60) return 'agora';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `há ${diffMin} min`;
    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `há ${diffHrs} h`;
    const diffDays = Math.floor(diffHrs / 24);
    return `há ${diffDays} d`;
  };

  const syncClientOptions = (logs, preselectUserId = null) => {
    if (!clientFilter) return;
    const current = preselectUserId !== null ? preselectUserId : clientFilter.value;
    const map = new Map();
    if (Array.isArray(__portalUsersCache)) {
      __portalUsersCache.forEach(u => {
        map.set(u.user_id, u.company_name || u.display_name || u.email || 'Cliente');
      });
    }
    logs.forEach(l => {
      if (l.user_id && !map.has(l.user_id)) {
        map.set(l.user_id, l.company_name || 'Cliente');
      }
    });

    const options = [`<option value="all">Todos os Clientes</option>`];
    map.forEach((name, uid) => {
      options.push(`<option value="${portalEscape(uid)}">${portalEscape(name)}</option>`);
    });
    clientFilter.innerHTML = options.join('');
    clientFilter.value = (current && map.has(current)) ? current : 'all';
  };

  const renderStats = (logs) => {
    const todayKey = spDayKeyFormatter.format(new Date());
    let todayCount = 0;
    let pdfCount = 0;
    const clientsSet = new Set();

    logs.forEach(l => {
      if (l.created_at) {
        try {
          if (spDayKeyFormatter.format(new Date(l.created_at)) === todayKey) todayCount++;
        } catch (_) {}
      }
      if (l.event_type === 'download_pdf' || l.event_type === 'view_pdf') pdfCount++;
      if (l.user_id) clientsSet.add(l.user_id);
    });

    if (statTotal) statTotal.textContent = String(logs.length);
    if (statToday) statToday.textContent = String(todayCount);
    if (statPdfs) statPdfs.textContent = String(pdfCount);
    if (statClients) statClients.textContent = String(clientsSet.size);
  };

  const renderFilteredFeed = () => {
    if (!feed || !emptyEl) return;
    const selectedClient = clientFilter ? clientFilter.value : 'all';
    const term = (searchInput ? searchInput.value : '').trim().toLowerCase();

    const filtered = allLogs.filter(l => {
      if (selectedClient !== 'all' && l.user_id !== selectedClient) return false;
      if (selectedType !== 'all') {
        if (selectedType === 'pdf') {
          if (l.event_type !== 'download_pdf' && l.event_type !== 'view_pdf') return false;
        } else if (l.event_type !== selectedType) {
          return false;
        }
      }
      if (term) {
        const hay = `${l.company_name || ''} ${l.action_label || ''} ${l.section || ''} ${l.target_id || ''} ${JSON.stringify(l.metadata || {})}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      feed.innerHTML = '';
      emptyEl.style.display = 'flex';
      return;
    }

    emptyEl.style.display = 'none';
    feed.innerHTML = filtered.map(l => {
      const safeType = String(l.event_type || 'click_element').replace(/[^a-z0-9_-]/gi, '');
      const badgeLabel = eventLabels[l.event_type] || l.event_type || 'Evento';
      const meta = l.metadata || {};
      const metaParts = [];
      if (l.section) metaParts.push(`Área: ${l.section}`);
      if (meta.file_name) metaParts.push(`Arquivo: ${meta.file_name}`);
      if (meta.viewport) metaParts.push(`Tela: ${meta.viewport}${meta.is_mobile ? ' (Mobile)' : ''}`);
      const absTime = l.created_at ? spDateFormatter.format(new Date(l.created_at)) : '—';
      const relTime = l.created_at ? formatRelativeTime(l.created_at) : '';

      return `
        <article class="log-entry-row log-type-${portalEscape(safeType)}">
          <div class="log-entry-main">
            <div class="log-entry-badges">
              <span class="log-client-badge">${portalEscape(l.company_name || 'Cliente')}</span>
              <span class="log-event-badge">${portalEscape(badgeLabel)}</span>
            </div>
            <div class="log-action-text">${portalEscape(l.action_label)}</div>
            ${metaParts.length ? `<div class="log-entry-meta">${metaParts.map(p => `<span>${portalEscape(p)}</span>`).join('')}</div>` : ''}
          </div>
          <div class="log-entry-time">
            <span class="log-time-abs">${portalEscape(absTime)}</span>
            <span class="log-time-rel">${portalEscape(relTime)}</span>
          </div>
        </article>
      `;
    }).join('');
  };

  const loadLogs = async (preselectUserId = null) => {
    if (!feed || !window.OrbeeSupabase) return;
    feed.innerHTML = `<div class="client-empty-inline">Carregando log de atividades...</div>`;
    if (emptyEl) emptyEl.style.display = 'none';
    try {
      const logs = await window.OrbeeSupabase.fetchPortalActivityLogs({ limit: 400 });
      allLogs = Array.isArray(logs) ? logs : [];
      syncClientOptions(allLogs, preselectUserId);
      renderStats(allLogs);
      renderFilteredFeed();
    } catch (err) {
      feed.innerHTML = `<div class="client-empty-inline">Erro ao carregar logs: ${portalEscape(err?.message || err)}</div>`;
    }
  };

  window.refreshPortalLogs = (preselectUserId = null) => loadLogs(preselectUserId);

  if (clientFilter) clientFilter.addEventListener('change', renderFilteredFeed);
  if (searchInput) searchInput.addEventListener('input', renderFilteredFeed);

  if (typePills) {
    typePills.querySelectorAll('.logs-type-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        typePills.querySelectorAll('.logs-type-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        selectedType = pill.getAttribute('data-log-type') || 'all';
        renderFilteredFeed();
      });
    });
  }

  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => loadLogs());
  }

  if (btnClear) {
    btnClear.addEventListener('click', async () => {
      const uid = clientFilter ? clientFilter.value : 'all';
      const label = uid === 'all'
        ? 'TODOS os logs de atividade de todos os clientes'
        : `os logs de "${clientFilter.options[clientFilter.selectedIndex]?.text || 'cliente'}"`;
      if (!confirm(`Tem certeza que deseja limpar ${label}?`)) return;
      try {
        await window.OrbeeSupabase.clearPortalActivityLogs(uid);
        await loadLogs(uid);
      } catch (err) {
        alert('Erro ao limpar logs: ' + (err?.message || err));
      }
    });
  }
}

/* ==========================================================================
   LGPD Security Helpers: Clear Sensitive DOM & Inactivity Auto-Logout
   ========================================================================== */
function clearSensitivePortalDOM() {
  const clearIds = [
    'clientKpiGrid',
    'clientServicesGrid',
    'clientReportsGrid',
    'clientHomeReportsList',
    'clientHomeBillingSummary',
    'clientBillingGrid',
    'portalLogsFeed',
    'wsReportsList',
    'portalClientSelectorBar',
    'wsMetricsList',
    'wsServicesList'
  ];
  clearIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });

  const wsPwd = document.getElementById('wsPwdDisplay');
  if (wsPwd) {
    wsPwd.setAttribute('data-pwd', '');
    wsPwd.setAttribute('data-masked', 'true');
    wsPwd.textContent = '••••••••••';
  }
  const wsLogin = document.getElementById('wsLoginEmail');
  if (wsLogin) wsLogin.textContent = '—';

  const pcPwd = document.getElementById('pcPasswordInput');
  if (pcPwd) pcPwd.value = '';
  const pcEmail = document.getElementById('pcEmailInput');
  if (pcEmail) pcEmail.value = '';

  __portalUsersCache = [];
}

let __inactivityTimer = null;
let __inactivityBound = false;
function initInactivityGuard(onTimeout, timeoutMs = 30 * 60 * 1000) {
  if (__inactivityBound) return;
  __inactivityBound = true;

  let lastReset = 0;
  const resetTimer = () => {
    const now = Date.now();
    if (now - lastReset < 5000) return;
    lastReset = now;
    if (__inactivityTimer) clearTimeout(__inactivityTimer);
    if (!__portalProfile) return;
    __inactivityTimer = setTimeout(() => {
      if (__portalProfile && typeof onTimeout === 'function') {
        onTimeout();
      }
    }, timeoutMs);
  };

  ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, resetTimer, { passive: true });
  });

  resetTimer();
}

/* ==========================================================================
   Accessibility Visual Widget (High Contrast & Low Vision — Synced w/ Site)
   ========================================================================== */
function initPortalAccessibilityWidget() {
  const STORAGE_KEY = 'orbee360_a11y_prefs';
  const FONT_SCALES = [100, 115, 130, 145];
  const DEFAULT_PREFS = {
    contrast: 'default',
    fontScale: 100,
    spacing: 'default',
    highlightLinks: false,
    reduceMotion: false
  };

  const loadPrefs = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const p = JSON.parse(raw);
      return {
        contrast: ['default', 'high-dark', 'high-light'].includes(p.contrast) ? p.contrast : 'default',
        fontScale: FONT_SCALES.includes(Number(p.fontScale)) ? Number(p.fontScale) : 100,
        spacing: p.spacing === 'wide' ? 'wide' : 'default',
        highlightLinks: Boolean(p.highlightLinks),
        reduceMotion: Boolean(p.reduceMotion)
      };
    } catch (_) {
      return { ...DEFAULT_PREFS };
    }
  };

  const savePrefs = (p) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (_) {}
  };

  let prefs = loadPrefs();
  const applyAttrs = (p) => {
    const root = document.documentElement;
    if (p.contrast !== 'default') root.setAttribute('data-a11y-contrast', p.contrast);
    else root.removeAttribute('data-a11y-contrast');
    if (p.fontScale !== 100) root.setAttribute('data-a11y-font', String(p.fontScale));
    else root.removeAttribute('data-a11y-font');
    if (p.spacing === 'wide') root.setAttribute('data-a11y-spacing', 'wide');
    else root.removeAttribute('data-a11y-spacing');
    if (p.highlightLinks) root.setAttribute('data-a11y-links', 'highlight');
    else root.removeAttribute('data-a11y-links');
    if (p.reduceMotion) root.setAttribute('data-a11y-motion', 'reduce');
    else root.removeAttribute('data-a11y-motion');
  };

  applyAttrs(prefs);
  if (document.getElementById('orbeeA11yFab')) return;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.id = 'orbeeA11yFab';
  fab.className = 'a11y-fab';
  fab.setAttribute('data-track-manual', 'true');
  fab.setAttribute('aria-label', 'Acessibilidade e alto contraste');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'orbeeA11yPanel');
  fab.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M12 2a10 10 0 0 1 0 20V2z" fill="currentColor" stroke="none"></path>
    </svg>
  `;

  const panel = document.createElement('div');
  panel.id = 'orbeeA11yPanel';
  panel.className = 'a11y-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'orbeeA11yTitle');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="a11y-panel-head">
      <div>
        <h2 id="orbeeA11yTitle" class="a11y-panel-title">Acessibilidade Visual</h2>
        <p class="a11y-panel-sub">Ajuste contraste e leitura</p>
      </div>
      <button type="button" class="a11y-close" id="orbeeA11yClose" data-track-manual="true" aria-label="Fechar painel de acessibilidade">✕</button>
    </div>
    <button type="button" class="a11y-lowvision-btn" id="orbeeA11yLowVision" data-track-manual="true" aria-pressed="false">
      <span class="a11y-lv-label">
        <strong>Modo Baixa Visão</strong>
        <span>Alto contraste + texto 130% + leitura ampla</span>
      </span>
      <span class="a11y-lv-state" id="orbeeA11yLvState">Ativar</span>
    </button>
    <div class="a11y-group">
      <span class="a11y-group-label">Contraste</span>
      <div class="a11y-segmented" role="group" aria-label="Opções de contraste">
        <button type="button" class="a11y-seg-btn" data-track-manual="true" data-a11y-set-contrast="default" aria-pressed="true">Padrão</button>
        <button type="button" class="a11y-seg-btn" data-track-manual="true" data-a11y-set-contrast="high-dark" aria-pressed="false">Alto Escuro</button>
        <button type="button" class="a11y-seg-btn" data-track-manual="true" data-a11y-set-contrast="high-light" aria-pressed="false">Alto Claro</button>
      </div>
    </div>
    <div class="a11y-group">
      <span class="a11y-group-label">Tamanho do texto</span>
      <div class="a11y-font-row">
        <button type="button" class="a11y-step-btn" id="orbeeA11yFontDec" data-track-manual="true" aria-label="Diminuir tamanho do texto">A−</button>
        <span class="a11y-font-value" id="orbeeA11yFontVal" aria-live="polite">100%</span>
        <button type="button" class="a11y-step-btn" id="orbeeA11yFontInc" data-track-manual="true" aria-label="Aumentar tamanho do texto">A+</button>
      </div>
    </div>
    <div class="a11y-toggles">
      <button type="button" class="a11y-toggle-btn" id="orbeeA11ySpacing" data-track-manual="true" aria-pressed="false">
        <span>Espaçamento amplo de leitura</span><span class="a11y-pill">Off</span>
      </button>
      <button type="button" class="a11y-toggle-btn" id="orbeeA11yLinks" data-track-manual="true" aria-pressed="false">
        <span>Destacar links e botões</span><span class="a11y-pill">Off</span>
      </button>
      <button type="button" class="a11y-toggle-btn" id="orbeeA11yMotion" data-track-manual="true" aria-pressed="false">
        <span>Pausar animações</span><span class="a11y-pill">Off</span>
      </button>
    </div>
    <button type="button" class="a11y-reset-btn" id="orbeeA11yReset" data-track-manual="true">Restaurar padrão</button>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const closeBtn = panel.querySelector('#orbeeA11yClose');
  const lvBtn = panel.querySelector('#orbeeA11yLowVision');
  const lvState = panel.querySelector('#orbeeA11yLvState');
  const fontDec = panel.querySelector('#orbeeA11yFontDec');
  const fontInc = panel.querySelector('#orbeeA11yFontInc');
  const fontVal = panel.querySelector('#orbeeA11yFontVal');
  const spacingBtn = panel.querySelector('#orbeeA11ySpacing');
  const linksBtn = panel.querySelector('#orbeeA11yLinks');
  const motionBtn = panel.querySelector('#orbeeA11yMotion');
  const resetBtn = panel.querySelector('#orbeeA11yReset');

  const isLowVisionOn = () => prefs.contrast !== 'default' && prefs.fontScale >= 130 && prefs.spacing === 'wide' && prefs.highlightLinks && prefs.reduceMotion;
  const hasAnyActive = () => prefs.contrast !== 'default' || prefs.fontScale !== 100 || prefs.spacing === 'wide' || prefs.highlightLinks || prefs.reduceMotion;

  const syncUI = () => {
    fab.classList.toggle('has-active', hasAnyActive());
    const lv = isLowVisionOn();
    lvBtn.setAttribute('aria-pressed', String(lv));
    lvBtn.classList.toggle('is-active', lv);
    lvState.textContent = lv ? 'Ativo' : 'Ativar';
    panel.querySelectorAll('[data-a11y-set-contrast]').forEach(btn => {
      const active = btn.getAttribute('data-a11y-set-contrast') === prefs.contrast;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });
    fontVal.textContent = `${prefs.fontScale}%`;
    const idx = FONT_SCALES.indexOf(prefs.fontScale);
    fontDec.disabled = idx <= 0;
    fontInc.disabled = idx >= FONT_SCALES.length - 1;
    const setT = (btn, on) => {
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-active', on);
      const pill = btn.querySelector('.a11y-pill');
      if (pill) pill.textContent = on ? 'On' : 'Off';
    };
    setT(spacingBtn, prefs.spacing === 'wide');
    setT(linksBtn, prefs.highlightLinks);
    setT(motionBtn, prefs.reduceMotion);
  };

  const update = (patch) => { prefs = { ...prefs, ...patch }; applyAttrs(prefs); savePrefs(prefs); syncUI(); };
  const setOpen = (open) => { panel.hidden = !open; fab.setAttribute('aria-expanded', String(open)); if (open) lvBtn.focus(); };

  fab.addEventListener('click', (e) => { e.stopPropagation(); setOpen(panel.hidden); });
  closeBtn.addEventListener('click', () => { setOpen(false); fab.focus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); fab.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) setOpen(false); });
  lvBtn.addEventListener('click', () => update(isLowVisionOn() ? { ...DEFAULT_PREFS } : { contrast: prefs.contrast === 'high-light' ? 'high-light' : 'high-dark', fontScale: 130, spacing: 'wide', highlightLinks: true, reduceMotion: true }));
  panel.querySelectorAll('[data-a11y-set-contrast]').forEach(btn => btn.addEventListener('click', () => update({ contrast: btn.getAttribute('data-a11y-set-contrast') })));
  fontDec.addEventListener('click', () => { const i = FONT_SCALES.indexOf(prefs.fontScale); if (i > 0) update({ fontScale: FONT_SCALES[i - 1] }); });
  fontInc.addEventListener('click', () => { const i = FONT_SCALES.indexOf(prefs.fontScale); if (i < FONT_SCALES.length - 1) update({ fontScale: FONT_SCALES[i + 1] }); });
  spacingBtn.addEventListener('click', () => update({ spacing: prefs.spacing === 'wide' ? 'default' : 'wide' }));
  linksBtn.addEventListener('click', () => update({ highlightLinks: !prefs.highlightLinks }));
  motionBtn.addEventListener('click', () => update({ reduceMotion: !prefs.reduceMotion }));
  resetBtn.addEventListener('click', () => update({ ...DEFAULT_PREFS }));
  syncUI();
}

/* ==========================================================================
   Master CMS Blog (WordPress-style Editor + SEO & GEO Analyzer)
   ========================================================================== */
function initPortalBlogManager() {
  const listView = document.getElementById('blogAdminListView');
  const editorView = document.getElementById('blogAdminEditorView');
  const postsListEl = document.getElementById('blogAdminPostsList');
  const statusFilter = document.getElementById('blogAdminStatusFilter');
  const catFilter = document.getElementById('blogAdminCatFilter');
  const searchInput = document.getElementById('blogAdminSearch');
  const statTotal = document.getElementById('blogStatTotal');
  const statPublished = document.getElementById('blogStatPublished');
  const statDrafts = document.getElementById('blogStatDrafts');
  const statViews = document.getElementById('blogStatViews');
  const btnNew = document.getElementById('btnBlogNewPost');
  const btnBack = document.getElementById('btnBlogBackToList');
  const btnManageCats = document.getElementById('btnBlogManageCats');

  // Editor Elements
  const editorHeading = document.getElementById('blogEditorHeading');
  const editorForm = document.getElementById('blogEditorForm');
  const feedbackEl = document.getElementById('blogEditorFeedback');
  const postIdInput = document.getElementById('blogPostIdInput');
  const titleInput = document.getElementById('blogTitleInput');
  const titleCounter = document.getElementById('blogTitleCounter');
  const slugInput = document.getElementById('blogSlugInput');
  const tldrInput = document.getElementById('blogTldrInput');
  const takeawaysList = document.getElementById('blogTakeawaysList');
  const btnAddTakeaway = document.getElementById('btnBlogAddTakeaway');
  const btnToggleSource = document.getElementById('btnBlogToggleSource');
  const toolbar = document.getElementById('blogEditorToolbar');
  const inlineImgFile = document.getElementById('blogInlineImgFile');
  const visualEditor = document.getElementById('blogVisualEditor');
  const htmlEditor = document.getElementById('blogHtmlEditor');
  const excerptInput = document.getElementById('blogExcerptInput');
  const faqList = document.getElementById('blogFaqList');
  const btnAddFaq = document.getElementById('btnBlogAddFaq');
  const refsList = document.getElementById('blogRefsList');
  const btnAddRef = document.getElementById('btnBlogAddRef');

  // SEO & GEO Elements
  const focusKwInput = document.getElementById('blogFocusKwInput');
  const secondaryKwInput = document.getElementById('blogSecondaryKwInput');
  const metaTitleInput = document.getElementById('blogMetaTitleInput');
  const metaTitleCounter = document.getElementById('blogMetaTitleCounter');
  const metaDescInput = document.getElementById('blogMetaDescInput');
  const metaDescCounter = document.getElementById('blogMetaDescCounter');
  const serpUrl = document.getElementById('blogSerpUrl');
  const serpTitle = document.getElementById('blogSerpTitle');
  const serpDesc = document.getElementById('blogSerpDesc');
  const ogTitleInput = document.getElementById('blogOgTitleInput');
  const ogDescInput = document.getElementById('blogOgDescInput');
  const ogImageInput = document.getElementById('blogOgImageInput');
  const canonicalInput = document.getElementById('blogCanonicalInput');
  const robotsSelect = document.getElementById('blogRobotsSelect');
  const seoScorePill = document.getElementById('blogSeoScorePill');
  const seoChecklist = document.getElementById('blogSeoChecklist');
  const schemaTypeSelect = document.getElementById('blogSchemaTypeSelect');
  const geoRegionInput = document.getElementById('blogGeoRegionInput');
  const relatedServiceSelect = document.getElementById('blogRelatedServiceSelect');
  const geoScorePill = document.getElementById('blogGeoScorePill');
  const geoChecklist = document.getElementById('blogGeoChecklist');

  // Sidebar Elements
  const statusSelect = document.getElementById('blogStatusSelect');
  const publishedAtInput = document.getElementById('blogPublishedAtInput');
  const scheduleHint = document.getElementById('blogScheduleHint');
  const isFeaturedCheck = document.getElementById('blogIsFeaturedCheck');
  const liveMetrics = document.getElementById('blogLiveMetrics');
  const btnPublishSave = document.getElementById('btnBlogPublishSave');
  const btnSaveDraft = document.getElementById('btnBlogSaveDraft');
  const btnPreview = document.getElementById('btnBlogPreviewPost');
  const categorySelect = document.getElementById('blogCategorySelect');
  const tagsInput = document.getElementById('blogTagsInput');
  const featuredPreview = document.getElementById('blogFeaturedPreview');
  const featuredFile = document.getElementById('blogFeaturedFile');
  const featuredUrlInput = document.getElementById('blogFeaturedUrlInput');
  const featuredAltInput = document.getElementById('blogFeaturedAltInput');
  const featuredCaptionInput = document.getElementById('blogFeaturedCaptionInput');
  const authorNameInput = document.getElementById('blogAuthorNameInput');
  const authorRoleInput = document.getElementById('blogAuthorRoleInput');
  const authorBioInput = document.getElementById('blogAuthorBioInput');

  // Categories Modal
  const catsModal = document.getElementById('blogCategoriesModal');
  const catsClose = document.getElementById('blogCatsModalClose');
  const newCatForm = document.getElementById('blogNewCatForm');
  const newCatName = document.getElementById('blogNewCatName');
  const catsManageList = document.getElementById('blogCatsManageList');

  if (!postsListEl || !editorForm || !window.OrbeeSupabase) return;

  let categoriesCache = [];
  let postsCache = [];
  let slugEditedManually = false;
  let sourceMode = false;

  const setFb = (msg, isErr = false) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.toggle('is-error', isErr);
    if (msg && !isErr) setTimeout(() => { if (feedbackEl.textContent === msg) feedbackEl.textContent = ''; }, 4500);
  };

  const getEditorHtml = () => sourceMode ? htmlEditor.value : visualEditor.innerHTML;
  const setEditorHtml = (html) => {
    visualEditor.innerHTML = html || '';
    htmlEditor.value = html || '';
  };

  const addTakeawayRow = (val = '') => {
    const row = document.createElement('div');
    row.className = 'portal-dyn-row';
    row.innerHTML = `<input type="text" class="form-input blog-tk-input" placeholder="Ex: Mantenha fotos atualizadas toda semana." value="${portalEscape(val)}"><button type="button" class="btn-row-remove" title="Remover">×</button>`;
    row.querySelector('.btn-row-remove').addEventListener('click', () => { row.remove(); runAnalyzers(); });
    row.querySelector('input').addEventListener('input', runAnalyzers);
    takeawaysList.appendChild(row);
  };

  const addFaqRow = (item = { question: '', answer: '' }) => {
    const row = document.createElement('div');
    row.className = 'portal-dyn-row';
    row.style.flexDirection = 'column';
    row.innerHTML = `
      <div style="display:flex;gap:0.5rem;width:100%;">
        <input type="text" class="form-input blog-faq-q" placeholder="Pergunta frequente..." value="${portalEscape(item.question || '')}">
        <button type="button" class="btn-row-remove" title="Remover">×</button>
      </div>
      <textarea class="form-textarea blog-faq-a" rows="2" placeholder="Resposta objetiva e clara...">${portalEscape(item.answer || '')}</textarea>
    `;
    row.querySelector('.btn-row-remove').addEventListener('click', () => { row.remove(); runAnalyzers(); });
    row.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', runAnalyzers));
    faqList.appendChild(row);
  };

  const addRefRow = (item = { label: '', url: '' }) => {
    const row = document.createElement('div');
    row.className = 'portal-dyn-row';
    row.innerHTML = `
      <input type="text" class="form-input blog-ref-label" placeholder="Nome da fonte (Ex: Google Support)" value="${portalEscape(item.label || '')}">
      <input type="url" class="form-input blog-ref-url" placeholder="https://..." value="${portalEscape(item.url || '')}">
      <button type="button" class="btn-row-remove" title="Remover">×</button>
    `;
    row.querySelector('.btn-row-remove').addEventListener('click', () => { row.remove(); runAnalyzers(); });
    row.querySelectorAll('input').forEach(el => el.addEventListener('input', runAnalyzers));
    refsList.appendChild(row);
  };

  const syncFeaturedPreview = () => {
    const url = featuredUrlInput.value.trim();
    if (url) {
      featuredPreview.innerHTML = `<img src="${portalEscape(url)}" alt="Prévia da imagem destacada">`;
      featuredPreview.style.display = 'block';
    } else {
      featuredPreview.innerHTML = '';
      featuredPreview.style.display = 'none';
    }
  };

  const countWords = (html) => {
    const txt = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return txt ? txt.split(' ').length : 0;
  };

  const runAnalyzers = () => {
    const title = titleInput.value.trim();
    const slug = slugInput.value.trim();
    const kw = focusKwInput.value.trim().toLowerCase();
    const metaTitle = metaTitleInput.value.trim() || `${title || 'Título do artigo'} | Orbee360`;
    const metaDesc = metaDescInput.value.trim() || excerptInput.value.trim() || tldrInput.value.trim();
    const html = getEditorHtml();
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = countWords(html);
    const readMin = Math.max(1, Math.round(words / 200));

    if (liveMetrics) liveMetrics.textContent = `${words} palavras • ${readMin} min de leitura`;

    const setCounter = (el, len, minOk, maxOk) => {
      if (!el) return;
      el.textContent = `${len} / ${maxOk}`;
      el.classList.toggle('is-good', len >= minOk && len <= maxOk);
      el.classList.toggle('is-warn', len > 0 && len < minOk);
      el.classList.toggle('is-bad', len > maxOk);
    };
    setCounter(titleCounter, title.length, 40, 65);
    setCounter(metaTitleCounter, metaTitleInput.value.trim().length, 40, 60);
    setCounter(metaDescCounter, metaDescInput.value.trim().length, 120, 160);

    if (serpUrl) serpUrl.textContent = `orbee360.com.br › blog › ${slug || 'meu-artigo'}`;
    if (serpTitle) serpTitle.textContent = metaTitle;
    if (serpDesc) serpDesc.textContent = metaDesc || 'A meta description aparecerá aqui nos resultados de busca do Google.';

    // SEO Checklist (8 critérios)
    const firstParagraph = plain.slice(0, 320).toLowerCase();
    const hasH2 = /<h2[\s>]/i.test(html);
    const hasKwH2 = kw ? Array.from(html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)).some(m => m[1].toLowerCase().includes(kw)) : false;
    const hasInternalLink = /orbee360\.com\.br|google-meu-negocio\.html|sites-alta-conversao\.html|seo-local\.html|gestao-de-avaliacoes\.html|tour-virtual-360\.html/i.test(html) || Boolean(relatedServiceSelect.value);
    const imgsInHtml = Array.from(html.matchAll(/<img[^>]*>/gi)).map(m => m[0]);
    const allImgsHaveAlt = imgsInHtml.every(tag => /alt="[^"]+"/i.test(tag)) && (!featuredUrlInput.value.trim() || Boolean(featuredAltInput.value.trim()));

    const seoChecks = [
      { ok: Boolean(kw) && title.toLowerCase().includes(kw), label: 'Palavra-chave no título (H1)' },
      { ok: Boolean(kw) && slug.toLowerCase().includes(window.OrbeeSupabase.slugifyText(kw)), label: 'Palavra-chave na URL (slug)' },
      { ok: Boolean(kw) && firstParagraph.includes(kw), label: 'Palavra-chave no 1º parágrafo' },
      { ok: hasH2 && (!kw || hasKwH2), label: 'Subtítulos H2 (com palavra-chave)' },
      { ok: metaDescInput.value.trim().length >= 120 && metaDescInput.value.trim().length <= 165, label: 'Meta Description (120–165 chars)' },
      { ok: allImgsHaveAlt, label: 'Alt Text preenchido nas imagens' },
      { ok: words >= 300, label: 'Texto com pelo menos 300 palavras' },
      { ok: hasInternalLink, label: 'Link/serviço interno da Orbee360' }
    ];
    const seoScore = seoChecks.filter(c => c.ok).length;
    if (seoScorePill) {
      seoScorePill.textContent = `${seoScore}/8`;
      seoScorePill.className = `portal-meta-pill ${seoScore >= 6 ? 'ok' : (seoScore >= 4 ? 'warn' : 'danger')}`;
    }
    if (seoChecklist) {
      seoChecklist.innerHTML = seoChecks.map(c => `<li class="${c.ok ? 'ok' : ''}">${c.ok ? '✓' : '•'} ${portalEscape(c.label)}</li>`).join('');
    }

    // GEO Checklist (5 critérios)
    const tkCount = Array.from(takeawaysList.querySelectorAll('.blog-tk-input')).filter(i => i.value.trim()).length;
    const faqCount = Array.from(faqList.querySelectorAll('.blog-faq-q')).filter(i => i.value.trim()).length;
    const refCount = Array.from(refsList.querySelectorAll('.blog-ref-url')).filter(i => i.value.trim()).length;
    const geoChecks = [
      { ok: tldrInput.value.trim().length >= 80, label: 'Resposta Direta / TL;DR preenchida' },
      { ok: tkCount >= 3, label: 'Mín. 3 Key Takeaways (lista citável)' },
      { ok: faqCount >= 2, label: 'FAQ estruturado (2+ perguntas)' },
      { ok: refCount >= 1 || /<table[\s>]/i.test(html), label: 'Fontes/referências ou tabela de dados' },
      { ok: Boolean(authorNameInput.value.trim() && authorBioInput.value.trim()), label: 'Autoria E-E-A-T completa' }
    ];
    const geoScore = geoChecks.filter(c => c.ok).length;
    if (geoScorePill) {
      geoScorePill.textContent = `${geoScore}/5`;
      geoScorePill.className = `portal-meta-pill ${geoScore >= 4 ? 'ok' : (geoScore >= 2 ? 'warn' : 'danger')}`;
    }
    if (geoChecklist) {
      geoChecklist.innerHTML = geoChecks.map(c => `<li class="${c.ok ? 'ok' : ''}">${c.ok ? '✓' : '•'} ${portalEscape(c.label)}</li>`).join('');
    }
  };

  const buildPayloadFromForm = (overrideStatus = null) => {
    const html = getEditorHtml();
    const words = countWords(html);
    const catId = categorySelect.value || null;
    const catObj = categoriesCache.find(c => c.id === catId);
    const finalStatus = overrideStatus || statusSelect.value || 'draft';
    const rawPub = publishedAtInput.value;
    const pubIso = rawPub ? new Date(rawPub).toISOString() : (finalStatus === 'published' ? new Date().toISOString() : null);

    return {
      id: postIdInput.value || undefined,
      title: titleInput.value.trim(),
      slug: window.OrbeeSupabase.slugifyText(slugInput.value || titleInput.value),
      excerpt: excerptInput.value.trim(),
      tldr: tldrInput.value.trim(),
      key_takeaways: Array.from(takeawaysList.querySelectorAll('.blog-tk-input')).map(i => i.value.trim()).filter(Boolean),
      content_html: html,
      faq_items: Array.from(faqList.querySelectorAll('.portal-dyn-row')).map(r => ({
        question: r.querySelector('.blog-faq-q').value.trim(),
        answer: r.querySelector('.blog-faq-a').value.trim()
      })).filter(f => f.question && f.answer),
      references_list: Array.from(refsList.querySelectorAll('.portal-dyn-row')).map(r => ({
        label: r.querySelector('.blog-ref-label').value.trim(),
        url: r.querySelector('.blog-ref-url').value.trim()
      })).filter(r => r.label && r.url),
      category_id: catId,
      category_name: catObj ? catObj.name : 'Marketing Local',
      tags: tagsInput.value.split(',').map(t => t.trim()).filter(Boolean),
      featured_image_url: featuredUrlInput.value.trim(),
      featured_image_alt: featuredAltInput.value.trim(),
      featured_image_caption: featuredCaptionInput.value.trim(),
      status: finalStatus,
      is_featured: Boolean(isFeaturedCheck.checked),
      published_at: pubIso,
      author_name: authorNameInput.value.trim() || 'André Sugai',
      author_role: authorRoleInput.value.trim(),
      author_bio: authorBioInput.value.trim(),
      word_count: words,
      reading_time_min: Math.max(1, Math.round(words / 200)),
      focus_keyword: focusKwInput.value.trim(),
      secondary_keywords: secondaryKwInput.value.split(',').map(t => t.trim()).filter(Boolean),
      meta_title: metaTitleInput.value.trim(),
      meta_description: metaDescInput.value.trim(),
      og_title: ogTitleInput.value.trim(),
      og_description: ogDescInput.value.trim(),
      og_image_url: ogImageInput.value.trim(),
      canonical_url: canonicalInput.value.trim(),
      robots_directive: robotsSelect.value || 'index, follow',
      schema_type: schemaTypeSelect.value || 'BlogPosting',
      geo_region: geoRegionInput.value.trim(),
      related_service_slug: relatedServiceSelect.value || ''
    };
  };

  const formatScheduledPt = (iso, short = false) => {
    if (!iso) return '';
    try {
      const opts = short
        ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }
        : { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' };
      return new Intl.DateTimeFormat('pt-BR', opts).format(new Date(iso)).replace(', ', ' às ');
    } catch (_) {
      return '';
    }
  };

  const getLocalNowInputMin = () => {
    const d = new Date(Date.now() + 60000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };

  const syncScheduleControls = () => {
    const isScheduled = statusSelect.value === 'scheduled';
    if (publishedAtInput) {
      publishedAtInput.required = isScheduled;
      if (isScheduled) {
        publishedAtInput.min = getLocalNowInputMin();
      } else {
        publishedAtInput.removeAttribute('min');
      }
    }
    if (scheduleHint) {
      scheduleHint.style.display = isScheduled ? 'block' : 'none';
    }
    if (btnPublishSave) {
      btnPublishSave.textContent = isScheduled ? 'Agendar Publicação' : 'Salvar Publicação';
    }
  };

  const openEditor = (post = null) => {
    listView.style.display = 'none';
    editorView.style.display = 'block';
    setFb('');
    sourceMode = false;
    visualEditor.style.display = 'block';
    htmlEditor.style.display = 'none';
    btnToggleSource.textContent = 'Ver HTML';
    slugEditedManually = Boolean(post && post.slug);

    editorHeading.textContent = post ? `Editando: ${post.title}` : 'Nova Publicação';
    postIdInput.value = post?.id || '';
    titleInput.value = post?.title || '';
    slugInput.value = post?.slug || '';
    tldrInput.value = post?.tldr || '';
    excerptInput.value = post?.excerpt || '';
    setEditorHtml(post?.content_html || '<p>Comece a escrever seu artigo aqui...</p>');

    takeawaysList.innerHTML = '';
    (Array.isArray(post?.key_takeaways) && post.key_takeaways.length ? post.key_takeaways : ['']).forEach(addTakeawayRow);

    faqList.innerHTML = '';
    (Array.isArray(post?.faq_items) && post.faq_items.length ? post.faq_items : [{ question: '', answer: '' }]).forEach(addFaqRow);

    refsList.innerHTML = '';
    (Array.isArray(post?.references_list) && post.references_list.length ? post.references_list : [{ label: '', url: '' }]).forEach(addRefRow);

    focusKwInput.value = post?.focus_keyword || '';
    secondaryKwInput.value = Array.isArray(post?.secondary_keywords) ? post.secondary_keywords.join(', ') : '';
    metaTitleInput.value = post?.meta_title || '';
    metaDescInput.value = post?.meta_description || '';
    ogTitleInput.value = post?.og_title || '';
    ogDescInput.value = post?.og_description || '';
    ogImageInput.value = post?.og_image_url || '';
    canonicalInput.value = post?.canonical_url || '';
    robotsSelect.value = post?.robots_directive || 'index, follow';
    schemaTypeSelect.value = post?.schema_type || 'BlogPosting';
    geoRegionInput.value = post?.geo_region || 'São Paulo, SP — Brasil';
    relatedServiceSelect.value = post?.related_service_slug || '';

    statusSelect.value = post?.status || 'draft';
    if (post?.published_at) {
      const d = new Date(post.published_at);
      publishedAtInput.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    } else {
      publishedAtInput.value = '';
    }
    syncScheduleControls();
    isFeaturedCheck.checked = Boolean(post?.is_featured);
    categorySelect.value = post?.category_id || (categoriesCache[0]?.id || '');
    tagsInput.value = Array.isArray(post?.tags) ? post.tags.join(', ') : '';
    featuredUrlInput.value = post?.featured_image_url || '';
    featuredAltInput.value = post?.featured_image_alt || '';
    featuredCaptionInput.value = post?.featured_image_caption || '';
    authorNameInput.value = post?.author_name || 'André Sugai';
    authorRoleInput.value = post?.author_role || 'Especialista em Presença Digital Local • Orbee360';
    authorBioInput.value = post?.author_bio || 'Especialista em posicionamento no Google, Google Meu Negócio, SEO Local e sites de alta conversão para negócios locais.';

    syncFeaturedPreview();
    runAnalyzers();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCategoriesUI = () => {
    const opts = categoriesCache.map(c => `<option value="${portalEscape(c.id)}">${portalEscape(c.name)}</option>`).join('');
    categorySelect.innerHTML = opts || `<option value="">Sem categoria</option>`;
    catFilter.innerHTML = `<option value="all">Todas as Categorias</option>${opts}`;

    if (catsManageList) {
      catsManageList.innerHTML = categoriesCache.map(c => `
        <div class="portal-report-row">
          <div class="portal-report-row-info">
            <strong>${portalEscape(c.name)}</strong>
            <span>/blog/?cat=${portalEscape(c.slug)}</span>
          </div>
          <button type="button" class="btn-portal-action danger" data-del-cat="${portalEscape(c.id)}">Excluir</button>
        </div>
      `).join('') || `<div class="client-empty-inline">Nenhuma categoria cadastrada.</div>`;

      catsManageList.querySelectorAll('[data-del-cat]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('Excluir esta categoria?')) return;
          try {
            await window.OrbeeSupabase.deleteBlogCategory(btn.getAttribute('data-del-cat'));
            await loadBlogData();
          } catch (err) {
            alert('Erro ao excluir categoria: ' + (err?.message || err));
          }
        });
      });
    }
  };

  const renderPostsList = () => {
    const st = statusFilter.value || 'all';
    const cat = catFilter.value || 'all';
    const term = (searchInput.value || '').trim().toLowerCase();

    const filtered = postsCache.filter(p => {
      if (st !== 'all' && p.status !== st) return false;
      if (cat !== 'all' && p.category_id !== cat) return false;
      if (term) {
        const hay = `${p.title || ''} ${p.slug || ''} ${p.focus_keyword || ''} ${p.category_name || ''}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    const nowMs = Date.now();
    const isLivePost = (p) => p.status === 'published' || (p.status === 'scheduled' && p.published_at && new Date(p.published_at).getTime() <= nowMs);
    const isPendingPost = (p) => p.status === 'draft' || (p.status === 'scheduled' && (!p.published_at || new Date(p.published_at).getTime() > nowMs));

    if (statTotal) statTotal.textContent = String(postsCache.length);
    if (statPublished) statPublished.textContent = String(postsCache.filter(isLivePost).length);
    if (statDrafts) statDrafts.textContent = String(postsCache.filter(isPendingPost).length);
    if (statViews) statViews.textContent = String(postsCache.reduce((s, p) => s + (Number(p.views_count) || 0), 0));

    if (filtered.length === 0) {
      postsListEl.innerHTML = `<div class="client-empty-inline">Nenhuma publicação encontrada. Clique em <strong>+ Nova Publicação</strong> para criar seu primeiro artigo.</div>`;
      return;
    }

    const stMap = {
      published: { label: 'Publicado', cls: 'ok' },
      draft: { label: 'Rascunho', cls: 'warn' },
      scheduled: { label: 'Agendado', cls: 'warn' },
      archived: { label: 'Arquivado', cls: 'danger' }
    };

    postsListEl.innerHTML = filtered.map(p => {
      let s = stMap[p.status] || stMap.draft;
      let scheduleExtra = '';
      if (p.status === 'scheduled') {
        if (p.published_at) {
          const ts = new Date(p.published_at).getTime();
          if (ts <= nowMs) {
            s = { label: 'No ar (agendado)', cls: 'ok' };
            scheduleExtra = `<span>• Entrou em ${portalEscape(formatScheduledPt(p.published_at, true))}</span>`;
          } else {
            s = { label: `Agendado • ${formatScheduledPt(p.published_at, true)}`, cls: 'warn' };
          }
        } else {
          s = { label: 'Agendado (sem data)', cls: 'warn' };
        }
      }
      const viewUrl = (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
        ? `../blog/post.html?slug=${encodeURIComponent(p.slug)}`
        : `/blog/${encodeURIComponent(p.slug)}`;
      return `
        <div class="blog-admin-row">
          <div class="blog-admin-row-info">
            <div class="blog-admin-row-title">${p.is_featured ? '★ ' : ''}${portalEscape(p.title)}</div>
            <div class="blog-admin-row-meta">
              <span class="portal-meta-pill ${s.cls}">${portalEscape(s.label)}</span>
              ${scheduleExtra}
              <span>${portalEscape(p.category_name || 'Marketing Local')}</span>
              <span>• /blog/${portalEscape(p.slug)}</span>
              <span>• ${Number(p.views_count) || 0} views</span>
              <span>• ${Number(p.word_count) || 0} palavras</span>
            </div>
          </div>
          <div class="blog-admin-row-actions">
            <button type="button" class="btn-primary-action btn-sm" data-blog-edit="${portalEscape(p.id)}">Editar</button>
            <button type="button" class="btn-portal-action" data-blog-dup="${portalEscape(p.id)}">Duplicar</button>
            <a class="btn-portal-action" href="${portalEscape(viewUrl)}" target="_blank" rel="noopener noreferrer">Ver no Site</a>
            <button type="button" class="btn-portal-action danger" data-blog-del="${portalEscape(p.id)}">Excluir</button>
          </div>
        </div>
      `;
    }).join('');

    postsListEl.querySelectorAll('[data-blog-edit]').forEach(b => b.addEventListener('click', () => {
      const found = postsCache.find(x => x.id === b.getAttribute('data-blog-edit'));
      if (found) openEditor(found);
    }));

    postsListEl.querySelectorAll('[data-blog-dup]').forEach(b => b.addEventListener('click', async () => {
      const found = postsCache.find(x => x.id === b.getAttribute('data-blog-dup'));
      if (!found) return;
      const copy = { ...found };
      delete copy.id;
      delete copy.created_at;
      delete copy.updated_at;
      copy.title = `${found.title} (Cópia)`;
      copy.slug = `${found.slug}-copia-${Date.now().toString(36).slice(-3)}`;
      copy.status = 'draft';
      copy.views_count = 0;
      try {
        await window.OrbeeSupabase.saveBlogPost(copy);
        await loadBlogData();
      } catch (err) {
        alert('Erro ao duplicar: ' + (err?.message || err));
      }
    }));

    postsListEl.querySelectorAll('[data-blog-del]').forEach(b => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-blog-del');
      const found = postsCache.find(x => x.id === id);
      if (!confirm(`Excluir permanentemente "${found?.title || 'este post'}"?`)) return;
      try {
        await window.OrbeeSupabase.deleteBlogPost(id);
        await loadBlogData();
      } catch (err) {
        alert('Erro ao excluir: ' + (err?.message || err));
      }
    }));
  };

  const loadBlogData = async () => {
    postsListEl.innerHTML = `<div class="client-empty-inline">Carregando publicações...</div>`;
    try {
      const [cats, posts] = await Promise.all([
        window.OrbeeSupabase.fetchBlogCategories(),
        window.OrbeeSupabase.fetchBlogPosts({ includeAll: true, limit: 200 })
      ]);
      categoriesCache = cats || [];
      postsCache = posts || [];
      renderCategoriesUI();
      renderPostsList();
    } catch (err) {
      postsListEl.innerHTML = `<div class="client-empty-inline">Erro ao carregar Blog: ${portalEscape(err?.message || err)}</div>`;
    }
  };

  window.refreshPortalBlog = () => loadBlogData();

  const handleSave = async (overrideStatus = null) => {
    const payload = buildPayloadFromForm(overrideStatus);
    if (!payload.title || !payload.slug) {
      setFb('Preencha o título e o slug do artigo.', true);
      return;
    }
    if (payload.status === 'scheduled') {
      const rawDate = (publishedAtInput.value || '').trim();
      if (!rawDate) {
        setFb('Para agendar, informe a data e hora de publicação.', true);
        publishedAtInput.focus();
        return;
      }
      const scheduledTs = new Date(rawDate).getTime();
      if (!Number.isFinite(scheduledTs) || scheduledTs <= Date.now()) {
        setFb('Para agendar, escolha uma data e hora no futuro.', true);
        publishedAtInput.focus();
        return;
      }
      payload.published_at = new Date(scheduledTs).toISOString();
    }
    btnPublishSave.disabled = true;
    btnSaveDraft.disabled = true;
    try {
      const saved = await window.OrbeeSupabase.saveBlogPost(payload);
      postIdInput.value = saved.id;
      statusSelect.value = saved.status;
      syncScheduleControls();
      if (saved.status === 'published') {
        setFb('✓ Artigo publicado e disponível no blog!');
      } else if (saved.status === 'scheduled') {
        setFb(`✓ Artigo agendado para ${formatScheduledPt(saved.published_at)}!`);
      } else {
        setFb('✓ Rascunho salvo com sucesso!');
      }
      await loadBlogData();
    } catch (err) {
      setFb('Erro ao salvar: ' + (err?.message || err), true);
    } finally {
      btnPublishSave.disabled = false;
      btnSaveDraft.disabled = false;
    }
  };

  // Toolbar Actions
  const insertHtmlAtCursor = (snippet) => {
    if (sourceMode) {
      htmlEditor.value += `\n${snippet}\n`;
    } else {
      visualEditor.focus();
      document.execCommand('insertHTML', false, snippet);
    }
    runAnalyzers();
  };

  if (toolbar) {
    toolbar.querySelectorAll('[data-bcmd]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-bcmd');
        const val = btn.getAttribute('data-bval');
        if (cmd === 'exec') {
          visualEditor.focus();
          document.execCommand(val, false, null);
        } else if (cmd === 'block') {
          visualEditor.focus();
          document.execCommand('formatBlock', false, val);
        } else if (cmd === 'link') {
          const url = prompt('Digite a URL do link (https://...):');
          if (url) {
            const label = window.getSelection().toString() || url;
            insertHtmlAtCursor(`<a href="${portalEscape(url)}" target="_blank" rel="noopener noreferrer">${portalEscape(label)}</a>`);
          }
        } else if (cmd === 'image') {
          inlineImgFile.click();
        } else if (cmd === 'table') {
          insertHtmlAtCursor(`<table><thead><tr><th>Critério</th><th>Antes</th><th>Depois</th></tr></thead><tbody><tr><td>Exemplo</td><td>Valor A</td><td>Valor B</td></tr></tbody></table>`);
        } else if (cmd === 'tip') {
          insertHtmlAtCursor(`<div class="blog-tip-box"><strong>Dica Orbee360:</strong> Escreva aqui uma dica prática para o leitor.</div>`);
        } else if (cmd === 'cta') {
          insertHtmlAtCursor(`<div class="blog-cta-box"><h3>Quer aplicar isso na sua empresa?</h3><p>Solicite uma análise gratuita da nossa equipe.</p><a class="btn btn-flip" href="https://wa.me/5511995313856" target="_blank" rel="noopener noreferrer">Falar no WhatsApp ➔</a></div>`);
        }
        runAnalyzers();
      });
    });
  }

  if (inlineImgFile) {
    inlineImgFile.addEventListener('change', async () => {
      const f = inlineImgFile.files && inlineImgFile.files[0];
      if (!f) return;
      const alt = prompt('Texto alternativo (Alt Text) da imagem para SEO:') || f.name.replace(/\.[^.]+$/, '');
      setFb('Convertendo e enviando imagem WebP...');
      try {
        const res = await window.OrbeeSupabase.uploadBlogImage(f, slugInput.value || 'artigo');
        insertHtmlAtCursor(`<img src="${portalEscape(res.publicUrl)}" alt="${portalEscape(alt)}" loading="lazy">`);
        setFb('✓ Imagem WebP inserida no artigo!');
      } catch (err) {
        setFb('Erro ao enviar imagem: ' + (err?.message || err), true);
      } finally {
        inlineImgFile.value = '';
      }
    });
  }

  if (featuredFile) {
    featuredFile.addEventListener('change', async () => {
      const f = featuredFile.files && featuredFile.files[0];
      if (!f) return;
      setFb('Convertendo capa para WebP e enviando...');
      try {
        const res = await window.OrbeeSupabase.uploadBlogImage(f, `capa-${slugInput.value || 'post'}`);
        featuredUrlInput.value = res.publicUrl;
        syncFeaturedPreview();
        runAnalyzers();
        setFb('✓ Imagem destacada enviada em WebP!');
      } catch (err) {
        setFb('Erro ao enviar capa: ' + (err?.message || err), true);
      }
    });
  }

  if (btnToggleSource) {
    btnToggleSource.addEventListener('click', () => {
      if (!sourceMode) {
        htmlEditor.value = visualEditor.innerHTML;
        visualEditor.style.display = 'none';
        htmlEditor.style.display = 'block';
        btnToggleSource.textContent = 'Ver Visual';
        sourceMode = true;
      } else {
        visualEditor.innerHTML = htmlEditor.value;
        htmlEditor.style.display = 'none';
        visualEditor.style.display = 'block';
        btnToggleSource.textContent = 'Ver HTML';
        sourceMode = false;
      }
    });
  }

  // Bindings
  btnNew.addEventListener('click', () => openEditor(null));
  btnBack.addEventListener('click', () => { editorView.style.display = 'none'; listView.style.display = 'block'; });
  btnAddTakeaway.addEventListener('click', () => addTakeawayRow(''));
  btnAddFaq.addEventListener('click', () => addFaqRow());
  btnAddRef.addEventListener('click', () => addRefRow());
  statusFilter.addEventListener('change', renderPostsList);
  catFilter.addEventListener('change', renderPostsList);
  searchInput.addEventListener('input', renderPostsList);
  statusSelect.addEventListener('change', syncScheduleControls);
  featuredUrlInput.addEventListener('input', () => { syncFeaturedPreview(); runAnalyzers(); });

  slugInput.addEventListener('input', () => { slugEditedManually = true; runAnalyzers(); });
  titleInput.addEventListener('input', () => {
    if (!slugEditedManually) slugInput.value = window.OrbeeSupabase.slugifyText(titleInput.value);
    runAnalyzers();
  });

  [visualEditor, htmlEditor, tldrInput, excerptInput, focusKwInput, metaTitleInput, metaDescInput, featuredAltInput, relatedServiceSelect, authorNameInput, authorBioInput].forEach(el => {
    if (el) el.addEventListener('input', runAnalyzers);
  });

  editorForm.addEventListener('submit', (e) => { e.preventDefault(); handleSave(); });
  btnSaveDraft.addEventListener('click', () => handleSave('draft'));
  btnPreview.addEventListener('click', () => {
    const draft = buildPayloadFromForm();
    try {
      sessionStorage.setItem('orbee_blog_preview', JSON.stringify(draft));
      window.open('../blog/post.html?preview=1', '_blank', 'noopener');
    } catch (_) {
      alert('Não foi possível abrir a pré-visualização.');
    }
  });

  // Categories Modal
  if (btnManageCats) btnManageCats.addEventListener('click', () => { catsModal.style.display = 'flex'; catsModal.setAttribute('aria-hidden', 'false'); });
  if (catsClose) catsClose.addEventListener('click', () => { catsModal.style.display = 'none'; catsModal.setAttribute('aria-hidden', 'true'); });
  if (newCatForm) {
    newCatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await window.OrbeeSupabase.createBlogCategory(newCatName.value.trim());
        newCatName.value = '';
        await loadBlogData();
      } catch (err) {
        alert('Erro ao criar categoria: ' + (err?.message || err));
      }
    });
  }
}

/* ==========================================================================
   MASTER MODULE: Leads das Ferramentas Gratuitas (SEO & Perfil no Google)
   ========================================================================== */
function initPortalToolLeadsManager() {
  const listEl = document.getElementById('portalToolLeadsList');
  const emptyEl = document.getElementById('portalToolLeadsEmpty');
  const typeFilter = document.getElementById('toolLeadsTypeFilter');
  const statusFilter = document.getElementById('toolLeadsStatusFilter');
  const searchInput = document.getElementById('toolLeadsSearchInput');
  const btnRefresh = document.getElementById('btnRefreshToolLeads');
  const btnExport = document.getElementById('btnExportToolLeadsCsv');
  const statTotal = document.getElementById('toolLeadsStatTotal');
  const statSeo = document.getElementById('toolLeadsStatSeo');
  const statGmn = document.getElementById('toolLeadsStatGmn');
  const statAvg = document.getElementById('toolLeadsStatAvg');
  if (!listEl || !window.OrbeeSupabase) return;

  let leadsCache = [];

  const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatDt = (iso) => {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(iso));
    } catch (_) {
      return '';
    }
  };

  function renderLeads() {
    const t = typeFilter ? typeFilter.value : 'all';
    const st = statusFilter ? statusFilter.value : 'all';
    const term = (searchInput ? searchInput.value : '').trim().toLowerCase();

    const filtered = leadsCache.filter((item) => {
      if (t !== 'all' && item.tool_type !== t) return false;
      if (st !== 'all' && item.status !== st) return false;
      if (term) {
        const hay = `${item.email || ''} ${item.business_name || ''} ${item.target_url || ''} ${item.summary || ''} ${item.whatsapp || ''}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (statTotal) statTotal.textContent = String(leadsCache.length);
    if (statSeo) statSeo.textContent = String(leadsCache.filter(x => x.tool_type === 'seo_audit').length);
    if (statGmn) statGmn.textContent = String(leadsCache.filter(x => x.tool_type === 'gmn_score').length);
    if (statAvg) {
      if (leadsCache.length === 0) statAvg.textContent = '—';
      else {
        const avg = Math.round(leadsCache.reduce((s, x) => s + (Number(x.score) || 0), 0) / leadsCache.length);
        statAvg.textContent = `${avg}/100`;
      }
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';

    listEl.innerHTML = filtered.map((lead) => {
      const score = Number(lead.score) || 0;
      const scoreCls = score >= 75 ? 'good' : score >= 50 ? 'warn' : 'bad';
      const toolLabel = lead.tool_type === 'seo_audit' ? 'Análise de SEO' : 'Perfil no Google';
      const digits = String(lead.whatsapp || '').replace(/\D/g, '');
      const waHref = digits.length >= 10
        ? `https://wa.me/55${digits.startsWith('55') ? digits.slice(2) : digits}?text=${encodeURIComponent(`Olá! Vi que você realizou a ${toolLabel} gratuita no site da Orbee360 (nota ${score}/100). Posso te ajudar com os próximos passos?`)}`
        : '';

      const detailItems = lead.tool_type === 'seo_audit'
        ? (Array.isArray(lead.details?.checks) ? lead.details.checks : [])
        : (Array.isArray(lead.details?.items) ? lead.details.items : []);

      return `
        <div class="tool-lead-card" data-lead-id="${esc(lead.id)}">
          <div class="tool-lead-top">
            <div class="tool-lead-main">
              <div class="tool-lead-title">
                <span>${esc(lead.business_name || lead.target_url || lead.email)}</span>
                <span class="portal-meta-pill">${esc(toolLabel)}</span>
                <span class="tool-lead-score ${scoreCls}">${score}/100</span>
              </div>
              <div class="tool-lead-meta">
                <span>E-mail: <a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a></span>
                ${waHref ? `<span>WhatsApp: <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">${esc(lead.whatsapp)}</a></span>` : ''}
                ${lead.target_url ? `<span>URL: <a href="${esc(lead.target_url)}" target="_blank" rel="noopener noreferrer">${esc(lead.target_url)}</a></span>` : ''}
                <span>${esc(formatDt(lead.created_at))}</span>
              </div>
              ${lead.summary ? `<p class="tool-lead-summary">${esc(lead.summary)}</p>` : ''}
            </div>
            <div class="tool-lead-actions">
              <select class="form-select" style="width: auto; min-width: 130px;" data-lead-status="${esc(lead.id)}" aria-label="Status do lead">
                <option value="novo" ${lead.status === 'novo' ? 'selected' : ''}>Novo</option>
                <option value="contatado" ${lead.status === 'contatado' ? 'selected' : ''}>Contatado</option>
                <option value="convertido" ${lead.status === 'convertido' ? 'selected' : ''}>Convertido</option>
                <option value="descartado" ${lead.status === 'descartado' ? 'selected' : ''}>Descartado</option>
              </select>
              <button type="button" class="btn-portal-action" data-lead-toggle="${esc(lead.id)}">Detalhes</button>
              <button type="button" class="btn-portal-action danger" data-lead-del="${esc(lead.id)}">Excluir</button>
            </div>
          </div>
          <div class="tool-lead-details" id="leadDetails-${esc(lead.id)}">
            ${detailItems.length > 0
              ? detailItems.map(d => `<div class="tool-lead-detail-row"><span><strong>${esc(d.label)}</strong> (${esc(d.answer || d.value || '')})</span><span>${esc(d.points)}/${esc(d.maxPoints)} pts</span></div>`).join('')
              : '<div>Sem detalhes adicionais registrados.</div>'}
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-lead-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const id = sel.getAttribute('data-lead-status');
        try {
          await window.OrbeeSupabase.updateToolLeadStatus(id, sel.value);
          const found = leadsCache.find(x => x.id === id);
          if (found) found.status = sel.value;
        } catch (err) {
          alert('Erro ao atualizar status: ' + (err?.message || err));
        }
      });
    });

    listEl.querySelectorAll('[data-lead-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-lead-toggle');
        const box = document.getElementById(`leadDetails-${id}`);
        if (box) box.classList.toggle('is-open');
      });
    });

    listEl.querySelectorAll('[data-lead-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-lead-del');
        if (!confirm('Deseja excluir este lead permanentemente?')) return;
        try {
          await window.OrbeeSupabase.deleteToolLead(id);
          leadsCache = leadsCache.filter(x => x.id !== id);
          renderLeads();
        } catch (err) {
          alert('Erro ao excluir lead: ' + (err?.message || err));
        }
      });
    });
  }

  async function loadToolLeads() {
    listEl.innerHTML = `<div class="client-empty-inline">Carregando leads...</div>`;
    try {
      leadsCache = await window.OrbeeSupabase.fetchToolLeads({ limit: 500 });
      renderLeads();
    } catch (err) {
      listEl.innerHTML = `<div class="client-empty-inline">Erro ao carregar leads: ${esc(err?.message || err)}</div>`;
    }
  }

  if (typeFilter) typeFilter.addEventListener('change', renderLeads);
  if (statusFilter) statusFilter.addEventListener('change', renderLeads);
  if (searchInput) searchInput.addEventListener('input', renderLeads);
  if (btnRefresh) btnRefresh.addEventListener('click', loadToolLeads);
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      if (!leadsCache.length) return alert('Nenhum lead para exportar.');
      const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['Data', 'Ferramenta', 'E-mail', 'WhatsApp', 'Empresa', 'URL', 'Nota', 'Status', 'Resumo'].join(';');
      const rows = leadsCache.map(l => [
        formatDt(l.created_at),
        l.tool_type === 'seo_audit' ? 'Análise de SEO' : 'Perfil no Google',
        l.email,
        l.whatsapp || '',
        l.business_name || '',
        l.target_url || '',
        l.score,
        l.status,
        l.summary || ''
      ].map(csvEsc).join(';'));
      const blob = new Blob([`\uFEFF${header}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orbee360-leads-ferramentas-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  window.refreshPortalToolLeads = loadToolLeads;
  loadToolLeads();
}


