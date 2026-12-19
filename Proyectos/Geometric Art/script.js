const btn = document.getElementById("btn");
const downloadBtn = document.getElementById("download-btn");
const sfxBtn = document.getElementById("sfx-btn");
const paletteBtns = document.querySelectorAll(".palette-btn");
const boxes = document.querySelectorAll(".container div");

const langBtn = document.getElementById("lang-btn");
const langText = document.getElementById("lang-text");
const sfxText = document.getElementById("sfx-text");

let currentLang = "es";
let currentPalette = "console";
let sfxEnabled = true;

const shapes = [
  "quad-circle-1",
  "quad-circle-2",
  "quad-circle-3",
  "quad-circle-4",
  "triangle-1",
  "triangle-2",
  "triangle-3",
  "triangle-4",
  "circle",
];

// Paletas disponibles
const palettes = {
  console: ["#facc15", "#38bdf8", "#fb923c", "#2dd4bf", "#334155"],
  arcade: ["#ff0055", "#00f0ff", "#ffe600", "#8a2be2", "#00ff66"],
  gameboy: ["#9bbc0f", "#8bac0f", "#306230", "#0f380f"],
  sunset: ["#f43f5e", "#fb923c", "#facc15", "#a855f7", "#1e293b"],
};

// Diccionario de idiomas estilo módulo de conversión
const translations = {
  es: {
    title: "17 Arte Geométrico",
    "main-title": "Arte Geométrico",
    "lang-toggle": "IDIOMA: ESP",
    "sound-on": "SFX: ON",
    "sound-off": "SFX: OFF",
    "pal-console": "Consola",
    "pal-arcade": "Arcade",
    "pal-gameboy": "GameBoy",
    "pal-sunset": "Atardecer",
    "btn-generate": "Generar Arte",
  },
  en: {
    title: "17 Geometric Art",
    "main-title": "Geometric Art",
    "lang-toggle": "LANGUAGE: ENG",
    "sound-on": "SFX: ON",
    "sound-off": "SFX: OFF",
    "pal-console": "Console",
    "pal-arcade": "Arcade",
    "pal-gameboy": "GameBoy",
    "pal-sunset": "Sunset",
    "btn-generate": "Generate",
  },
};
// --- FUNCIÓN DE TRADUCCIÓN ---
function toggleLanguage() {
  currentLang = currentLang === "es" ? "en" : "es";
  document.documentElement.lang = currentLang;

  // Traducir los botones y títulos estructurados mediante data-translate
  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate");
    if (translations[currentLang][key]) {
      if (key === "title") {
        document.title = translations[currentLang][key];
      } else {
        element.textContent = translations[currentLang][key];
      }
    }
  });

  // Traducir los textos internos que cambian dinámicamente
  langText.textContent = translations[currentLang]["lang-toggle"];
  sfxText.textContent = sfxEnabled
    ? translations[currentLang]["sound-on"]
    : translations[currentLang]["sound-off"];
}

// Asignar el listener al botón de idiomas
langBtn.addEventListener("click", () => {
  toggleLanguage();
  playArcadeSound("blip");
});

// --- MOTOR DE SONIDO ARCADE (Sintetizador Web Audio API) MI SELLO ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playArcadeSound(type) {
  if (!sfxEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === "generate") {
    osc.type = "square";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.setValueAtTime(480, now + 0.06);
    osc.frequency.setValueAtTime(640, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === "blip") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === "download") {
    osc.type = "square";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554, now + 0.08);
    osc.frequency.setValueAtTime(659, now + 0.16);
    osc.frequency.setValueAtTime(880, now + 0.24);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}
// --- GENERADOR DE PATRONES ---
let generatePattern = (playSound = true) => {
  if (playSound) playArcadeSound("generate");
  const activeColors = palettes[currentPalette];

  boxes.forEach((box) => {
    box.className = "";
    let i = Math.floor(Math.random() * shapes.length);
    let j = Math.floor(Math.random() * activeColors.length);
    box.classList.add(shapes[i]);
    box.style.backgroundColor = activeColors[j];
  });
};

