
const mapSearchInput = document.getElementById("mapSearch"),
  searchBtn = document.getElementById("searchBtn"),
  resetMapBtn = document.getElementById("resetMap"),
  toggleGridBtn = document.getElementById("toggleGrid"),
  sfxToggleBtn = document.getElementById("sfxToggleBtn"),
  statusValue = document.querySelector(".info .status span:last-child"),
  coordsValue = document.querySelector(".info .coords span:last-child"),
  nodeValue = document.querySelector(".info .node-name span:last-child"),
  cyberModal = document.getElementById("cyberModal"),
  modalTitle = document.getElementById("modalTitle"),
  modalText = document.getElementById("modalText"),
  modalCloseBtn = document.getElementById("modalCloseBtn");

// MOTOR DE SONIDO SINTETIZADO ORIGINAL DE LA SUITE 
let sfxEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playArcadeSound(tipo) {
  if (!sfxEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const ahora = audioCtx.currentTime;

  if (tipo === "click") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, ahora);
    gain.gain.setValueAtTime(0.05, ahora);
    gain.gain.exponentialRampToValueAtTime(0.00001, ahora + 0.05);
    osc.start(ahora);
    osc.stop(ahora + 0.05);
  } else if (tipo === "scan") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(100, ahora);
    osc.frequency.linearRampToValueAtTime(500, ahora + 0.4);
    gain.gain.setValueAtTime(0.02, ahora);
    gain.gain.exponentialRampToValueAtTime(0.00001, ahora + 0.4);
    osc.start(ahora);
    osc.stop(ahora + 0.4);
  } else if (tipo === "alert") {
    osc.type = "square";
    osc.frequency.setValueAtTime(300, ahora);
    gain.gain.setValueAtTime(0.03, ahora);
    gain.gain.exponentialRampToValueAtTime(0.00001, ahora + 0.15);
    osc.start(ahora);
    osc.stop(ahora + 0.15);
  }
}

function toggleSFX() {
  sfxEnabled = !sfxEnabled;
  sfxToggleBtn.innerText = sfxEnabled ? "🔊 ON" : "🔇 OFF";
  sfxToggleBtn.classList.toggle("active", !sfxEnabled);
}

// PARTE 2 DE 4: VARIABLES GLOBALES Y DICCIONARIO BILINGÜE CON FILTRO HTML

// Variables de control de los objetos de Google Maps que mandaste
let mapInstance = null,
  activeMarker = null,
  infoWindowInstance = null,
  currentLang = "es",
  radarModeActive = false,
  modalCallback = null,
  mapOptions = null;

// Ubicación por defecto de la terminal de control (Chalco de Díaz Covarrubias, México Mi casa)
const DEFAULT_COORDS = { lat: 19.2624, lng: -98.8911 };

// DICCIONARIO DE TRADUCCIÓN CON EMOTICONO DE RADAR PROTEGIDO
const dictionary = {
  es: {
    title: '<span class="radar-icon">📡</span> Consola Guía',
    search_holder: "Buscar nodo o coordenadas...",
    btn_search: "Escanear",
    status: "🛰️ Satélite:",
    coords: "📍 Coordenadas:",
    node: "Sector:",
    btn_reset: "Reiniciar Enlace",
    btn_grid: "Modo Radar",
    btn_accept: "Aceptar",
    welcome_title: "ENLACE ESTABLECIDO",
    welcome_msg:
      "Conexión satelital vinculada mediante Google Mainframe. Consola Guía lista para rastreo.",
    not_found_title: "ERROR DE ESCANEO",
    not_found_msg:
      "No se encontró el sector o las coordenadas indicadas en la base de datos de red.",
    reset_title: "CONEXIÓN RESTABLECIDA",
    reset_msg: "Redireccionando antenas hacia el Nodo Central de operaciones.",
    radar_on: "Filtro táctico de pulso electromagnético activado.",
    radar_off: "Modo de visualización de terreno estandar reactivado.",
  },
  en: {
    title: '<span class="radar-icon">📡</span> Guide Console',
    search_holder: "Search node or coords...",
    btn_search: "Scan",
    status: "🛰️ Satellite:",
    coords: "📍 Coordinates:",
    node: "Sector:",
    btn_reset: "Reset Link",
    btn_grid: "Radar Mode",
    btn_accept: "Accept",
    welcome_title: "LINK ESTABLISHED",
    welcome_msg:
      "Satellite connection linked via Google Mainframe. Guide Console ready for tracking.",
    not_found_title: "SCAN FAILURE",
    not_found_msg:
      "Sector or tracking coordinates not found in the network mainframe.",
    reset_title: "LINK RESET",
    reset_msg: "Redirecting main satellite dish matrix back to Home Node.",
    radar_on: "Tactical electromagnetic pulse radar filter initialized.",
    radar_off: "Standard terrain visualization layer reactivated.",
  },
};


// PARTE 3 DE 4: INICIALIZACIÓN DE GOOGLE MAPS, MODALES Y TRADUCCIÓN INTERNA

