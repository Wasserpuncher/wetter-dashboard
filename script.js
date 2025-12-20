// ============================================================
// Weather Dashboard Application - Enhanced Version
// Using Open-Meteo API (free, no API key required)
// ============================================================

const API_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_BASE = 'https://api.open-meteo.com/v1/forecast';

// ============================================================
// LANGUAGE CONFIGURATION
// ============================================================

const translations = {
    de: {
        search_placeholder: 'Stadt eingeben (z.B. Berlin, München, Hamburg)...',
        loading: 'Wetter wird geladen...',
        city_not_found: 'Stadt nicht gefunden. Bitte versuchen Sie einen anderen Namen.',
        network_error: 'Netzwerkfehler: ',
        location_error: 'Standortzugriff nicht möglich: ',
        my_location: '📍 Meinen Standort verwenden',
        finding_location: '📍 Standort wird ermittelt...',
        weather_data_error: 'Fehler beim Abrufen der Wetterdaten: ',
        humidity: 'Luftfeuchte',
        wind_speed: 'Windgeschwindigkeit',
        wind_direction: 'Wind-Richtung',
        pressure: 'Luftdruck',
        uv_index: 'UV-Index',
        dew_point: 'Taupunkt',
        visibility: 'Sichtweite',
        precipitation: 'Niederschlag',
        sunrise: 'Sonnenaufgang',
        sunset: 'Sonnenuntergang',
        min_max_temp: 'Min: {{min}}°C | Max: {{max}}°C',
        feels_like: 'Fühlt sich wie: {{temp}}°C',
        forecast_title: '7-Tage Vorhersage',
        hourly_title: 'Stündliche Vorhersage (nächste 24 Stunden)',
        why_weather_de: 'Warum WeatherDE?',
        about: 'Über WeatherDE',
        dashboard: 'Dashboard',
        features: 'Features',
        popular_cities: 'Beliebte Städte in Deutschland',
    },
    en: {
        search_placeholder: 'Enter city (e.g., Berlin, Munich, Hamburg)...',
        loading: 'Loading weather...',
        city_not_found: 'City not found. Please try another name.',
        network_error: 'Network error: ',
        location_error: 'Location access not available: ',
        my_location: '📍 Use my location',
        finding_location: '📍 Finding location...',
        weather_data_error: 'Error fetching weather data: ',
        humidity: 'Humidity',
        wind_speed: 'Wind Speed',
        wind_direction: 'Wind Direction',
        pressure: 'Pressure',
        uv_index: 'UV Index',
        dew_point: 'Dew Point',
        visibility: 'Visibility',
        precipitation: 'Precipitation',
        sunrise: 'Sunrise',
        sunset: 'Sunset',
        min_max_temp: 'Min: {{min}}°C | Max: {{max}}°C',
        feels_like: 'Feels like: {{temp}}°C',
        forecast_title: '7-Day Forecast',
        hourly_title: 'Hourly Forecast (next 24 hours)',
        why_weather_de: 'Why WeatherDE?',
        about: 'About WeatherDE',
        dashboard: 'Dashboard',
        features: 'Features',
        popular_cities: 'Popular Cities in Germany',
    }
};

// ============================================================
// WEATHER ICON MAPPING
// ============================================================

const weatherIcons = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌧️', 55: '⛈️', 61: '🌧️', 63: '🌧️', 65: '⛈️',
    71: '🌨️', 73: '🌨️', 75: '❄️', 77: '🌨️', 80: '🌧️',
    81: '⛈️', 82: '⛈️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 97: '⛈️'
};

const weatherDescriptions = {
    de: {
        0: 'Klarer Himmel', 1: 'Hauptsächlich klar', 2: 'Teilweise bewölkt', 3: 'Bedeckt',
        45: 'Neblig', 48: 'Reif', 51: 'Leichter Nieselregen', 53: 'Mäßiger Nieselregen',
        55: 'Dichter Nieselregen', 61: 'Leichter Regen', 63: 'Mäßiger Regen', 65: 'Starker Regen',
        71: 'Leichter Schneefall', 73: 'Mäßiger Schneefall', 75: 'Starker Schneefall', 77: 'Schneekörner',
        80: 'Leichte Regenschauer', 81: 'Mäßige Regenschauer', 82: 'Heftige Regenschauer',
        85: 'Leichte Schneeschauer', 86: 'Schwere Schneeschauer', 95: 'Gewitter',
        96: 'Gewitter mit Hagel', 97: 'Gewitter mit schwerem Hagel'
    },
    en: {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Foggy', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle',
        55: 'Heavy drizzle', 61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
        71: 'Light snow', 73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
        80: 'Light showers', 81: 'Moderate showers', 82: 'Heavy showers',
        85: 'Light snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
        96: 'Thunderstorm with hail', 97: 'Thunderstorm with heavy hail'
    }
};

