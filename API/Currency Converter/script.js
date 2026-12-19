// Motor de 8 bits Mi Sello
let sfxEnabled = true;
let audioCtx = null;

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
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } else if (tipo === "success") {
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.08);
    osc.frequency.setValueAtTime(900, audioCtx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
  }
}

// ----------------------------------------------------------------------

const monedaEl_one = document.getElementById("moneda-uno");
const monedaEl_two = document.getElementById("moneda-dos");
const cantidadEl_one = document.getElementById("cantidad-uno");
const cantidadEl_two = document.getElementById("cantidad-dos");
const cambioEl = document.getElementById("cambio");
const tazaEl = document.getElementById("taza");
const btnExecute = document.getElementById("btn-execute");
const soundBtn = document.getElementById("btn-sound");
const langBtn = document.getElementById("btn-lang");

const tituloApp = document.getElementById("titulo-app");
const lblAmount = document.getElementById("lbl-amount");
const lblFrom = document.getElementById("lbl-from");
const lblTo = document.getElementById("lbl-to");

const imgUno = document.getElementById("img-uno");
const imgDos = document.getElementById("img-dos");

const excepcionesBanderas = {
  EUR: "fr",
  ANG: "cw",
  XAF: "cm",
  XCD: "ag",
  XOF: "ci",
  XPF: "pf",
};

// CONTENEDOR MULTI-IDIOMA RETRO
let currentLang = "ESP";
const textos = {
  ESP: {
    titulo: "Módulo de Conversión",
    cantidad: "Cantidad",
    de: "De",
    a: "A",
    botón: "Obtener Tipo de Cambio",
    listo: "[SISTEMA LISTO] Presiona el botón para sincronizar.",
    conectando: "[CONECTANDO] Sincronizando mercados en tiempo real...",
    error: "[ERROR_FATAL]: Conexión rechazada.",
  },
  ENG: {
    titulo: "Conversion Module",
    cantidad: "Amount",
    de: "From",
    a: "To",
    botón: "Get Exchange Rate",
    listo: "[SYSTEM READY] Press button to sync markets.",
    conectando: "[CONNECTING] Syncing JSON markets...",
    error: "[FATAL_ERROR]: Connection refused.",
  },
};

function cambiarIdiomaInterfaz() {
  tituloApp.innerText = textos[currentLang].titulo;
  lblAmount.innerText = textos[currentLang].cantidad;
  lblFrom.innerText = textos[currentLang].de;
  lblTo.innerText = textos[currentLang].a;
  btnExecute.innerText = textos[currentLang].botón;
  if (
    cambioEl.innerText.includes("[SYSTEM READY]") ||
    cambioEl.innerText.includes("[SISTEMA LISTO]")
  ) {
    cambioEl.innerText = textos[currentLang].listo;
  }
}

function actualizarBanderasConsola() {
  const m1 = monedaEl_one.value;
  const m2 = monedaEl_two.value;
  const code1 = excepcionesBanderas[m1] || m1.substring(0, 2).toLowerCase();
  const code2 = excepcionesBanderas[m2] || m2.substring(0, 2).toLowerCase();

  if (imgUno) imgUno.src = `https://flagcdn.com/48x36/${code1}.png`;
  if (imgDos) imgDos.src = `https://flagcdn.com/48x36/${code2}.png`;
}

function calculate() {
  const moneda_one = monedaEl_one.value;
  const moneda_two = monedaEl_two.value;

  fetch(`https://api.exchangerate-api.com/v4/latest/${moneda_one}`)
    .then((res) => res.json())
    .then((data) => {
      const taza = data.rates[moneda_two];

      cambioEl.innerText = `1 ${moneda_one} = ${taza} ${moneda_two}`;

      cantidadEl_two.value = (cantidadEl_one.value * taza).toFixed(2);
    });
}

if (langBtn) {
  langBtn.addEventListener("click", () => {
    playArcadeSound("click");
    currentLang = currentLang === "ESP" ? "ENG" : "ESP";
    langBtn.innerHTML = `<span>🌐 IDIOMA: ${currentLang}</span>`;
    cambiarIdiomaInterfaz();
  });
}

// Listeners reactivos para cambios manuales
monedaEl_one.addEventListener("change", () => {
  playArcadeSound("click");
  actualizarBanderasConsola();
  calculate();
});
cantidadEl_one.addEventListener("input", calculate);
monedaEl_two.addEventListener("change", () => {
  playArcadeSound("click");
  actualizarBanderasConsola();
  calculate();
});

tazaEl.addEventListener("click", () => {
  playArcadeSound("click");
  const temp = monedaEl_one.value;
  monedaEl_one.value = monedaEl_two.value;
  monedaEl_two.value = temp;
  actualizarBanderasConsola();
  calculate();
});

btnExecute.addEventListener("click", () => {
  if (!audioCtx)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  playArcadeSound("click");
  calculate();
});

if (soundBtn) {
  soundBtn.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    soundBtn.innerHTML = sfxEnabled
      ? "<span>🔊 SFX: ON</span>"
      : "<span>🔇 SFX: OFF</span>";
    if (sfxEnabled) playArcadeSound("click");
  });
}

// FORZAR CARGA DE BANDERAS Y CÁLCULO INICIAL AL ARRANCAR
window.addEventListener("load", () => {
  actualizarBanderasConsola();
  calculate();
});
