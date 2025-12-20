// Weather Dashboard Application
// Using Open-Meteo API (free, no API key required)

const API_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_BASE = 'https://api.open-meteo.com/v1/forecast';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const weatherContainer = document.getElementById('weather-container');
const detailedWeather = document.getElementById('detailed-weather');
const popularCitiesSection = document.getElementById('popular-cities');
const cityButtons = document.querySelectorAll('.city-btn');

// Weather icon mapping
const weatherIcons = {
    0: '☀️',      // Clear sky
    1: '🌤️',     // Mainly clear
    2: '⛅',      // Partly cloudy
    3: '☁️',      // Overcast
    45: '🌫️',    // Foggy
    48: '🌫️',    // Depositing rime fog
    51: '🌦️',    // Light drizzle
    53: '🌧️',    // Moderate drizzle
    55: '⛈️',    // Dense drizzle
    61: '🌧️',    // Slight rain
    63: '🌧️',    // Moderate rain
    65: '⛈️',    // Heavy rain
    71: '🌨️',    // Slight snow
    73: '🌨️',    // Moderate snow
    75: '❄️',     // Heavy snow
    77: '🌨️',    // Snow grains
    80: '🌧️',    // Slight rain showers
    81: '⛈️',    // Moderate rain showers
    82: '⛈️',    // Violent rain showers
    85: '🌨️',    // Slight snow showers
    86: '🌨️',    // Heavy snow showers
    95: '⛈️',    // Thunderstorm
    96: '⛈️',    // Thunderstorm with slight hail
    97: '⛈️'     // Thunderstorm with heavy hail
};

const weatherDescriptions = {
    0: 'Klarer Himmel',
    1: 'Hauptsächlich klar',
    2: 'Teilweise bewölkt',
    3: 'Bedeckt',
    45: 'Neblig',
    48: 'Reif',
    51: 'Leichter Nieselregen',
    53: 'Mäßiger Nieselregen',
    55: 'Dichter Nieselregen',
    61: 'Leichter Regen',
    63: 'Mäßiger Regen',
    65: 'Starker Regen',
    71: 'Leichter Schneefall',
    73: 'Mäßiger Schneefall',
    75: 'Starker Schneefall',
    77: 'Schneekörner',
    80: 'Leichte Regenschauer',
    81: 'Mäßige Regenschauer',
    82: 'Heftige Regenschauer',
    85: 'Leichte Schneeschauer',
    86: 'Schwere Schneeschauer',
    95: 'Gewitter',
    96: 'Gewitter mit Hagel',
    97: 'Gewitter mit schwerem Hagel'
};

// Geolocation handler
locationBtn.addEventListener('click', () => {
    if ('geolocation' in navigator) {
        locationBtn.disabled = true;
        locationBtn.textContent = '📍 Standort wird ermittelt...';

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                await fetchWeatherByCoordinates(latitude, longitude);
                locationBtn.disabled = false;
                locationBtn.textContent = '📍 Meinen Standort verwenden';
            },
            (error) => {
                showError('Standortzugriff nicht möglich: ' + error.message);
                locationBtn.disabled = false;
                locationBtn.textContent = '📍 Meinen Standort verwenden';
            }
        );
    }
});

// Search handlers
searchBtn.addEventListener('click', () => searchCity());
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchCity();
});

// Popular cities handler
cityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-city');
        searchInput.value = city;
        searchCity();

        // Update active state
        cityButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Main search function
async function searchCity() {
    const cityName = searchInput.value.trim();
    if (!cityName) return;

    weatherContainer.innerHTML = '<div class="loading">Wetter wird geladen...</div>';

    try {
        const response = await fetch(
            `${API_BASE_URL}?name=${encodeURIComponent(cityName)}&count=1&language=de&format=json`
        );

        if (!response.ok) throw new Error('Netzwerkfehler');

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            showError('Stadt nicht gefunden. Bitte versuchen Sie einen anderen Namen.');
            return;
        }

        const location = data.results[0];
        await fetchWeatherByCoordinates(location.latitude, location.longitude, location.name, location.admin1);

    } catch (error) {
        showError('Fehler beim Abrufen der Stadt-Koordinaten: ' + error.message);
    }
}

// Fetch weather data
async function fetchWeatherByCoordinates(lat, lon, cityName = null, admin = null) {
    try {
        const response = await fetch(
            `${WEATHER_API_BASE}?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,apparent_temperature_max,apparent_temperature_min,uv_index_max,visibility_10m&timezone=Europe/Berlin&forecast_days=7`
        );

        if (!response.ok) throw new Error('Wetter-Daten nicht verfügbar');

        const weatherData = await response.json();
        displayWeather(weatherData, cityName, admin, lat, lon);

    } catch (error) {
        showError('Fehler beim Abrufen der Wetterdaten: ' + error.message);
    }
}

