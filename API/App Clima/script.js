const container = document.querySelector(".container");
const search = document.querySelector(".search-box button");
const cityInput = document.querySelector(".search-box input");
const weatherBox = document.querySelector(".weather-box");
const weatherDetails = document.querySelector(".weather-details");
const error404 = document.querySelector(".not-found");

search.addEventListener("click", () => {
  // 🔑 PEGA AQUÍ DENTRO DE LAS COMILLAS TU CLAVE DE "wapp"
  const APIKey = "975c9075104167ef06fa48181a0ba178";
  const city = cityInput.value.trim();

  if (city === "") return;

  // 🌟 TU RUTA ORIGINAL EXACTA Y COMPLETA
  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=es&appid=${APIKey}`,
  )
    .then((response) => response.json())
    .then((json) => {
      if (json.cod == 404 || json.cod == 401) {
        container.style.height = "400px";
        weatherBox.style.display = "none";
        weatherDetails.style.display = "none";
        error404.style.display = "block";
        error404.classList.add("fadeIn");
        return;
      }

      error404.style.display = "none";
      error404.classList.remove("fadeIn");

      const image = document.querySelector(".weather-box img");
      const temperature = document.querySelector(".weather-box .temperature");
      const description = document.querySelector(".weather-box .description");
      const humidity = document.querySelector(
        ".weather-details .humidity span",
      );
      const wind = document.querySelector(".weather-details .wind span");

      switch (json.weather[0].main) {
        case "Clear":
          image.src = "img/clear.png";
          break;
        case "Rain":
          image.src = "img/rain.png";
          break;
        case "Snow":
          image.src = "img/snow.png";
          break;
        case "Clouds":
          image.src = "img/cloud.png";
          break;
        case "Haze":
        case "Mist":
          image.src = "img/mist.png";
          break;
        default:
          image.src = "img/cloud.png";
      }

      temperature.innerHTML = `${parseInt(json.main.temp)}<span>°C</span>`;
      description.innerHTML = `${json.weather[0].description}`;
      humidity.innerHTML = `${json.main.humidity}%`;
      wind.innerHTML = `${parseInt(json.wind.speed)}Km/h`;

      weatherBox.style.display = "block";
      weatherDetails.style.display = "flex";
      weatherBox.classList.add("fadeIn");
      weatherDetails.classList.add("fadeIn");
      container.style.height = "590px";
    })
    .catch((err) => {
      console.error("Error al conectar con el satélite:", err);
    });
});

// Controlador para buscar al presionar Enter
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    search.click();
  }
});