// ============================================================
// APPLICATION STATE
// ============================================================

let currentLanguage = localStorage.getItem('language') || 'de';
let currentTheme = localStorage.getItem('theme') || 'light';
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let lastSearchedCity = localStorage.getItem('lastCity') || 'Berlin';

// ============================================================
// DOM ELEMENTS
// ============================================================

const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const weatherContainer = document.getElementById('weather-container');
const detailedWeather = document.getElementById('detailed-weather');
const popularCitiesSection = document.getElementById('popular-cities');
const cityButtons = document.querySelectorAll('.city-btn');
const themeToggle = document.getElementById('theme-toggle');
const langToggle = document.getElementById('lang-toggle');

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeLanguage();
    setupEventListeners();
    loadInitialWeather();
});

// ============================================================
// THEME MANAGEMENT
// ============================================================

function initializeTheme() {
    applyTheme(currentTheme);
    updateThemeToggleLabel();
}

function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    updateThemeToggleLabel();
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme);
}

function updateThemeToggleLabel() {
    if (themeToggle) {
        themeToggle.textContent = currentTheme === 'light' ? '🌙' : '☀️';
        themeToggle.setAttribute('aria-label', currentTheme === 'light' ? 'Dunkles Thema aktivieren' : 'Helles Thema aktivieren');
    }
}

// ============================================================
// LANGUAGE MANAGEMENT
// ============================================================

function initializeLanguage() {
    updateLanguageUI();
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'de' ? 'en' : 'de';
    localStorage.setItem('language', currentLanguage);
    updateLanguageUI();
}

function updateLanguageUI() {
    if (langToggle) {
        langToggle.textContent = currentLanguage === 'de' ? '🌐 EN' : '🌐 DE';
    }
    updatePageTexts();
}

function t(key, vars = {}) {
    let text = translations[currentLanguage][key] || translations.de[key] || key;
    Object.keys(vars).forEach(k => {
        text = text.replace(`{{${k}}}`, vars[k]);
    });
    return text;
}

function updatePageTexts() {
    document.getElementById('search-input').placeholder = t('search_placeholder');
    document.getElementById('location-btn').textContent = t('my_location');
}

// ============================================================
// EVENT LISTENERS
// ============================================================

function setupEventListeners() {
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (langToggle) langToggle.addEventListener('click', toggleLanguage);

    if (searchBtn) searchBtn.addEventListener('click', () => searchCity());
    if (searchInput) searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchCity();
    });

    if (locationBtn) {
        locationBtn.addEventListener('click', useGeolocation);
    }

    cityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.getAttribute('data-city');
            searchInput.value = city;
            searchCity();
            cityButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ============================================================
// GEOLOCATION
// ============================================================

function useGeolocation() {
    if (!('geolocation' in navigator)) {
        showError(t('location_error') + 'Geolocation not supported');
        return;
    }

    locationBtn.disabled = true;
    locationBtn.textContent = t('finding_location');

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            await fetchWeatherByCoordinates(latitude, longitude);
            locationBtn.disabled = false;
            locationBtn.textContent = t('my_location');
        },
        (error) => {
            showError(t('location_error') + error.message);
            locationBtn.disabled = false;
            locationBtn.textContent = t('my_location');
        }
    );
}

// ============================================================
// CITY SEARCH
// ============================================================

async function searchCity() {
    const cityName = searchInput.value.trim();
    if (!cityName) return;

    weatherContainer.innerHTML = `<div class="loading">${t('loading')}</div>`;

    try {
        const lang = currentLanguage === 'en' ? 'en' : 'de';
        const response = await fetch(
            `${API_BASE_URL}?name=${encodeURIComponent(cityName)}&count=1&language=${lang}&format=json`
        );

        if (!response.ok) throw new Error(t('network_error'));

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            showError(t('city_not_found'));
            return;
        }

        const location = data.results[0];
        localStorage.setItem('lastCity', cityName);
        await fetchWeatherByCoordinates(location.latitude, location.longitude, location.name, location.admin1);

    } catch (error) {
        showError(t('network_error') + error.message);
    }
}

