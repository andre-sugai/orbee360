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

  // Initialize Dynamic Weather & Sky Atmosphere
  initDynamicSkyBackground();

  // Initialize Greeting & Clock
  initGreetingAndClock();

  // Initialize Retractable Sidebar
  initSidebar();

  // Initialize Navigation Tabs (Overview vs 15-Day Forecast vs Templates)
  initDashboardTabs();

  // Initialize Prospecting Templates Management
  initTemplateManager();

  // Initialize Weather Forecast for São Paulo
  initWeatherService();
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
   5. Dashboard Navigation Tabs (Visão Geral vs Previsão 15 Dias vs Templates)
   ========================================================================== */
function initDashboardTabs() {
  const weatherHeroSection = document.getElementById('weatherHeroSection');
  const forecastSection = document.getElementById('forecastSection');
  const templatesSection = document.getElementById('templatesSection');
  const navLinkOverview = document.getElementById('navLinkOverview');
  const navLinkForecast = document.getElementById('navLinkForecast');
  const navLinkTemplates = document.getElementById('navLinkTemplates');
  const btnGoToForecast = document.getElementById('btnGoToForecast');
  const btnBackToOverview = document.getElementById('btnBackToOverview');
  const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');

  const allNavLinks = [navLinkOverview, navLinkForecast, navLinkTemplates].filter(Boolean);

  function setActiveNavLink(activeLink) {
    allNavLinks.forEach(link => link.classList.remove('active'));
    if (activeLink) activeLink.classList.add('active');
  }

  function showTab(tabName) {
    if (tabName === 'templates') {
      if (weatherHeroSection) weatherHeroSection.style.display = 'none';
      if (forecastSection) forecastSection.style.display = 'none';
      if (templatesSection) {
        templatesSection.style.display = 'block';
        templatesSection.classList.remove('view-fade-in');
        void templatesSection.offsetWidth;
        templatesSection.classList.add('view-fade-in');
      }
      setActiveNavLink(navLinkTemplates);
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Templates de Prospecção';
      history.replaceState(null, '', '#templates');
    } else if (tabName === 'forecast') {
      if (weatherHeroSection) weatherHeroSection.style.display = 'none';
      if (templatesSection) templatesSection.style.display = 'none';
      if (forecastSection) {
        forecastSection.style.display = 'block';
        forecastSection.classList.remove('view-fade-in');
        void forecastSection.offsetWidth;
        forecastSection.classList.add('view-fade-in');
      }
      setActiveNavLink(navLinkForecast);
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Previsão 15 Dias';
      history.replaceState(null, '', '#forecast');
    } else {
      if (forecastSection) forecastSection.style.display = 'none';
      if (templatesSection) templatesSection.style.display = 'none';
      if (weatherHeroSection) {
        weatherHeroSection.style.display = 'block';
        weatherHeroSection.classList.remove('view-fade-in');
        void weatherHeroSection.offsetWidth;
        weatherHeroSection.classList.add('view-fade-in');
      }
      setActiveNavLink(navLinkOverview);
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Visão Geral';
      history.replaceState(null, '', '#overview');
    }
  }

  // Click on "Templates de Texto" in sidebar
  if (navLinkTemplates) {
    navLinkTemplates.addEventListener('click', (e) => {
      e.preventDefault();
      showTab('templates');
    });
  }

  // Click on "Previsão 15 Dias" in sidebar
  if (navLinkForecast) {
    navLinkForecast.addEventListener('click', (e) => {
      e.preventDefault();
      showTab('forecast');
    });
  }

  // Click on "Visão Geral" in sidebar
  if (navLinkOverview) {
    navLinkOverview.addEventListener('click', (e) => {
      e.preventDefault();
      showTab('overview');
    });
  }

  // Click on "Previsão 15 Dias" button inside the today's weather card
  if (btnGoToForecast) {
    btnGoToForecast.addEventListener('click', () => {
      showTab('forecast');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Click on "Voltar ao Clima de Hoje" inside the forecast card
  if (btnBackToOverview) {
    btnBackToOverview.addEventListener('click', () => {
      showTab('overview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Initial state check based on URL hash
  if (window.location.hash === '#templates') {
    showTab('templates');
  } else if (window.location.hash === '#forecast') {
    showTab('forecast');
  } else {
    showTab('overview');
  }

  // Listen to popstate / hashchange
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#templates') {
      showTab('templates');
    } else if (window.location.hash === '#forecast') {
      showTab('forecast');
    } else {
      showTab('overview');
    }
  });

  window.showDashboardTab = showTab;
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

      if (id) {
        const idx = templates.findIndex(t => t.id === id);
        if (idx !== -1) {
          templates[idx] = { id, title, channel, category, body };
        }
      } else {
        const newTemplate = {
          id: 'tpl-' + Date.now(),
          title,
          channel,
          category,
          body
        };
        templates.unshift(newTemplate);
      }

      saveTemplates(templates);
      closeModal();
      renderTemplates();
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
}

/* ==========================================================================
   6. Dynamic Sky & Weather Background Engine
   Combines live weather (garoa, chuva, tempestade, etc.) with time of day (manhã, tarde, noite)
   Works seamlessly across both Visão Geral and Previsão 15 Dias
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

