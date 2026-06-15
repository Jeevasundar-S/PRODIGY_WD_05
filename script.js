const API_KEY = 'cd81f6fb615152d8e74f69f1361a5952';// paste your OpenWeather API key here

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMsg = document.getElementById('errorMsg');
const loading = document.getElementById('loading');
const suggestions = document.getElementById('suggestions');
const cloudsEl = document.getElementById('clouds');
const rainEl = document.getElementById('rain');
const starsEl = document.getElementById('stars');

const themeBackgrounds = {
  Clear: 'linear-gradient(135deg, #2193b0, #6dd5ed, #b2fefa)',
  Clouds: 'linear-gradient(135deg, #4a7fb5, #7cb9e8, #a9d3f5)',
  Rain: 'linear-gradient(135deg, #2c3e50, #3a6073, #4b6cb7)',
  Drizzle: 'linear-gradient(135deg, #4b6cb7, #6a93cb, #8ec5fc)',
  Thunderstorm: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
  Snow: 'linear-gradient(135deg, #83a4d4, #b6fbff, #e6dada)',
  Mist: 'linear-gradient(135deg, #5f7d95, #7c9cb3, #a9c2d4)',
  Haze: 'linear-gradient(135deg, #5f7d95, #7c9cb3, #a9c2d4)',
  default: 'linear-gradient(135deg, #2193b0, #6dd5ed, #80c8f0)'
};

// ===== Sky FX =====
function clearSky() {
  cloudsEl.innerHTML = '';
  rainEl.innerHTML = '';
  starsEl.innerHTML = '';
}

function renderClouds(count) {
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    const width = Math.random() * 150 + 100;
    const height = width * 0.4;
    span.style.width = `${width}px`;
    span.style.height = `${height}px`;
    span.style.top = `${Math.random() * 45}%`;
    span.style.opacity = (Math.random() * 0.4 + 0.4).toFixed(2);
    span.style.animationDuration = `${Math.random() * 50 + 60}s`;
    span.style.animationDelay = `${-Math.random() * 100}s`;
    span.style.left = '-250px';
    span.style.boxShadow = `
      ${width * 0.35}px ${-height * 0.4}px 0 ${height * -0.05}px rgba(255,255,255,${span.style.opacity}),
      ${width * 0.65}px ${-height * 0.2}px 0 ${height * 0.1}px rgba(255,255,255,${span.style.opacity}),
      ${width * 0.2}px ${-height * 0.3}px 0 ${height * -0.1}px rgba(255,255,255,${span.style.opacity})
    `;
    cloudsEl.appendChild(span);
  }
}
function renderRain(count) {
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.style.left = `${Math.random() * 100}%`;
    span.style.height = `${Math.random() * 50 + 50}px`;
    span.style.animationDuration = `${Math.random() * 0.5 + 0.4}s`;
    span.style.animationDelay = `${Math.random() * 2}s`;
    rainEl.appendChild(span);
  }
}

function renderStars(count) {
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.style.left = `${Math.random() * 100}%`;
    span.style.top = `${Math.random() * 60}%`;
    span.style.animationDuration = `${Math.random() * 3 + 2}s`;
    span.style.animationDelay = `${Math.random() * 3}s`;
    starsEl.appendChild(span);
  }
}

function updateSkyFX(main, isNight) {
  clearSky();
  if (isNight) renderStars(50);

  switch (main) {
    case 'Clear':
      if (!isNight) renderClouds(2);
      break;
    case 'Clouds':
      renderClouds(6);
      break;
    case 'Rain':
    case 'Drizzle':
    case 'Thunderstorm':
      renderClouds(5);
      renderRain(60);
      break;
    case 'Snow':
      renderClouds(4);
      break;
    default:
      renderClouds(3);
  }
}

function setTheme(main) {
  document.body.style.background = themeBackgrounds[main] || themeBackgrounds.default;
  document.body.style.backgroundSize = '300% 300%';
}

// ===== UI helpers =====
function showLoading(show) {
  loading.classList.toggle('hidden', !show);
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove('hidden');
  weatherCard.classList.add('hidden');
}

function hideError() {
  errorMsg.classList.add('hidden');
}

function hideSuggestions() {
  suggestions.innerHTML = '';
  suggestions.classList.add('hidden');
}

