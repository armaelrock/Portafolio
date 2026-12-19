const scoreEl = document.getElementById("score"),
  colorPads = document.querySelectorAll(".pad"),
  startBtn = document.getElementById("start-btn"),
  resultEl = document.getElementById("score-result");

// Frecuencias fijas
const padTonos = [
  261, 293, 329, 349, 
  392, 440, 493, 523, 
  587, 659, 698, 783, 
  880, 987, 1046, 1174
];

let secuenciaMatriz = [];
let clickCount = 0;
let score = 0;
let isPathGenerating = false;

let idiomaActual = "es";
const traducciones = {
  es: {
    start: "CLICK EN COMIENZA PARA INICIAR EL JUEGO",
    memorize: "¡ALERTA!<br>MEMORIZA EL PATRÓN RÁPIDO",
    yourTurn: "¡RÁPIDO!<br>REPRODUCE EL PATRÓN",
    gameOver: "¡FIN DEL JUEGO!<br>PUNTUACIÓN TOTAL: ",
    winLevel: "¡COMPLETO!<br>SUBIENDO VELOCIDAD...",
    btnCenterStart: "COMIENZA", // Modificado a Comienza en español
    btnCenterAgain: "OTRA VEZ"
  },
  en: {
    start: "CLICK START TO CHALLENGE YOUR SPEED",
    memorize: "ALERT!<br>MEMORIZE THE PATTERN FAST",
    yourTurn: "GO FAST!<br>REPLAY THE PATTERN",
    gameOver: "GAME OVER!<br>YOUR FINAL SCORE: ",
    winLevel: "CLEARED!<br>SPEED INCREASING...",
    btnCenterStart: "START",    // Modificado a Start en inglés
    btnCenterAgain: "AGAIN"
  }
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playRetroTone(freq, duration) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = "square"; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + duration);
}

function cambiarIdioma(lang) {
  idiomaActual = lang;
  document.getElementById("lang-es").classList.toggle("active", lang === "es");
  document.getElementById("lang-en").classList.toggle("active", lang === "en");
  startBtn.innerText = score === 0 ? traducciones[lang].btnCenterStart : traducciones[lang].btnCenterAgain;
  if (!isPathGenerating && score === 0) resultEl.innerHTML = traducciones[idiomaActual].start;
}

const delay = (time) => new Promise((resolve) => setTimeout(resolve, time));

const generateRandomPath = async () => {
  isPathGenerating = true;
  startBtn.disabled = true;
  startBtn.style.opacity = "0.3";
  
  secuenciaMatriz.push(Math.floor(Math.random() * 16));
  score = secuenciaMatriz.length;
  scoreEl.innerText = score < 10 ? "0" + score : score;
  
  resultEl.innerHTML = traducciones[idiomaActual].memorize;

  const tiempoFlash = Math.max(120, 380 - (score * 15));
  
  for (let padIdx of secuenciaMatriz) {
    await delay(tiempoFlash);
    const padElement = document.getElementById(`pad-${padIdx}`);
    if (padElement) {
      padElement.classList.add("active");
      playRetroTone(padTonos[padIdx], 0.15);
      await delay(tiempoFlash);
      padElement.classList.remove("active");
    }
  }

  isPathGenerating = false;
  clickCount = 0;
  resultEl.innerHTML = traducciones[idiomaActual].yourTurn;
};

const handlePadClick = async (e) => {
  if (isPathGenerating || secuenciaMatriz.length === 0) return;

  const targetId = e.target.id;
  const clickedIdx = parseInt(targetId.replace("pad-", ""));

  if (clickedIdx === secuenciaMatriz[clickCount]) {
    e.target.classList.add("active");
    playRetroTone(padTonos[clickedIdx], 0.10);
    setTimeout(() => e.target.classList.remove("active"), 120);

    clickCount++;
    
    if (clickCount === score) {
      isPathGenerating = true;
      resultEl.innerHTML = traducciones[idiomaActual].winLevel;
      await delay(700);
      generateRandomPath();
    }
  } else {
    playRetroTone(85, 0.5); 
    resultEl.innerHTML = `${traducciones[idiomaActual].gameOver}${score - 1}`;
    
    secuenciaMatriz = [];
    score = 0;
    startBtn.disabled = false;
    startBtn.style.opacity = "1";
    startBtn.innerText = traducciones[idiomaActual].btnCenterAgain;
  }
};

const resetGame = () => {
  score = 0;
  clickCount = 0;
  secuenciaMatriz = [];
  generateRandomPath();
};

startBtn.addEventListener("click", resetGame);
colorPads.forEach((pad) => pad.addEventListener("click", handlePadClick));
document.getElementById("lang-es").addEventListener("click", () => cambiarIdioma("es"));
document.getElementById("lang-en").addEventListener("click", () => cambiarIdioma("en"));

cambiarIdioma("es");
