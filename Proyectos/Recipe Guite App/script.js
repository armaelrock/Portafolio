const resultContainer = document.getElementById("result");
const recipeSelect = document.getElementById("recipe-select");
const recipeTitleDisplay = document.getElementById("recipe-title-display");
const sfxToggle = document.getElementById("sfx-toggle");

// Nuevas referencias para el motor bilingüe automático
const btnLang = document.getElementById("btn-lang");
const lblSelect = document.getElementById("lbl-select");
const systemStatus = document.getElementById("system-status");

let sfxEnabled = true;
let currentTab = "info";
let recetaActiva = null;
let idiomaActual = "es"; // Idioma por defecto en la consola

// Estructura de traducciones estáticas para la interfaz arcade
const textosInterfaz = {
  es: {
    marquesina: "CONSOLA DE RECETAS / SNACKS GAMER",
    btnLang: "🌐 ESP",
    lblSelect: "SELECCIONAR ITEM: ",
    statusSinc: "🤖 [SISTEMA]: Datos sincronizados al 100%",
    statusTrad: "⚡ [SISTEMA]: Traduciendo receta con API...",
    statusError: "❌ [SISTEMA]: Error de red. Usando copia local.",
    tabPortada: "📁 PORTADA",
    tabMateriales: "🛠️ MATERIALES",
    tabCrafteo: "📜 CRAFTEO",
    cat: "📦 CATEGORÍA: ",
    req: "🎮 REQUISITO: ",
    tituloMat: "🛠️ MATERIALES REQUERIDOS (INGREDIENTES):",
    tituloCraft: "📜 GUÍA DE CRAFTEO (PREPARACIÓN):",
  },
  en: {
    marquesina: "RECIPE CONSOLE / GAMER SNACKS",
    btnLang: "🌐 ENG",
    lblSelect: "SELECT ITEM: ",
    statusSinc: "🤖 [SYSTEM]: Data synchronized 100%",
    statusTrad: "⚡ [SYSTEM]: Translating recipe via API...",
    statusError: "❌ [SYSTEM]: Network error. Using local copy.",
    tabPortada: "📁 COVER",
    tabMateriales: "🛠️ MATERIALS",
    tabCrafteo: "📜 CRAFTING",
    cat: "📦 CATEGORY: ",
    req: "🎮 REQUIREMENT: ",
    tituloMat: "🛠️ REQUIRED MATERIALS (INGREDIENTS):",
    tituloCraft: "📜 CRAFTING GUIDE (PREPARATION):",
  },
};

// MOTOR DE SONIDO SINTETIZADO MI SELLO 
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playArcadeSound(tipo) {
  if (!sfxEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const ahora = audioCtx.currentTime;

  if (tipo === "success") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ahora);
    osc.frequency.setValueAtTime(880, ahora + 0.08);
    gain.gain.setValueAtTime(0.12, ahora);
    gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.2);
    osc.start(ahora);
    osc.stop(ahora + 0.2);
  } else if (tipo === "click") {
    osc.type = "square";
    osc.frequency.setValueAtTime(600, ahora);
    gain.gain.setValueAtTime(0.03, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.04);
    osc.start(ahora);
    osc.stop(ahora + 0.04);
  }
}