// ===== API Calls =====
async function getWeather(lat, lon, placeName) {
  showLoading(true);
  hideError();
  hideSuggestions();
  try {
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    const [currentRes, forecastRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);

    if (!currentRes.ok) {
      if (currentRes.status === 401) throw new Error('Invalid API key. Wait a bit if newly created, or check it.');
      throw new Error('Weather data not available');
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    displayWeather(currentData, forecastData, placeName);
  } catch (err) {
    showError(err.message || 'Could not fetch weather. Check connection.');
  } finally {
    showLoading(false);
  }
}

async function searchLocations(query) {
  try {
    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=6&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data || data.length === 0) {
      hideSuggestions();
      showError('Location not found. Try a different spelling.');
      return;
    }
    showSuggestions(data);
  } catch (err) {
    showError('Search failed. Check your connection.');
  }
}

function showSuggestions(results) {
  hideError();
  suggestions.innerHTML = '';
  results.forEach(place => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    const region = [place.state, place.country].filter(Boolean).join(', ');
    div.innerHTML = `<div class="place-main">${place.name}</div><div class="place-sub">${region}</div>`;
    div.addEventListener('click', () => {
      const fullName = `${place.name}${place.state ? ', ' + place.state : ''}, ${place.country}`;
      getWeather(place.lat, place.lon, fullName);
    });
    suggestions.appendChild(div);
  });
  suggestions.classList.remove('hidden');
}

// ===== Display =====
function displayWeather(current, forecast, placeName) {
  const main = current.weather[0].main;
  const desc = current.weather[0].description;
  const iconCode = current.weather[0].icon;
  const isNight = iconCode.includes('n');

  document.getElementById('cityName').textContent = placeName || `${current.name}, ${current.sys.country}`;
  document.getElementById('dateTime').textContent = new Date().toLocaleString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  });
  document.getElementById('temperature').textContent = `${Math.round(current.main.temp)}°C`;
  document.getElementById('weatherIcon').innerHTML = `<img src="https://openweathermap.org/img/wn/${iconCode}@4x.png" alt="${desc}">`;
  document.getElementById('description').textContent = desc;
  document.getElementById('feelsLike').textContent = `${Math.round(current.main.feels_like)}°C`;
  document.getElementById('humidity').textContent = `${current.main.humidity}%`;
  document.getElementById('windSpeed').textContent = `${current.wind.speed} m/s`;
  document.getElementById('pressure').textContent = `${current.main.pressure} hPa`;
  document.getElementById('visibility').textContent = `${(current.visibility / 1000).toFixed(1)} km`;
  document.getElementById('sunrise').textContent = new Date(current.sys.sunrise * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  setTheme(main);
  updateSkyFX(main, isNight);
  renderForecast(forecast);

  weatherCard.classList.remove('hidden');
}

function renderForecast(forecast) {
  const forecastEl = document.getElementById('forecast');
  forecastEl.innerHTML = '';
  if (!forecast || !forecast.list) return;

  const dailyMap = {};
  forecast.list.forEach(item => {
    const date = item.dt_txt.split(' ')[0];
    const hour = item.dt_txt.split(' ')[1];
    if (!dailyMap[date] || hour === '12:00:00') {
      dailyMap[date] = item;
    }
  });

  const days = Object.values(dailyMap).slice(0, 5);
  days.forEach((item, i) => {
    const dayName = i === 0 ? 'Today' : new Date(item.dt_txt).toLocaleDateString('en-IN', { weekday: 'short' });
    const icon = item.weather[0].icon;
    const temp = Math.round(item.main.temp);

    const div = document.createElement('div');
    div.className = 'forecast-day';
    div.innerHTML = `
      <div class="f-name">${dayName}</div>
      <div class="f-icon"><img src="https://openweathermap.org/img/wn/${icon}.png" alt=""></div>
      <div class="f-temp">${temp}°</div>
    `;
    forecastEl.appendChild(div);
  });
}

// ===== Events =====
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) {
    showError('Please enter a city or town name.');
    return;
  }
  hideError();
  searchLocations(city);
});

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-box')) {
    hideSuggestions();
  }
});

locationBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    showError('Geolocation not supported by your browser.');
    return;
  }
  showLoading(true);
  hideError();
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      getWeather(latitude, longitude, null);
    },
    () => {
      showLoading(false);
      showError('Location access denied. Try searching a place instead.');
    }
  );
});
// Default load: Madurai
// Default load: Chennai
window.addEventListener('load', () => {
  getWeather(13.0827, 80.2707, 'Chennai, Tamil Nadu, India');
});