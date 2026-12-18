const button = document.getElementById("search");
const result = document.getElementById("result");
const forecast = document.getElementById("forecast");
const effects = document.getElementById("effects");
const welcome = document.getElementById("welcome");
const cityInput = document.getElementById("city");

// Turn the API's weather code (a number) into a type, an emoji and a label
function getWeatherInfo(code) {
  if (code === 0) return { type: "sunny", icon: "☀️", label: "Clear sky" };
  if (code <= 2) return { type: "sunny", icon: "🌤️", label: "Partly cloudy" };
  if (code === 3) return { type: "cloudy", icon: "☁️", label: "Cloudy" };
  if (code <= 48) return { type: "cloudy", icon: "🌫️", label: "Foggy" };
  if (code <= 67) return { type: "rainy", icon: "🌧️", label: "Rain" };
  if (code <= 77) return { type: "snowy", icon: "❄️", label: "Snow" };
  if (code <= 82) return { type: "rainy", icon: "🌦️", label: "Rain showers" };
  if (code <= 86) return { type: "snowy", icon: "🌨️", label: "Snow showers" };
  return { type: "stormy", icon: "⛈️", label: "Thunderstorm" };
}

// Fill the screen with rain, snow, sun or clouds
function showEffects(type) {
  effects.innerHTML = ""; // remove the old effects
  document.body.className = type; // change the background colors

  if (type === "home") {
    const icons = ["☀️", "☁️", "🌧️", "❄️", "⛅", "🌈", "⚡", "🌙"];
    icons.forEach((icon) => {
      const deco = document.createElement("div");
      deco.className = "deco";
      deco.textContent = icon;
      deco.style.left = Math.random() * 90 + "vw";
      deco.style.top = Math.random() * 85 + "vh";
      deco.style.fontSize = 30 + Math.random() * 40 + "px";
      deco.style.animationDuration = 3 + Math.random() * 3 + "s";
      effects.appendChild(deco);
    });
  }

  if (type === "rainy" || type === "stormy") {
    for (let i = 0; i < 100; i++) {
      const drop = document.createElement("div");
      drop.className = "drop";
      drop.style.left = Math.random() * 100 + "vw";
      drop.style.animationDuration = 0.5 + Math.random() * 0.5 + "s";
      drop.style.animationDelay = -Math.random() * 2 + "s";
      effects.appendChild(drop);
    }
  }

  if (type === "stormy") {
    const flash = document.createElement("div");
    flash.className = "flash";
    effects.appendChild(flash);
  }

  if (type === "snowy") {
    for (let i = 0; i < 60; i++) {
      const flake = document.createElement("div");
      flake.className = "flake";
      flake.textContent = "❄";
      flake.style.left = Math.random() * 100 + "vw";
      flake.style.fontSize = 10 + Math.random() * 20 + "px";
      flake.style.animationDuration = 5 + Math.random() * 5 + "s";
      flake.style.animationDelay = -Math.random() * 10 + "s";
      effects.appendChild(flake);
    }
  }

  if (type === "sunny") {
    const sun = document.createElement("div");
    sun.className = "sun";
    effects.appendChild(sun);
  }

  if (type === "cloudy" || type === "rainy" || type === "stormy") {
    for (let i = 0; i < 5; i++) {
      const cloud = document.createElement("div");
      cloud.className = "cloud";
      cloud.textContent = "☁️";
      cloud.style.top = Math.random() * 40 + "vh";
      cloud.style.animationDuration = 20 + Math.random() * 20 + "s";
      cloud.style.animationDelay = -Math.random() * 20 + "s";
      effects.appendChild(cloud);
    }
  }
}

// Search for a city and show its weather
async function getWeather(city) {
  welcome.style.display = "none"; // hide the home screen

  // Show a loading spinner while we wait
  result.innerHTML = `<div class="spinner"></div>`;
  forecast.innerHTML = "";

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
  const response = await fetch(url);
  const data = await response.json();

  if (!data.results) {
    result.innerHTML = `<p class="error">City not found 😕</p>`;
    return;
  }

  const place = data.results[0];
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;
  const weatherRes = await fetch(weatherUrl);
  const weather = await weatherRes.json();

  // Today's weather
  const now = getWeatherInfo(weather.current.weather_code);
  showEffects(now.type);

  result.innerHTML = `
    <div class="weather-card">
      <h2>${place.name}, ${place.country}</h2>
      <div class="big-icon">${now.icon}</div>
      <p class="temp">${Math.round(weather.current.temperature_2m)}°F</p>
      <p class="condition">${now.label}</p>
      <p class="wind">💨 ${weather.current.wind_speed_10m} mph</p>
    </div>
  `;

  // The 7-day forecast
  let days = "";
  weather.daily.time.forEach((date, i) => {
    const info = getWeatherInfo(weather.daily.weather_code[i]);
    const high = Math.round(weather.daily.temperature_2m_max[i]);
    const low = Math.round(weather.daily.temperature_2m_min[i]);
    const dayName =
      i === 0
        ? "Today"
        : new Date(date + "T00:00").toLocaleDateString("en-US", {
            weekday: "short",
          });

    days += `
      <div class="day" style="animation-delay: ${i * 0.1}s">
        <span class="day-name">${dayName}</span>
        <span class="day-icon">${info.icon}</span>
        <span class="day-temps">${high}° / <span class="low">${low}°</span></span>
      </div>
    `;
  });

  forecast.innerHTML = `<h3>7-Day Forecast</h3>${days}`;
}

// ---------- Home screen ----------

// Greeting that changes with the time of day
const hour = new Date().getHours();
let greeting = "Good evening 🌙";
if (hour < 12) greeting = "Good morning ☀️";
else if (hour < 18) greeting = "Good afternoon 🌤️";
document.getElementById("greeting").textContent = greeting;

// Today's date, like "Friday, December 18"
document.getElementById("date").textContent = new Date().toLocaleDateString(
  "en-US",
  {
    weekday: "long",
    month: "long",
    day: "numeric",
  },
);

// Search when you click the button...
button.addEventListener("click", () => getWeather(cityInput.value));

// ...or press Enter in the text box
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") getWeather(cityInput.value);
});

// Quick-pick city buttons
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    cityInput.value = chip.textContent;
    getWeather(chip.textContent);
  });
});

// Floating icons in the background when the page first loads
showEffects("home");
