const fromLang = document.querySelector("#fromLang");
const toLang = document.querySelector("#toLang");
const swapBtn = document.querySelector("#swapBtn");
const fromText = document.querySelector("#fromText");
const toText = document.querySelector("#toText");
const translateBtn = document.querySelector("#translateBtn");
const speakFromBtn = document.querySelector("#speakFromBtn");
const speakToBtn = document.querySelector("#speakToBtn");
const copyBtn = document.querySelector("#copyBtn");
const clearBtn = document.querySelector("#clearBtn");
const sfxBtn = document.querySelector("#sfxBtn");

let synth = window.speechSynthesis;
let sfxEnabled = true;

// --- MOTOR DE SONIDOS ARCADE (8-BIT) MI SELLO---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration, delay = 0) {
  if (!sfxEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

  gain.gain.setValueAtTime(0.08, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + delay + duration
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

const sfx = {
  select: () => playTone(600, "square", 0.07),
  swap: () => {
    playTone(500, "square", 0.06, 0);
    playTone(750, "square", 0.08, 0.06);
  },
  translate: () => {
    playTone(440, "square", 0.07, 0);
    playTone(554, "square", 0.07, 0.06);
    playTone(659, "square", 0.12, 0.12);
  },
  copy: () => {
    playTone(880, "triangle", 0.08, 0);
    playTone(1174, "triangle", 0.12, 0.07);
  },
  error: () => {
    playTone(200, "sawtooth", 0.12, 0);
    playTone(150, "sawtooth", 0.18, 0.12);
  }
};

sfxBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxBtn.classList.toggle("active", sfxEnabled);
  sfxBtn.innerText = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
  if (sfxEnabled) sfx.select();
});

// Evitar que ambos selectores tengan el mismo idioma
fromLang.addEventListener("change", () => {
  sfx.select();
  if (fromLang.value === toLang.value) {
    toLang.value = fromLang.value === "es" ? "en" : "es";
  }
});

toLang.addEventListener("change", () => {
  sfx.select();
  if (toLang.value === fromLang.value) {
    fromLang.value = toLang.value === "es" ? "en" : "es";
  }
});

// Botón de intercambio rápido (⇄)
swapBtn.addEventListener("click", () => {
  sfx.swap();
  let tempLang = fromLang.value;
  fromLang.value = toLang.value;
  toLang.value = tempLang;

  let tempText = fromText.value;
  fromText.value = toText.value;
  toText.value = tempText;
});

// Limpiar textos
clearBtn.addEventListener("click", () => {
  sfx.select();
  fromText.value = "";
  toText.value = "";
});

// Copiar traducción
copyBtn.addEventListener("click", () => {
  if (!toText.value.trim()) {
    sfx.error();
    return;
  }
  navigator.clipboard.writeText(toText.value);
  sfx.copy();
  const originalIcon = copyBtn.innerText;
  copyBtn.innerText = "✓";
  setTimeout(() => (copyBtn.innerText = originalIcon), 1200);
});

// Función de Texto a Voz inteligente por idioma
function speakText(text, langCode) {
  if (!text.trim()) {
    sfx.error();
    return;
  }
  synth.cancel();
  let utterance = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();

  // Busca una voz que coincida con "es" o "en"
  const matchedVoice = voices.find((v) =>
    v.lang.toLowerCase().startsWith(langCode)
  );
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  utterance.lang = langCode === "en" ? "en-US" : "es-MX";
  synth.speak(utterance);
}

// Asegurar que las voces carguen en memoria
if (synth.onvoiceschanged !== undefined) {
  synth.onvoiceschanged = () => synth.getVoices();
}

speakFromBtn.addEventListener("click", () =>
  speakText(fromText.value, fromLang.value)
);
speakToBtn.addEventListener("click", () =>
  speakText(toText.value, toLang.value)
);

// --- FUNCIÓN PRINCIPAL DE TRADUCCIÓN ---
async function translateText() {
  const text = fromText.value.trim();
  if (!text) {
    sfx.error();
    toText.placeholder = "Escribe algo primero...";
    return;
  }

  sfx.translate();
  toText.value = "";
  toText.placeholder = "Traduciendo...";
  translateBtn.innerText = "Procesando...";

  try {
    // URL completa de la API gratuita de MyMemory
    const apiDomain = "api.mymemory.translated.net";
    const url = new URL(`https://${apiDomain}/get`);
    url.searchParams.append("q", text);
    url.searchParams.append("langpair", fromLang.value + "|" + toLang.value);

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error("Error HTTP: " + response.status);

    const data = await response.json();
    toText.value = data.responseData.translatedText;
  } catch (error) {
    sfx.error();
    toText.value = "Error: " + error.message;
  } finally {
    translateBtn.innerText = "Traducir Texto";
    toText.placeholder = "La traducción aparecerá aquí...";
  }
}

translateBtn.addEventListener("click", translateText);

// Permitir traducir presionando Ctrl + Enter
fromText.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "Enter") {
    translateText();
  }
});
