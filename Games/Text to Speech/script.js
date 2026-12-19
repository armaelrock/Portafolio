const textarea = document.querySelector("textarea");
const langSelect = document.querySelector("#langSelect");
const voiceList = document.querySelector("#voiceSelect");
const speechBtn = document.querySelector("#speechBtn");
const sfxBtn = document.querySelector("#sfxBtn");

// Elementos de texto de la interfaz
const appTitle = document.querySelector("#appTitle");
const textLabel = document.querySelector("#textLabel");
const langLabel = document.querySelector("#langLabel");
const voiceLabel = document.querySelector("#voiceLabel");

let synth = window.speechSynthesis;
let isSpeaking = true;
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
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

const sfx = {
  select: () => playTone(600, "square", 0.07),
  start: () => {
    playTone(440, "square", 0.08, 0);
    playTone(554, "square", 0.08, 0.07);
    playTone(659, "square", 0.14, 0.14);
  },
  pause: () => {
    playTone(520, "square", 0.07, 0);
    playTone(390, "square", 0.09, 0.08);
  },
  error: () => {
    playTone(200, "sawtooth", 0.12, 0);
    playTone(150, "sawtooth", 0.18, 0.12);
  }
};

// Botón para activar/desactivar SFX
sfxBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxBtn.classList.toggle("active", sfxEnabled);
  sfxBtn.innerText = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
  if (sfxEnabled) sfx.select();
});

// --- DICCIONARIO DE INTERFAZ ---
const uiText = {
  es: {
    title: "Consola Texto a Voz",
    textLabel: "Escribe el texto",
    placeholder: "Escribe algo para reproducir...",
    langLabel: "Idioma",
    voiceLabel: "Selecciona una voz",
    btnConvert: "Convertir a Voz",
    btnPause: "Pausar Voz",
    btnResume: "Reanudar Voz"
  },
  en: {
    title: "Text to Speech Console",
    textLabel: "Enter Text",
    placeholder: "Type something to speak...",
    langLabel: "Language",
    voiceLabel: "Select Voice",
    btnConvert: "Convert To Speech",
    btnPause: "Pause Speech",
    btnResume: "Resume Speech"
  }
};

function updateUI() {
  const lang = langSelect.value;
  appTitle.innerText = uiText[lang].title;
  textLabel.innerText = uiText[lang].textLabel;
  textarea.placeholder = uiText[lang].placeholder;
  langLabel.innerText = uiText[lang].langLabel;
  voiceLabel.innerText = uiText[lang].voiceLabel;
  speechBtn.innerText = uiText[lang].btnConvert;
}

function loadVoices() {
  const selectedLang = langSelect.value; // "es" o "en"
  const allVoices = synth.getVoices();
  voiceList.innerHTML = "";

  if (allVoices.length === 0) return;

  let filteredVoices = allVoices.filter(voice => 
    voice.lang.toLowerCase().startsWith(selectedLang)
  );

  if (filteredVoices.length === 0) {
    let option = `<option value="">Sin voces en inglés instaladas (Usa Chrome o instala el idioma)</option>`;
    voiceList.insertAdjacentHTML("beforeend", option);
    return;
  }

  filteredVoices.forEach((voice, index) => {
    let selected = index === 0 ? "selected" : "";
    let option = `<option value="${voice.name}" ${selected}>${voice.name} (${voice.lang})</option>`;
    voiceList.insertAdjacentHTML("beforeend", option);
  });
}


function textToSpeech(text) {
  let utterance = new SpeechSynthesisUtterance(text);
  const selectedLang = langSelect.value;

  for (let voice of synth.getVoices()) {
    if (voice.name === voiceList.value) {
      utterance.voice = voice;
      break;
    }
  }

  utterance.lang = selectedLang === "en" ? "en-US" : "es-MX";
  synth.speak(utterance);
}


loadVoices();
if (synth.onvoiceschanged !== undefined) {
  synth.onvoiceschanged = loadVoices;
}

langSelect.addEventListener("change", () => {
  sfx.select();
  synth.cancel();
  isSpeaking = true;
  updateUI();
  loadVoices();
});

voiceList.addEventListener("change", () => {
  sfx.select();
});

function textToSpeech(text) {
  let utterance = new SpeechSynthesisUtterance(text);
  for (let voice of synth.getVoices()) {
    if (voice.name === voiceList.value) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
  }
  synth.speak(utterance);
}

speechBtn.addEventListener("click", e => {
  e.preventDefault();
  const lang = langSelect.value;

  if (textarea.value.trim() !== "") {
    if (!synth.speaking) {
      sfx.start();
      textToSpeech(textarea.value);
    }
    if (textarea.value.length > 80) {
      setInterval(() => {
        if (!synth.speaking && !isSpeaking) {
          isSpeaking = true;
          speechBtn.innerText = uiText[lang].btnConvert;
        }
      }, 500);

      if (isSpeaking) {
        synth.resume();
        isSpeaking = false;
        speechBtn.innerText = uiText[lang].btnPause;
      } else {
        sfx.pause(); 
        synth.pause();
        isSpeaking = true;
        speechBtn.innerText = uiText[lang].btnResume;
      }
    } else {
      speechBtn.innerText = uiText[lang].btnConvert;
    }
  } else {
    sfx.error(); 
  }
});

updateUI();