// MOTOR ASÍNCRONO DE TRADUCCIÓN AUTOMÁTICA EN VIVO 
async function traducirTexto(textoOriginal) {
  if (!textoOriginal || textoOriginal.trim() === "") return "";

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textoOriginal)}&langpair=es|en`;

  try {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (datos.responseData && datos.responseData.translatedText) {
      return datos.responseData.translatedText;
    }
    return textoOriginal;
  } catch (error) {
    console.error("Fallo de conexión con MyMemory API:", error);
    if (systemStatus)
      systemStatus.textContent = textosInterfaz[idiomaActual].statusError;
    return textoOriginal; 
  }
}

// Control manual de encendido/apagado de SFX
sfxToggle.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxToggle.textContent = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
  sfxToggle.classList.toggle("off", !sfxEnabled);
  if (sfxEnabled) playArcadeSound("click");
});


window.addEventListener("DOMContentLoaded", () => {
  actualizarRecetaActiva();
});


recipeSelect.addEventListener("change", () => {
  playArcadeSound("success");
  actualizarRecetaActiva();
});


if (btnLang) {
  btnLang.addEventListener("click", async () => {
    playArcadeSound("click");
    idiomaActual = idiomaActual === "es" ? "en" : "es";
    btnLang.classList.toggle("activo-en", idiomaActual === "en");
    await actualizarRecetaActiva();
  });
}

// Escuchadores de las pestañas superiores arcade
document.querySelectorAll(".tab-menu .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    playArcadeSound("click");
    document
      .querySelectorAll(".tab-menu .tab-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.id === "tab-info") currentTab = "info";
    if (btn.id === "tab-materiales") currentTab = "materiales";
    if (btn.id === "tab-crafteo") currentTab = "crafteo";

    renderConsolaGamer();
  });
});

// FUNCIÓN GLOBAL DE TRADUCCIÓN OPERATIVA Y ASÍNCROMA REAL
async function actualizarRecetaActiva() {
  const id = recipeSelect.value;

  const recetaBase =
    inventarioRecetasGamer[id] || Object.values(inventarioRecetasGamer)[id - 1];
  if (!recetaBase) return;

  const ui = textosInterfaz[idiomaActual];

  // 1. TRADUCIR EL ENCABEZADO PRINCIPAL (El letrero de arriba que faltaba)
  const logoMarquesina = document.querySelector(".console-title");
  if (logoMarquesina) logoMarquesina.textContent = ui.marquesina;

  // 2. Traducir textos fijos de controles
  if (btnLang) btnLang.textContent = ui.btnLang;
  if (lblSelect) lblSelect.textContent = ui.lblSelect;

  const tInfo = document.getElementById("tab-info");
  const tMat = document.getElementById("tab-materiales");
  const tCraft = document.getElementById("tab-crafteo");
  if (tInfo) tInfo.textContent = ui.tabPortada;
  if (tMat) tMat.textContent = ui.tabMateriales;
  if (tCraft) tCraft.textContent = ui.tabCrafteo;

  const leftPoster = document.getElementById("console-left-poster");
  if (leftPoster) {
    leftPoster.src = recetaBase.image || recetaBase.imagen || "";
    leftPoster.alt = recetaBase.titulo || "Gamer Snack";
  }

  // 3. PROCESAR TRADUCCIÓN DINÁMICA DE LA RECETA EXTERNA
  if (idiomaActual === "en") {
    if (systemStatus) systemStatus.textContent = ui.statusTrad;
    if (resultContainer) resultContainer.classList.add("cargando-traduccion");

    const tituloOriginal = recetaBase.titulo || recetaBase.title || "";
    const fraseOriginal =
      recetaBase.fraseAsistente ||
      recetaBase.frase ||
      recetaBase.descripcion ||
      "";
    const tipoOriginal = recetaBase.tipo || recetaBase.categoria || "";
    const difOriginal = recetaBase.dificultad || recetaBase.requisito || "";
    const instruccionesOriginales =
      recetaBase.instrucciones ||
      recetaBase.preparacion ||
      recetaBase.crafteo ||
      "";
    const ingredientesOriginales =
      recetaBase.ingredientes || recetaBase.materiales || [];

    // A esperar las respuestas reales de internet
    const tituloTraducido = await traducirTexto(tituloOriginal);
    const fraseTraducida = await traducirTexto(fraseOriginal);
    const tipoTraducido = await traducirTexto(tipoOriginal);
    const difTraducida = await traducirTexto(difOriginal);
    const instruccionesTraducidas = await traducirTexto(
      instruccionesOriginales,
    );

    const ingredientesTraducidos = [];
    for (const ing of ingredientesOriginales) {
      const ingTrad = await traducirTexto(ing);
      ingredientesTraducidos.push(ingTrad);
    }

    // TODAS las llamadas asíncronas
    recetaActiva = {
      titulo: tituloTraducido,
      fraseAsistente: fraseTraducida,
      tipo: tipoTraducido,
      dificultad: difTraducida,
      ingredientes: ingredientesTraducidos,
      instrucciones: instruccionesTraducidas,
    };

    if (systemStatus) systemStatus.textContent = ui.statusSinc;
    if (resultContainer)
      resultContainer.classList.remove("cargando-traduccion");
  } else {
    // Modo nativo en español
    recetaActiva = {
      titulo: recetaBase.titulo || recetaBase.title || "",
      fraseAsistente:
        recetaBase.fraseAsistente ||
        recetaBase.frase ||
        recetaBase.descripcion ||
        "",
      tipo: recetaBase.tipo || recetaBase.categoria || "",
      dificultad: recetaBase.dificultad || recetaBase.requisito || "",
      ingredientes: recetaBase.ingredientes || recetaBase.materiales || [],
      instrucciones:
        recetaBase.instrucciones ||
        recetaBase.preparacion ||
        recetaBase.crafteo ||
        "",
    };
    if (systemStatus) systemStatus.textContent = ui.statusSinc;
  }

  if (recipeTitleDisplay) recipeTitleDisplay.textContent = recetaActiva.titulo;
  renderConsolaGamer();
}


function renderConsolaGamer() {
  if (!recetaActiva) return;
  const ui = textosInterfaz[idiomaActual];

  // PESTAÑA 1: PORTADA
  if (currentTab === "info") {
    resultContainer.innerHTML = `
      <div class="appbro-bubble">
        <p>${recetaActiva.fraseAsistente}</p>
      </div>
      <div class="recipe-info-clean" style="margin-top: 30px; text-align: center;">
        <h2 style="font-size: 2rem; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
          ${recetaActiva.titulo}
        </h2>
        <div class="recipe-meta" style="color: #7d7d8a; font-size: 1.1rem; margin-top: 15px;">
          <span>${ui.cat}${recetaActiva.tipo.toUpperCase()}</span>
          <span> • </span>
          <span>${ui.req}${recetaActiva.dificultad.toUpperCase()}</span>
        </div>
      </div>
    `;
  }

  // PESTAÑA 2: MATERIALES REQUERIDOS
  else if (currentTab === "materiales") {
    const ingredientsHtml = recetaActiva.ingredientes
      .map((ing) => `<li>• ${ing}</li>`)
      .join("");
    resultContainer.innerHTML = `
      <div class="section-title">${ui.tituloMat}</div>
      <ul class="ingredients-list" style="margin-top: 15px;">
        ${ingredientsHtml}
      </ul>
    `;
  }

  // PESTAÑA 3: GUÍA DE CRAFTEO
  else if (currentTab === "crafteo") {
    resultContainer.innerHTML = `
      <div class="section-title">${ui.tituloCraft}</div>
      <p class="section-content" style="margin-top: 15px; text-align: justify; line-height: 1.6;">
        ${recetaActiva.instrucciones}
      </p>
    `;
  }
}

//  CONTROL DEL MONITOR IZQUIERDO FLOATING
const sidebar = document.querySelector(".sidebar-imagen");

if (sidebar) {
  let resizer = sidebar.querySelector(".resizer-esquina");
  if (!resizer) {
    resizer = document.createElement("div");
    resizer.className = "resizer-esquina";
    sidebar.appendChild(resizer);
  }

  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  sidebar.addEventListener("mousedown", (e) => {
    if (e.target === resizer) return;

    const rect = sidebar.getBoundingClientRect();

    sidebar.style.position = "fixed";
    sidebar.style.left = `${rect.left}px`;
    sidebar.style.top = `${rect.top}px`;
    sidebar.style.margin = "0";

    isDragging = true;
    sidebar.style.cursor = "grabbing";

    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    if (typeof playArcadeSound === "function") playArcadeSound("click");
  });

  let isResizing = false;
  let initialWidth, initialHeight;
  let startX, startY;

  resizer.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    isResizing = true;

    initialWidth = sidebar.offsetWidth;
    initialHeight = sidebar.offsetHeight;
    startX = e.clientX;
    startY = e.clientY;
  });

  document.addEventListener("mousemove", (e) => {
    if (isDragging) {
      sidebar.style.left = `${e.clientX - offsetX}px`;
      sidebar.style.top = `${e.clientY - offsetY}px`;
    }

    if (isResizing) {
      const dw = e.clientX - startX;
      const dy = e.clientY - startY;

      const nuevoAncho = Math.max(180, initialWidth + dw);
      const nuevoAlto = Math.max(220, initialHeight + dy);

      sidebar.style.width = `${nuevoAncho}px`;
      sidebar.style.height = `${nuevoAlto}px`;

      const imagenInterna = document.getElementById("console-left-poster");
      if (imagenInterna) {
        imagenInterna.style.height = `${nuevoAlto - 40}px`;
      }
    }
  });

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      sidebar.style.cursor = "grab";
    }
    if (isResizing) {
      isResizing = false;
    }
  });
}