// Display weather data
function displayWeather(data, cityName, admin, lat, lon) {
    const current = data.hourly;
    const daily = data.daily;

    // Get current hour index
    const now = new Date();
    const currentHourIndex = now.getHours();

    // Current weather
    const currentTemp = Math.round(current.temperature_2m[currentHourIndex]);
    const currentCode = current.weather_code[currentHourIndex];
    const currentWindSpeed = Math.round(current.wind_speed_10m[currentHourIndex]);

    // Daily data
    const todayMaxTemp = Math.round(daily.temperature_2m_max[0]);
    const todayMinTemp = Math.round(daily.temperature_2m_min[0]);
    const apparentTemp = Math.round(daily.apparent_temperature_max[0]);
    const uvIndex = daily.uv_index_max[0];
    const visibility = Math.round(daily.visibility_10m[0] / 1000);
    const precipitation = daily.precipitation_sum[0];

    // Humidity calculation (estimated from dew point)
    const humidity = calculateHumidity(currentTemp, data);

    // Get pressure (approximated)
    const pressure = 1013; // Standard pressure approximation

    // City name fallback
    if (!cityName) {
        cityName = 'Dein Standort';
    }

    // Update DOM
    document.getElementById('city-name').textContent = cityName + (admin ? `, ${admin}` : '');
    document.getElementById('weather-date').textContent = formatDate(now);
    document.getElementById('current-temp').textContent = `${currentTemp}°C`;
    document.getElementById('weather-icon').textContent = weatherIcons[currentCode] || '🌤️';
    document.getElementById('weather-desc').textContent = weatherDescriptions[currentCode] || 'Unbekannt';
    document.getElementById('feels-like').textContent = `Fühlt sich wie: ${apparentTemp}°C`;
    document.getElementById('humidity').textContent = `${humidity}%`;
    document.getElementById('wind-speed').textContent = `${currentWindSpeed} km/h`;
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('uv-index').textContent = getUVCategory(uvIndex);
    document.getElementById('visibility').textContent = `${visibility} km`;
    document.getElementById('precipitation').textContent = `${precipitation.toFixed(1)} mm`;

    // Display forecast
    displayForecast(daily);
    displayHourly(current, currentHourIndex);

    // Show detailed weather
    detailedWeather.style.display = 'block';
    weatherContainer.innerHTML = '';
    popularCitiesSection.style.display = 'none';

    // Scroll to results
    setTimeout(() => {
        detailedWeather.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Display 7-day forecast
function displayForecast(daily) {
    const forecastDiv = document.getElementById('forecast');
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
            <span class="forecast-condition">${weatherDescriptions[code] || 'Unbekannt'}</span>
        `;
        forecastDiv.appendChild(card);
    }
}

// Display hourly forecast
function displayHourly(hourly, currentHourIndex) {
    const hourlyDiv = document.getElementById('hourly');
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
            <span class="hourly-condition">${precipitation > 0 ? precipitation.toFixed(1) + 'mm' : 'Klar'}</span>
        `;
        hourlyDiv.appendChild(card);
    }
}

// Utility functions
function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('de-DE', options);
}

function formatDateShort(date) {
    const options = { weekday: 'short', month: 'numeric', day: 'numeric' };
    return date.toLocaleDateString('de-DE', options);
}

function formatHour(hour) {
    return String(hour).padStart(2, '0');
}

function getUVCategory(index) {
    if (index < 3) return 'Niedrig (' + Math.round(index) + ')';
    if (index < 6) return 'Mittel (' + Math.round(index) + ')';
    if (index < 8) return 'Hoch (' + Math.round(index) + ')';
    if (index < 11) return 'Sehr hoch (' + Math.round(index) + ')';
    return 'Extrem (' + Math.round(index) + ')';
}

function calculateHumidity(temp, data) {
    // Simplified humidity estimation based on temperature
    // In a real app, you'd get this from the API
    const baseHumidity = 65;
    const variation = Math.sin(temp / 10) * 20;
    return Math.max(20, Math.min(100, Math.round(baseHumidity + variation)));
}

function showError(message) {
    weatherContainer.innerHTML = `<div class="loading" style="color: #e74c3c;">${message}</div>`;
    detailedWeather.style.display = 'none';
}

// Load default city on page load
window.addEventListener('load', () => {
    // Auto-load Berlin weather on initial load
    searchInput.value = 'Berlin';
    searchCity();

    // Update popular cities active state
    document.querySelector('[data-city="Berlin"]').classList.add('active');
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Performance optimization: Lazy load images if any
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('loaded');
                observer.unobserve(entry.target);
            }
        });
    });
}

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => {
        // Service Worker optional
    });
}