function initialize() {
  document.getElementById("map").style.filter = "none";
  // Configuración de estilos Cyberpunk oscuros/dorados nativos para la API de Google Maps
  const cyberpunkStyle = [
    { elementType: "geometry", stylers: [{ color: "#1f2029" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#15161e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#ffc107" }] },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#0b0c10" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#2e303d" }],
    },
  ];

  mapOptions = {
    zoom: 12,
    center: new google.maps.LatLng(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng),
    mapTypeId: google.maps.MapTypeId.ROADMAP,
    minZoom: 2,
    styles: cyberpunkStyle,
    disableDefaultUI: true,
  };

  mapInstance = new google.maps.Map(document.getElementById("map"), mapOptions);
  infoWindowInstance = new google.maps.InfoWindow();

  activeMarker = new google.maps.Marker({
    position: mapOptions.center,
    map: mapInstance,
    title: "NODO_BASE_02 (CHALCO)",
  });

  activeMarker.addListener("click", function () {
    playArcadeSound("click");
    infoWindowInstance.setContent(
      `<div style="color:#15161e; font-family:monospace; font-weight:bold;">${activeMarker.getTitle()}</div>`,
    );
    infoWindowInstance.open(mapInstance, activeMarker);
  });

  google.maps.event.addDomListener(window, "resize", function () {
    mapInstance.setCenter(mapOptions.center);
  });

  // Lanzamiento del modal unificado
  openCyberModal(
    dictionary[currentLang].welcome_title,
    dictionary[currentLang].welcome_msg,
  );
}

function openCyberModal(title, text, callback = null) {
  playArcadeSound("alert");
  modalTitle.innerText = title;
  modalText.innerText = text;
  modalCallback = callback;
  cyberModal.classList.add("active");
}

modalCloseBtn.addEventListener("click", () => {
  cyberModal.classList.remove("active");
  if (modalCallback) {
    modalCallback();
  } else {
    mapSearchInput.focus();
  }
});

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.innerText.toLowerCase() === lang);
  });

  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate");
    if (dictionary[lang] && dictionary[lang][key]) {
      element.innerHTML = dictionary[lang][key]; 
    }
  });

  if (dictionary[lang] && dictionary[lang].search_holder) {
    mapSearchInput.setAttribute("placeholder", dictionary[lang].search_holder);
  }

  mapSearchInput.setAttribute("spellcheck", "false");
}


// PARTE 4 DE 4: MOTOR DE ESCANEO, RADAR Y LISTENERS

function scanNetworkNode() {
  const query = mapSearchInput.value.trim();
  if (!query) return;

  playArcadeSound("scan");

  statusValue.innerText = "SCANNING...";
  statusValue.style.color = "#ffc107";

  const host = "nominatim." + "openstreetmap." + "org";
  const path = "/search?format=json&q=";
  const url = "https://" + host + path + encodeURIComponent(query) + "&limit=1";

  fetch(url)
    .then((response) => response.json())
    .then((data) => {
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        const displayName = data[0].display_name.split(",")[0];

        const newLatLng = new google.maps.LatLng(lat, lon);
        mapInstance.setCenter(newLatLng);
        activeMarker.setPosition(newLatLng);
        activeMarker.setTitle(displayName.toUpperCase());

        infoWindowInstance.close();

        statusValue.innerText = "ONLINE";
        statusValue.style.color = "#ffc107";
        coordsValue.innerText = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        nodeValue.innerText = displayName.toUpperCase();
      } else {
        statusValue.innerText = "ONLINE";
        openCyberModal(
          dictionary[currentLang].not_found_title,
          dictionary[currentLang].not_found_msg,
        );
      }
    })
    .catch((error) => {
      statusValue.innerText = "ONLINE";
      console.error("Satellite uplink error:", error);
    });
}

function toggleRadarMatrix() {
  playArcadeSound("scan");
  radarModeActive = !radarModeActive;

  const mapElement = document.getElementById("map");
  if (mapElement) mapElement.style.filter = "none";

  // Estilo dorado/oscuro nítido por defecto
  const cyberpunkStyle = [
    { elementType: "geometry", stylers: [{ color: "#1f2029" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#15161e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#ffc107" }] },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#0b0c10" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#2e303d" }],
    },
  ];

  if (radarModeActive) {
    mapInstance.setOptions({ styles: [] });
    openCyberModal("MODO DIURNO / CLARO", dictionary[currentLang].radar_on);
  } else {
    mapInstance.setOptions({ styles: cyberpunkStyle });
    openCyberModal("MODO NOCTURNO", dictionary[currentLang].radar_off);
  }
}

function resetSatelliteLink() {
  playArcadeSound("click"); 
  mapSearchInput.value = "";

  const defaultLatLng = new google.maps.LatLng(
    DEFAULT_COORDS.lat,
    DEFAULT_COORDS.lng,
  );
  mapInstance.setCenter(defaultLatLng);
  activeMarker.setPosition(defaultLatLng);
  activeMarker.setTitle("NODO_BASE_02 (CHALCO)");
  infoWindowInstance.close();

  coordsValue.innerText = `${DEFAULT_COORDS.lat.toFixed(4)}, ${DEFAULT_COORDS.lng.toFixed(4)}`;
  nodeValue.innerText = "NODO_BASE_02";

  openCyberModal(
    dictionary[currentLang].reset_title,
    dictionary[currentLang].reset_msg,
  );
}

// --- LISTENERS DE CONTROL DE TECLADO ---
searchBtn.addEventListener("click", scanNetworkNode);
resetMapBtn.addEventListener("click", resetSatelliteLink);
toggleGridBtn.addEventListener("click", toggleRadarMatrix);

mapSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    scanNetworkNode();
  }
});

// Inicialización oficial de tu mapa utilizando el listener del script original de Google Maps

const MI_API_KEY = "AIzaSyBJdvBuAUQ6a5eblTOkmGuZaba0PKcHxPI";
const dominio = "maps." + "googleapis." + "com";
const ruta = "/maps/api/js?key=";

const mapScript = document.createElement("script");
mapScript.src =
  "https://" + dominio + ruta + MI_API_KEY + "&callback=initialize";
mapScript.async = true;
mapScript.defer = true;
document.body.appendChild(mapScript);
