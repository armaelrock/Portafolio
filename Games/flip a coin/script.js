let heads = 0;
let tails = 0;
let coin = document.querySelector(".coin");
let flipBtn = document.querySelector("#flip-button");
let resetBtn = document.querySelector("#reset-button");

// Contexto de audio para sonidos retro de 8 bits
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration, delay = 0) {
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = type; // "square" o "triangle" dan el toque clásico de Game Boy
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
  
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

// 1. Sonido al lanzar la moneda (START)
function playFlipSound() {
  playTone(300, "square", 0.08, 0);
  playTone(450, "square", 0.08, 0.08);
  playTone(600, "square", 0.12, 0.16);
}

// 2. Sonido clásico de moneda al caer (a los 3 segundos)
function playCoinLandSound() {
  playTone(987.77, "square", 0.1, 0);     // Nota B5
  playTone(1318.51, "square", 0.35, 0.1); // Nota E6
}

// 3. Sonido al reiniciar (RESET)
function playResetSound() {
  playTone(400, "sawtooth", 0.1, 0);
  playTone(250, "sawtooth", 0.1, 0.1);
  playTone(150, "sawtooth", 0.2, 0.2);
}

flipBtn.addEventListener("click", () => {
  playFlipSound();
  let i = Math.floor(Math.random() * 2);
  coin.style.animation = "none";
  
  if (i) {
    setTimeout(function () {
      coin.style.animation = "spin-heads 3s forwards";
    }, 100);
    heads++;
  } else {
    setTimeout(function() {
      coin.style.animation = "spin-tails 3s forwards";
    }, 100);
    tails++;
  }
  
  setTimeout(() => {
    updateStats();
    playCoinLandSound();
  }, 3000);
  
  disableButton();
});

function updateStats() {
  document.querySelector("#heads-count").textContent = `Heads: ${heads}`;
  document.querySelector("#tails-count").textContent = `Tails: ${tails}`;
}

function disableButton() {
  flipBtn.disabled = true;
  setTimeout(function () {
    flipBtn.disabled = false;
  }, 3100);
}

resetBtn.addEventListener("click", () => {
  playResetSound();
  coin.style.animation = "none";
  heads = 0;
  tails = 0;
  updateStats();
});
