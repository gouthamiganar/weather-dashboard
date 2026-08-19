const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const errorBox = document.getElementById("errorBox");
const errorMessage = document.getElementById("errorMessage");

const weatherDashboard = document.getElementById("weatherDashboard");
const welcome = document.getElementById("welcome");

const cityName = document.getElementById("cityName");
const countryName = document.getElementById("countryName");
const weatherIcon = document.getElementById("weatherIcon");

const temperature = document.getElementById("temperature");
const temperatureCard = document.getElementById("temperatureCard");
const feelsLike = document.getElementById("feelsLike");

const weatherDescription =
    document.getElementById("weatherDescription");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const updatedTime = document.getElementById("updatedTime");

const latitude = document.getElementById("latitude");
const longitude = document.getElementById("longitude");
const weatherCode = document.getElementById("weatherCode");
const timezone = document.getElementById("timezone");

const forecastGrid = document.getElementById("forecastGrid");


searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});


async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    hideError();

    loading.classList.remove("hidden");
    weatherDashboard.classList.add("hidden");
    welcome.classList.add("hidden");

    try {

        // STEP 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Could not connect to the weather service.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];


        // STEP 2: Get weather
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Could not get weather information.");
        }

        const weatherData = await weatherResponse.json();


        // CURRENT WEATHER
        const current = weatherData.current;

        const temp = Math.round(current.temperature_2m);
        const feels = Math.round(current.apparent_temperature);


        // Location
        cityName.textContent = location.name;

        countryName.textContent =
            `${location.country || ""}${location.admin1 ? " • " + location.admin1 : ""}`;


        // Temperature
        temperature.textContent = temp;
        temperatureCard.textContent = temp;

        feelsLike.textContent = feels;


        // Other information
        humidity.textContent =
            current.relative_humidity_2m;

        windSpeed.textContent =
            Math.round(current.wind_speed_10m);

        weatherCode.textContent =
            current.weather_code;

        latitude.textContent =
            Number(location.latitude).toFixed(4);

        longitude.textContent =
            Number(location.longitude).toFixed(4);

        timezone.textContent =
            location.timezone;


        // Description and icon
        weatherDescription.textContent =
            getWeatherDescription(current.weather_code);

        weatherIcon.textContent =
            getWeatherIcon(current.weather_code);


        // Updated time
        updatedTime.textContent =
            new Date(current.time).toLocaleString();


        // 5 DAY FORECAST
        createForecast(weatherData.daily);


        // Show dashboard
        loading.classList.add("hidden");
        weatherDashboard.classList.remove("hidden");


    } catch (error) {

        console.error(error);

        loading.classList.add("hidden");
        weatherDashboard.classList.add("hidden");
        welcome.classList.remove("hidden");

        showError(
            error.message || "Something went wrong."
        );
    }
}


// WEATHER DESCRIPTION
function getWeatherDescription(code) {

    if (code === 0) {
        return "Clear sky";
    }

    if (code === 1) {
        return "Mainly clear";
    }

    if (code === 2) {
        return "Partly cloudy";
    }

    if (code === 3) {
        return "Overcast";
    }

    if (code === 45 || code === 48) {
        return "Fog";
    }

    if (code >= 51 && code <= 57) {
        return "Drizzle";
    }

    if (code >= 61 && code <= 67) {
        return "Rain";
    }

    if (code >= 71 && code <= 77) {
        return "Snow";
    }

    if (code >= 80 && code <= 82) {
        return "Rain showers";
    }

    if (code >= 85 && code <= 86) {
        return "Snow showers";
    }

    if (code >= 95 && code <= 99) {
        return "Thunderstorm";
    }

    return "Unknown weather";
}


// WEATHER ICON
function getWeatherIcon(code) {

    if (code === 0) {
        return "☀️";
    }

    if (code === 1 || code === 2) {
        return "🌤️";
    }

    if (code === 3) {
        return "☁️";
    }

    if (code === 45 || code === 48) {
        return "🌫️";
    }

    if (code >= 51 && code <= 67) {
        return "🌧️";
    }

    if (code >= 71 && code <= 77) {
        return "❄️";
    }

    if (code >= 80 && code <= 82) {
        return "🌦️";
    }

    if (code >= 85 && code <= 86) {
        return "🌨️";
    }

    if (code >= 95 && code <= 99) {
        return "⛈️";
    }

    return "🌤️";
}


// 5 DAY FORECAST
function createForecast(daily) {

    forecastGrid.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i]);

        const dayName =
            date.toLocaleDateString("en-US", {
                weekday: "short"
            });

        const maxTemp =
            Math.round(daily.temperature_2m_max[i]);

        const minTemp =
            Math.round(daily.temperature_2m_min[i]);

        const icon =
            getWeatherIcon(daily.weather_code[i]);

        const description =
            getWeatherDescription(daily.weather_code[i]);


        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h4>${dayName}</h4>
            <div class="forecast-icon">${icon}</div>
            <p>${description}</p>
            <strong>${maxTemp}° / ${minTemp}°</strong>
        `;

        forecastGrid.appendChild(card);
    }
}


// ERROR
function showError(message) {

    errorMessage.textContent = message;
    errorBox.classList.remove("hidden");
}


function hideError() {

    errorBox.classList.add("hidden");
}