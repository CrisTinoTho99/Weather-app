// API Configuration
const API_KEY = 'df07563fcc5dfd353df2b03e035033a0';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Weather icons mapping
const WEATHER_ICONS = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

// DOM Elements
const form = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const currentWeatherCard = document.querySelector('.current-weather');
const forecastContainer = document.getElementById('forecastContainer');
const errorDisplay = document.getElementById('errorDisplay');

// Format date function
function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return {
        day: days[date.getDay()],
        date: `${months[date.getMonth()]} ${date.getDate()}`,
        full: date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        })
    };
}

// Get weather icon
function getWeatherIcon(iconCode) {
    return WEATHER_ICONS[iconCode] || '🌈';
}

// Show loading state
function showLoading() {
    forecastContainer.innerHTML = `
        <div class="forecast-placeholder">
            <p>Loading forecast data...</p>
        </div>
    `;
    document.getElementById('myBtn').disabled = true;
    document.getElementById('myBtn').textContent = 'Loading...';
}

// Hide loading state
function hideLoading() {
    document.getElementById('myBtn').disabled = false;
    document.getElementById('myBtn').textContent = 'Get Weather';
}

// Show error
function showError(message) {
    errorDisplay.textContent = message;
    errorDisplay.style.color = '#ff3333';
    errorDisplay.style.display = 'block';
    
    // Clear forecast on error
    forecastContainer.innerHTML = `
        <div class="forecast-placeholder">
            <p>Could not load forecast</p>
        </div>
    `;
}

// Clear error
function clearError() {
    errorDisplay.textContent = '';
    errorDisplay.style.display = 'none';
}

// Fetch current weather
async function fetchCurrentWeather(city) {
    try {
        const response = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        
        if (!response.ok) {
            throw new Error(`City not found (${response.status})`);
        }
        
        return await response.json();
    } catch (error) {
        throw new Error(`Failed to fetch current weather: ${error.message}`);
    }
}

// Fetch 5-day forecast
async function fetch5DayForecast(city) {
    try {
        const response = await fetch(
            `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );
        
        if (!response.ok) {
            throw new Error(`Forecast not available (${response.status})`);
        }
        
        return await response.json();
    } catch (error) {
        throw new Error(`Failed to fetch forecast: ${error.message}`);
    }
}

// Process forecast data - get one sample per day (at 12:00 PM)
function processForecastData(apiData) {
    // Filter to get one reading per day (around 12:00 PM)
    const dailyForecasts = [];
    const seenDays = new Set();
    
    apiData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();
        
        // Only take one reading per day, prefer 12:00-15:00
        const hour = date.getHours();
        if (!seenDays.has(dayKey) && hour >= 12 && hour <= 15) {
            seenDays.add(dayKey);
            dailyForecasts.push(item);
        }
    });
    
    // Return first 5 days
    return dailyForecasts.slice(0, 5);
}

// Update current weather display
function updateCurrentWeather(data) {
    document.getElementById('cityDisplay').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('tempDisplay').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('humidityDisplay').textContent = `💧 Humidity: ${data.main.humidity}%`;
    document.getElementById('descDisplay').textContent = data.weather[0].description;
    document.getElementById('windDisplay').textContent = `💨 Wind: ${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('weatherIcon').textContent = getWeatherIcon(data.weather[0].icon);
}

// Create forecast card HTML
function createForecastCard(dayData) {
    const dateInfo = formatDate(dayData.dt);
    
    return `
        <div class="forecast-card">
            <div class="forecast-day">${dateInfo.day}</div>
            <div class="forecast-date">${dateInfo.date}</div>
            <div class="forecast-weather-icon">${getWeatherIcon(dayData.weather[0].icon)}</div>
            <div class="forecast-temp">${Math.round(dayData.main.temp)}°C</div>
            <div class="forecast-description">${dayData.weather[0].description}</div>
            <div class="forecast-details">
                <div class="forecast-detail-item">
                    <span class="forecast-detail-icon">💧</span>
                    <span>${dayData.main.humidity}%</span>
                </div>
                <div class="forecast-detail-item">
                    <span class="forecast-detail-icon">💨</span>
                    <span>${Math.round(dayData.wind.speed * 3.6)} km/h</span>
                </div>
            </div>
        </div>
    `;
}

// Update forecast display
function updateForecastDisplay(forecastData) {
    if (!forecastData || forecastData.length === 0) {
        forecastContainer.innerHTML = `
            <div class="forecast-placeholder">
                <p>No forecast data available</p>
            </div>
        `;
        return;
    }
    
    const cardsHTML = forecastData.map(day => createForecastCard(day)).join('');
    forecastContainer.innerHTML = cardsHTML;
}

// Main function to get weather and forecast
async function getWeatherAndForecast(city) {
    clearError();
    showLoading();
    
    try {
        // Fetch both current weather and forecast in parallel
        const [currentData, forecastData] = await Promise.all([
            fetchCurrentWeather(city),
            fetch5DayForecast(city)
        ]);
        
        // Update current weather
        updateCurrentWeather(currentData);
        
        // Process and update forecast
        const processedForecast = processForecastData(forecastData);
        updateForecastDisplay(processedForecast);
        
        // Show success message
        errorDisplay.textContent = `Weather data loaded for ${currentData.name}`;
        errorDisplay.style.color = '#33cc33';
        errorDisplay.style.display = 'block';
        
    } catch (error) {
        showError(error.message);
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

// Event listener for form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    await getWeatherAndForecast(city);
});

// Optional: Load weather for default city on page load
window.addEventListener('DOMContentLoaded', () => {
    // Uncomment to load default city on start
    // getWeatherAndForecast('London');
    
    // Focus on input field
    cityInput.focus();
});

// Optional: Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement !== cityInput) {
        cityInput.focus();
    }
    
    if (e.key === 'Escape') {
        cityInput.value = '';
        cityInput.focus();
    }
});