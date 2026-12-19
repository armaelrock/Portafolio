// CONFIGURACIÓN E IMPORTACIONES
import { API_HOST, API_KEY, BASE_PATH_IMG } from "./config.js";

// ESTADO GLOBAL DE LA CONSOLA (Tus variables)
let sfxEnabled = true;
let audioCtx = null;
let currentLang = "es-MX"; // Arranca en español por defecto

// Extraer el ID de la película de la URL de forma nativa
const urlParams = new URLSearchParams(window.location.search);
const movieId = urlParams.get("id");

// Disparo inicial automático
if (movieId) {
  cargarDatosMisionGamer(movieId);
} else {
  console.log("ID de película no encontrado en la URL.");
}

// --- 🔊 MI MOTOR DE SONIDO
function playArcadeSound(tipo) {
  if (!sfxEnabled) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = "square";

  if (tipo === "click") {
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  } else if (tipo === "success") {

    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.08);
    osc.frequency.setValueAtTime(900, audioCtx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
  }
}

// ENLACE EN PARALELO SIMULTÁNEO DE ALTA VELOCIDAD COMPLETO
async function cargarDatosMisionGamer(id) {
  const statusLog = document.getElementById("peli-status");
  if (statusLog) {
    statusLog.innerText =
      currentLang === "es-MX"
        ? "[SISTEMA]: Sincronizando Lore y Video..."
        : "[SYSTEM]: Syncing Lore and Video...";
  }

  const urlDetalles = `${API_HOST}/movie/${id}?api_key=${API_KEY}&language=${currentLang}`;
  const urlVideos = `${API_HOST}/movie/${id}/videos?api_key=${API_KEY}&language=${currentLang}`;

  try {
    // ambas peticiones al internet al mismo tiempo en paralelo
    const [respuestaDetalles, respuestaVideos] = await Promise.all([
      fetch(urlDetalles),
      fetch(urlVideos),
    ]);

    const [peli, datosVideos] = await Promise.all([
      respuestaDetalles.json(),
      respuestaVideos.json(),
    ]);

    // 1. INYECTAR TÍTULO PRINCIPAL
    const peliTitulo = document.getElementById("peli-titulo");
    if (peliTitulo) peliTitulo.innerText = peli.title.toUpperCase();

    // 2. INYECTAR LA PORTADA FLOTANTE DE LA IZQUIERDA
    const posterImg = document.getElementById("peli-poster");
    if (posterImg && peli.poster_path) {
      posterImg.src = `${BASE_PATH_IMG}/w500${peli.poster_path}`;
      posterImg.alt = peli.title;
    }

    // 3. INYECTAR LA SINOPSIS (Panel de SINOPSIS)
    const peliSinopsis = document.getElementById("peli-sinopsis");
    if (peliSinopsis) {
      peliSinopsis.innerText =
        peli.overview ||
        (currentLang === "es-MX"
          ? "[SISTEMA]: Información de misión clasificada."
          : "[SYSTEM]: Mission briefing classified.");
    }

    // 4. INYECTAR LAS ESPECIFICACIONES TÉCNICAS TRADUCIDAS (Panel de REPARTO)
    const listaReparto = document.getElementById("lista-reparto");
    if (listaReparto) {
      const labelDuracion = currentLang === "es-MX" ? "DURACIÓN" : "RUNTIME";
      const labelLanzamiento =
        currentLang === "es-MX" ? "LANZAMIENTO" : "RELEASE DATE";
      const labelClasif =
        currentLang === "es-MX" ? "CLASIFICACIÓN" : "REQUIREMENT";
      const labelNivel = peli.adult
        ? "HARDCORE (R)"
        : currentLang === "es-MX"
          ? "TODO PÚBLICO (G)"
          : "ALL AUDIENCES (G)";

      listaReparto.innerHTML = `
        <li>🔶 ${labelDuracion}: ${peli.runtime ? peli.runtime + " MINUTOS" : "---"}</li>
        <li>🔶 ${labelLanzamiento}: ${peli.release_date || "---"}</li>
        <li>🔶 ${labelClasif}: ${labelNivel}</li>
      `;
    }

    // 5. ACTUALIZAR LOS BADGES DEL FONDO DE LA PANTALLA
    const peliCategoria = document.getElementById("peli-categoria");
    if (peliCategoria) {
      peliCategoria.innerText = `${currentLang === "es-MX" ? "CATEGORÍA" : "CATEGORY"}: ${peli.genres && peli.genres[0] ? peli.genres[0].name.toUpperCase() : "---"}`;
    }

    const peliRequisito = document.getElementById("peli-requisito");
    if (peliRequisito) {
      const labelReq = currentLang === "es-MX" ? "REQUISITO" : "REQUIREMENT";
      const nivelReq = peli.adult
        ? "HARDCORE (R)"
        : currentLang === "es-MX"
          ? "TODO PÚBLICO (G)"
          : "ALL AUDIENCES (G)";
      peliRequisito.innerText = `${labelReq}: ${nivelReq}`;
    }

    // 6. PROCESAR E INYECTAR EL VIDEO (TURBO DETECTOR SEGURO)
    const videoContainer = document.getElementById("videoContainer");
    if (videoContainer) {
      videoContainer.innerHTML = ""; 
      let trailer = null;

      if (datosVideos.results && datosVideos.results.length > 0) {
        trailer = datosVideos.results.find(
          (v) => v.type === "Trailer" && v.site === "YouTube",
        );
        if (!trailer)
          trailer = datosVideos.results.find((v) => v.site === "YouTube");
        if (!trailer) trailer = datosVideos.results[0];
      }

      if (trailer && trailer.key) {
        makeVideo(trailer.key);
      } else {
        videoContainer.innerHTML = `
          <div class="flex flex-col justify-center items-center h-44 text-center p-4">
            <span class="text-xs text-[#8b949e] font-mono">${currentLang === "es-MX" ? "[SISTEMA]: VIDEO NO ENCONTRADO." : "[SYSTEM]: MEDIA FILE NOT FOUND."}</span>
          </div>`;
      }
    }

    // 7. TRADUCCIÓN INTERACTIVA DE LOS BOTONES DE LAS PESTAÑAS (FIJA DE SELECCIÓN)
    const btnReparto = document.getElementById("tab-reparto");
    const btnTrailer = document.getElementById("tab-trailer");
    const btnSinopsis = document.getElementById("tab-sinopsis");

    if (btnReparto && btnTrailer && btnSinopsis) {
      if (currentLang === "en-US") {
        btnReparto.innerText = "🛠️ SPECIFICATIONS";
        btnSinopsis.innerText = "📜 SUMMARY";
        btnTrailer.innerText = "🎬 TRAILER";
      } else {
        btnReparto.innerText = "🛠️ FICHA TECNICA";
        btnSinopsis.innerText = "📜 SINOPSIS";
        btnTrailer.innerText = "🎬 TRAILER";
      }
    }

    // Reporte de sincronización exitosa en pantalla
    if (statusLog) {
      statusLog.innerText =
        currentLang === "es-MX"
          ? "[SISTEMA]: Datos sincronizados al 100%"
          : "[SYSTEM]: Data synced 100%";
    }
  } catch (error) {
    console.error("Fallo crítico en la matriz de la consola:", error);
    if (statusLog) {
      statusLog.innerText =
        currentLang === "es-MX"
          ? "[SISTEMA]: ERROR_CRITICO_DE_CONEXION"
          : "[SYSTEM]: CRITICAL_CONNECTION_ERROR";
    }
  }
}

