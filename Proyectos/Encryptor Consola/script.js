let sfxEnabled = true;
let audioCtx = null;
let currentLang = "es";

const translations = {
  es: {
    title: "🔐 CONSOLA ENCRIPTADOR",
    labelMsg: "Mensaje:",
    placeholderMsg: "Escribe tu mensaje...",
    labelKey: "Llave:🔑",
    btnEnc: "Encriptar",
    btnDec: "Desencriptar",
    labelRes: "Resultado:",
    placeholderRes: "",
    btnCopy: "📋 Copiar Código",
    btnCopyActive: "¡COPIADO!",
    langBtn: "🌐 ESP",
  },
  en: {
    title: "🔐 ENCRYPTION CONSOLE",
    labelMsg: "Message:",
    placeholderMsg: "Type your message...",
    labelKey: "Key:🔑",
    btnEnc: "Encrypt",
    btnDec: "Decrypt",
    labelRes: "Result:",
    placeholderRes: "",
    btnCopy: "📋 Copy Code",
    btnCopyActive: "COPIED!",
    langBtn: "🌐 ENG",
  },
};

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
  } else if (tipo === "confirm") {
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
  }
}

const alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,?!'_-&@#$%*()/:<>|+= ";

function encryptTex(text, key) {
  if (!key) return text;
  let encryptedText = "";
  for (let i = 0; i < text.length; i++) {
    const textChar = text[i];
    const keyChar = key[i % key.length];
    const textIndex = alphabet.indexOf(textChar);
    const keyIndex = alphabet.indexOf(keyChar);

    if (textIndex === -1) {
      encryptedText += textChar;
    } else {
      const newIndex = (textIndex + keyIndex) % alphabet.length;
      encryptedText += alphabet[newIndex];
    }
  }
  return encryptedText;
}

function decryptText(encryptedText, key) {
  if (!key) return encryptedText;
  let decryptedText = "";
  for (let i = 0; i < encryptedText.length; i++) {
    const encryptedChar = encryptedText[i];
    const keyChar = key[i % key.length];
    const encryptedIndex = alphabet.indexOf(encryptedChar);
    const keyIndex = alphabet.indexOf(keyChar);

    if (encryptedIndex === -1) {
      decryptedText += encryptedChar;
    } else {
      let newIndex = encryptedIndex - keyIndex;
      if (newIndex < 0) newIndex += alphabet.length;
      decryptedText += alphabet[newIndex];
    }
  }
  return decryptedText;
}

function updateResult(isEncrypting) {
  const textInput = document.getElementById("message");
  const keyInput = document.getElementById("key");
  if (!textInput || !keyInput) return;

  const text = textInput.value;
  const key = keyInput.value;
  let result = "";

  if (!text) {
    result = translations[currentLang].placeholderRes;
  } else if (isEncrypting) {
    result = encryptTex(text, key);
  } else {
    result = decryptText(text, key);
  }

  const resultElement = document.getElementById("result");
  if (resultElement) {
    resultElement.textContent = result;
  }
}

function toggleLanguage() {
  currentLang = currentLang === "es" ? "en" : "es";
  const t = translations[currentLang];

  const langSpan = document.querySelector("#btn-lang span");
  if (langSpan) langSpan.innerText = t.langBtn;

  const titleHeading = document.querySelector("h1");
  if (titleHeading) titleHeading.innerText = t.title;

  const labelMsg = document.querySelector('label[for="message"]');
  if (labelMsg) labelMsg.innerText = t.labelMsg;

  const messageInput = document.getElementById("message");
  if (messageInput) messageInput.placeholder = t.placeholderMsg;

  const labelKey = document.querySelector('label[for="key"]');
  if (labelKey) labelKey.innerHTML = t.labelKey;

  document.getElementById("enc-bt").innerText = t.btnEnc;
  document.getElementById("dec-bt").innerText = t.btnDec;

  const resultHeading = document.querySelector("h2");
  if (resultHeading) resultHeading.innerText = t.labelRes;

  document.getElementById("copy-btn").innerText = t.btnCopy;
}

const encBtn = document.getElementById("enc-bt");
const decBtn = document.getElementById("dec-bt");
const copyBtn = document.getElementById("copy-btn");
const soundBtn = document.getElementById("btn-sound");
const langBtn = document.getElementById("btn-lang");
const toggleKeyBtn = document.getElementById("toggle-key-view"); // ¡NUEVO!

if (encBtn) {
  encBtn.addEventListener("click", function () {
    playArcadeSound("success");
    updateResult(true);
  });
}

if (decBtn) {
  decBtn.addEventListener("click", function () {
    playArcadeSound("success");
    updateResult(false);
  });
}

if (copyBtn) {
  copyBtn.addEventListener("click", function () {
    const resultText = document.getElementById("result").textContent;
    if (resultText) {
      navigator.clipboard.writeText(resultText).then(() => {
        playArcadeSound("confirm");
        copyBtn.innerText = translations[currentLang].btnCopyActive;
        setTimeout(() => {
          copyBtn.innerText = translations[currentLang].btnCopy;
        }, 1500);
      });
    } else {
      playArcadeSound("click");
    }
  });
}

if (soundBtn) {
  soundBtn.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    const soundSpan = document.querySelector("#btn-sound span");
    if (soundSpan) {
      soundSpan.innerHTML = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
    }
    if (sfxEnabled) playArcadeSound("click");
  });
}

if (langBtn) {
  langBtn.addEventListener("click", () => {
    playArcadeSound("click");
    toggleLanguage();
  });
}

// ¡NUEVA LÓGICA PARA EL OJITO DE LA LLAVE!
if (toggleKeyBtn) {
  toggleKeyBtn.addEventListener("click", () => {
    playArcadeSound("click");
    const keyInput = document.getElementById("key");
    if (keyInput) {
      if (keyInput.type === "password") {
        keyInput.type = "text";
        toggleKeyBtn.innerText = "🙈"; // Cambia a monito tapándose si es visible
      } else {
        keyInput.type = "password";
        toggleKeyBtn.innerText = "👁️"; // Regresa a ojo si está oculto
      }
    }
  });
}