// ============================================================
// WEATHER DATA FETCHING
// ============================================================

async function fetchWeatherByCoordinates(lat, lon, cityName = null, admin = null) {
    try {
        const response = await fetch(
            `${WEATHER_API_BASE}?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,dew_point_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,apparent_temperature_max,apparent_temperature_min,uv_index_max,visibility_10m,sunrise,sunset&timezone=Europe/Berlin&forecast_days=7`
        );

        if (!response.ok) throw new Error(t('weather_data_error'));

        const weatherData = await response.json();
        displayWeather(weatherData, cityName, admin, lat, lon);

    } catch (error) {
        showError(t('weather_data_error') + error.message);
    }
}

// ============================================================
// WEATHER DISPLAY
// ============================================================

function displayWeather(data, cityName, admin, lat, lon) {
    const current = data.hourly;
    const daily = data.daily;
    const now = new Date();
    const currentHourIndex = now.getHours();

    // Extract current weather
    const currentTemp = Math.round(current.temperature_2m[currentHourIndex]);
    const currentCode = current.weather_code[currentHourIndex];
    const currentWindSpeed = Math.round(current.wind_speed_10m[currentHourIndex]);
    const currentWindDirection = current.wind_direction_10m[currentHourIndex];
    const currentDewPoint = Math.round(current.dew_point_2m[currentHourIndex]);

    // Daily data
    const todayMaxTemp = Math.round(daily.temperature_2m_max[0]);
    const todayMinTemp = Math.round(daily.temperature_2m_min[0]);
    const apparentTemp = Math.round(daily.apparent_temperature_max[0]);
    const uvIndex = daily.uv_index_max[0];
    const visibility = Math.round(daily.visibility_10m[0] / 1000);
    const precipitation = daily.precipitation_sum[0];
    const sunrise = daily.sunrise[0].split('T')[1];
    const sunset = daily.sunset[0].split('T')[1];

    // Humidity calculation
    const humidity = calculateHumidity(currentTemp, currentDewPoint);

    // Wind direction to text
    const windDirectionText = getWindDirection(currentWindDirection);

    // Pressure (approximated)
    const pressure = 1013;

    // City name
    if (!cityName) cityName = 'Your Location';

    // Update DOM
    document.getElementById('city-name').textContent = cityName + (admin ? `, ${admin}` : '');
    document.getElementById('weather-date').textContent = formatDate(now);
    document.getElementById('current-temp').textContent = `${currentTemp}°C`;
    document.getElementById('weather-icon').textContent = weatherIcons[currentCode] || '🌤️';
    document.getElementById('weather-desc').textContent = getWeatherDescription(currentCode);
    document.getElementById('feels-like').textContent = t('feels_like', { temp: apparentTemp });
    document.getElementById('temp-minmax').textContent = t('min_max_temp', { min: todayMinTemp, max: todayMaxTemp });
    document.getElementById('humidity').textContent = `${humidity}%`;
    document.getElementById('wind-speed').textContent = `${currentWindSpeed} km/h`;
    document.getElementById('wind-direction').textContent = windDirectionText;
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('uv-index').textContent = getUVCategory(uvIndex);
    document.getElementById('dew-point').textContent = `${currentDewPoint}°C`;
    document.getElementById('visibility').textContent = `${visibility} km`;
    document.getElementById('precipitation').textContent = `${precipitation.toFixed(1)} mm`;
    document.getElementById('sunrise').textContent = sunrise;
    document.getElementById('sunset').textContent = sunset;

    // Update labels
    document.querySelectorAll('.weather-card .label').forEach((el, idx) => {
        const labels = [t('humidity'), t('wind_speed'), t('wind_direction'), t('pressure'),
                       t('uv_index'), t('dew_point'), t('visibility'), t('precipitation'),
                       t('sunrise'), t('sunset')];
        if (idx < labels.length) el.textContent = labels[idx];
    });

    // Display forecast
    displayForecast(daily);
    displayHourly(current, currentHourIndex);

    // Show results
    detailedWeather.style.display = 'block';
    weatherContainer.innerHTML = '';
    if (popularCitiesSection) popularCitiesSection.style.display = 'none';

    setTimeout(() => {
        detailedWeather.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// ============================================================
// FORECAST DISPLAY
// ============================================================

function displayForecast(daily) {
    const forecastDiv = document.getElementById('forecast');
    if (!forecastDiv) return;
    forecastDiv.innerHTML = '';

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i]);
        const code = daily.weather_code[i];
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);

        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <span class="forecast-date">${formatDateShort(date)}</span>
            <div class="forecast-icon">${weatherIcons[code] || '🌤️'}</div>
            <span class="forecast-temp">${maxTemp}° / ${minTemp}°</span>
            <span class="forecast-condition">${getWeatherDescription(code)}</span>
        `;
        forecastDiv.appendChild(card);
    }
}

// ============================================================
// HOURLY FORECAST DISPLAY
// ============================================================

function displayHourly(hourly, currentHourIndex) {
    const hourlyDiv = document.getElementById('hourly');
    if (!hourlyDiv) return;
    hourlyDiv.innerHTML = '';

    for (let i = currentHourIndex; i < currentHourIndex + 24 && i < hourly.time.length; i++) {
        const timeStr = hourly.time[i];
        const hour = new Date(timeStr).getHours();
        const temp = Math.round(hourly.temperature_2m[i]);
        const code = hourly.weather_code[i];
        const precipitation = hourly.precipitation[i];

        const card = document.createElement('div');
        card.className = 'hourly-card';
        card.innerHTML = `
            <span class="hourly-time">${formatHour(hour)}:00</span>
            <div class="hourly-icon">${weatherIcons[code] || '🌤️'}</div>
            <span class="hourly-temp">${temp}°</span>
            <span class="hourly-condition">${precipitation > 0 ? precipitation.toFixed(1) + 'mm' : 'OK'}</span>
        `;
        hourlyDiv.appendChild(card);
    }
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'de-DE', options);
}

function formatDateShort(date) {
    const options = { weekday: 'short', month: 'numeric', day: 'numeric' };
    return date.toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'de-DE', options);
}

function formatHour(hour) {
    return String(hour).padStart(2, '0');
}

function getWeatherDescription(code) {
    const descriptions = weatherDescriptions[currentLanguage] || weatherDescriptions.de;
    return descriptions[code] || 'Unknown';
}

function getUVCategory(index) {
    const categories = {
        de: { low: 'Niedrig', moderate: 'Mittel', high: 'Hoch', veryHigh: 'Sehr hoch', extreme: 'Extrem' },
        en: { low: 'Low', moderate: 'Moderate', high: 'High', veryHigh: 'Very High', extreme: 'Extreme' }
    };
    const cat = categories[currentLanguage] || categories.de;

    if (index < 3) return `${cat.low} (${Math.round(index)})`;
    if (index < 6) return `${cat.moderate} (${Math.round(index)})`;
    if (index < 8) return `${cat.high} (${Math.round(index)})`;
    if (index < 11) return `${cat.veryHigh} (${Math.round(index)})`;
    return `${cat.extreme} (${Math.round(index)})`;
}

function getWindDirection(degrees) {
    const directions = {
        de: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
        en: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    };
    const dirs = directions[currentLanguage] || directions.de;
    const index = Math.round(((degrees %= 360) < 0 ? degrees + 360 : degrees) / 22.5) % 16;
    return dirs[index];
}

function calculateHumidity(temp, dewPoint) {
    // More accurate humidity calculation using Magnus formula
    const a = 17.27, b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(0.01);
    const rh = 100 * Math.exp(alpha - ((a * dewPoint) / (b + dewPoint)));
    return Math.max(0, Math.min(100, Math.round(rh)));
}

function showError(message) {
    if (weatherContainer) {
        weatherContainer.innerHTML = `<div class="loading" style="color: #e74c3c;">${message}</div>`;
    }
    if (detailedWeather) {
        detailedWeather.style.display = 'none';
    }
}

// ============================================================
// INITIAL LOAD
// ============================================================

function loadInitialWeather() {
    if (searchInput) {
        searchInput.value = lastSearchedCity || 'Berlin';
        searchCity();
    }
}

// ============================================================
// SERVICE WORKER REGISTRATION
// ============================================================

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => {
        console.warn('Service Worker registration failed:', err);
    });
}

// ============================================================
// EXPORT FOR TESTING
// ============================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        t, getWeatherDescription, getUVCategory, getWindDirection,
        calculateHumidity, formatDate, formatDateShort
    };
}