// Clic en cuadro individual
boxes.forEach((box) => {
  box.addEventListener("click", () => {
    playArcadeSound("blip");
    const activeColors = palettes[currentPalette];
    box.className = "";
    let i = Math.floor(Math.random() * shapes.length);
    let j = Math.floor(Math.random() * activeColors.length);
    box.classList.add(shapes[i]);
    box.style.backgroundColor = activeColors[j];
  });
});

// Cambio de paleta
paletteBtns.forEach((pBtn) => {
  pBtn.addEventListener("click", () => {
    paletteBtns.forEach((b) => b.classList.remove("active"));
    pBtn.classList.add("active");
    currentPalette = pBtn.dataset.palette;
    generatePattern(true);
  });
});

// --- EXPORTAR A PNG EN ALTA RESOLUCIÓN ---
downloadBtn.addEventListener("click", () => {
  playArcadeSound("download");

  const cols = 6;
  const rows = 5;
  const cellSize = 180;
  const gap = 20;
  const padding = 30;

  const canvas = document.createElement("canvas");
  canvas.width = cols * cellSize + (cols - 1) * gap + padding * 2;
  canvas.height = rows * cellSize + (rows - 1) * gap + padding * 2;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#121316";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  boxes.forEach((box, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = padding + col * (cellSize + gap);
    const y = padding + row * (cellSize + gap);
    const shape = box.className;

    ctx.fillStyle = box.style.backgroundColor;
    ctx.beginPath();

    if (shape === "circle") {
      ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize / 2, 0, Math.PI * 2);
    } else if (shape === "quad-circle-1") {
      ctx.moveTo(x, y);
      ctx.arc(x, y, cellSize, 0, Math.PI / 2);
    } else if (shape === "quad-circle-2") {
      ctx.moveTo(x + cellSize, y);
      ctx.arc(x + cellSize, y, cellSize, Math.PI / 2, Math.PI);
    } else if (shape === "quad-circle-3") {
      ctx.moveTo(x + cellSize, y + cellSize);
      ctx.arc(x + cellSize, y + cellSize, cellSize, Math.PI, Math.PI * 1.5);
    } else if (shape === "quad-circle-4") {
      ctx.moveTo(x, y + cellSize);
      ctx.arc(x, y + cellSize, cellSize, Math.PI * 1.5, Math.PI * 2);
    } else if (shape === "triangle-1") {
      ctx.moveTo(x, y);
      ctx.lineTo(x + cellSize, y);
      ctx.lineTo(x, y + cellSize);
    } else if (shape === "triangle-2") {
      ctx.moveTo(x, y);
      ctx.lineTo(x + cellSize, y);
      ctx.lineTo(x + cellSize, y + cellSize);
    } else if (shape === "triangle-3") {
      ctx.moveTo(x + cellSize, y);
      ctx.lineTo(x + cellSize, y + cellSize);
      ctx.lineTo(x, y + cellSize);
    } else if (shape === "triangle-4") {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + cellSize);
      ctx.lineTo(x + cellSize, y + cellSize);
    }

    ctx.closePath();
    ctx.fill();
  });

  const link = document.createElement("a");
  link.download = `geometric-art-${currentPalette}-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// Control SFX
sfxBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxText.textContent = sfxEnabled
    ? translations[currentLang]["sound-on"]
    : translations[currentLang]["sound-off"];
  sfxBtn.classList.toggle("off", !sfxEnabled);
  if (sfxEnabled) playArcadeSound("blip");
});

btn.addEventListener("click", () => generatePattern(true));

// DISPARADOR DE CARGA INICIAL
window.addEventListener("load", () => {
  generatePattern(false);
  document.documentElement.lang = currentLang;
  langText.textContent = translations[currentLang]["lang-toggle"];
  sfxText.textContent = translations[currentLang]["sound-on"];
});