// FUNCIÓN RENDERIZADORA CORREGIDA
function makeVideo(video) {
  const id = video;
  const videoContainer = document.getElementById("videoContainer");
  if (!videoContainer) return;

  const iframe = document.createElement("iframe");
  iframe.className = "absolute top-0 left-0 w-full h-full rounded";
  iframe.src = `https://www.youtube.com/embed/${id}?controls=1&rel=0&vq=hd1080`;
  iframe.title = "Video de YouTube";
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowfullscreen = true;
  iframe.style.border = "1px solid rgba(243, 156, 18, 0.3)";

  videoContainer.innerHTML = "";
  videoContainer.appendChild(iframe);
}

// CONTROLADORES INTERACTIVOS ADAPTADOS AL PATIO GLOBAL (HTML) 


window.toggleIdioma = function () {
  playArcadeSound("click");
  const btnLang = document.getElementById("btn-lang");

  if (currentLang === "es-MX") {
    currentLang = "en-US";
    if (btnLang) btnLang.innerText = "LANG: EN";
  } else {
    currentLang = "es-MX";
    if (btnLang) btnLang.innerText = "LANG: ES";
  }

  if (movieId) {
    cargarDatosMisionGamer(movieId);
  }
};


window.toggleSFX = function () {
  sfxEnabled = !sfxEnabled;
  const sfxToggleBtn = document.querySelector(".sfx-toggle");
  if (sfxToggleBtn) {
    sfxToggleBtn.innerText = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
  }
  playArcadeSound("click");
};

window.cambiarPestaña = function (nombrePestaña) {
  playArcadeSound("click");
  const botones = document.querySelectorAll(".tab-btn");
  botones.forEach((btn) => btn.classList.remove("active"));

  const botonActivo = document.getElementById(`tab-${nombrePestaña}`);
  if (botonActivo) botonActivo.className = "tab-btn active flex-1";

  const paneles = document.querySelectorAll(".tab-content-panel");
  paneles.forEach((panel) => panel.classList.remove("active"));

  const panelActivo = document.getElementById(`content-${nombrePestaña}`);
  if (panelActivo) panelActivo.className = "tab-content-panel active";
};

window.abrirModalPoster = function () {
  playArcadeSound("success");
  const modal = document.getElementById("poster-modal");
  const posterOriginal = document.getElementById("peli-poster");
  const posterAmpliado = document.getElementById("poster-ampliado");

  if (modal && posterOriginal && posterAmpliado) {
    posterAmpliado.src = posterOriginal.src;
    modal.style.display = "flex";
  }
};

window.cerrarModalPoster = function () {
  playArcadeSound("click");
  const modal = document.getElementById("poster-modal");
  if (modal) modal.style.display = "none";
};

// CONTROLADOR RETRO DE LA FLECHA DE RETORNO (GLOBAL) 
window.goBack = function () {

  if (typeof playArcadeSound === "function") {
    playArcadeSound("click");
  }

  window.history.back();
};
