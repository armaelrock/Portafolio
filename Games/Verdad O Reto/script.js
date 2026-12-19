const canvas = document.getElementById("wheel"),
  ctx = canvas.getContext("2d"),
  spinBtn = document.getElementById("spin-btn"),
  finalValue = document.getElementById("final-value"),
  consoleScreen = document.getElementById("console-screen"),
  phase1Buttons = document.getElementById("phase-1-buttons"),
  phase2Buttons = document.getElementById("phase-2-buttons");

const rotationValues = [
  { minDegree: 0, maxDegree: 30, value: 2 },
  { minDegree: 31, maxDegree: 90, value: 1 },
  { minDegree: 91, maxDegree: 150, value: 6 }, 
  { minDegree: 151, maxDegree: 210, value: 5 },
  { minDegree: 211, maxDegree: 270, value: 4 },
  { minDegree: 271, maxDegree: 330, value: 3 },
  { minDegree: 331, maxDegree: 360, value: 2 },
];

const data = [16, 16, 16, 16, 16, 16];
const totalGajos = 6;
const gajoAngulo = (Math.PI * 2) / totalGajos;
let anguloActual = 0;

const gajoColores = ["#d97706", "#383a40", "#f59e0b", "#28292d", "#b45309", "#18191d"];
const gajoEtiquetas = ["1", "2", "3", "4", "5", "6"];

let jugadores = [
  { name: "JUGADOR 1", score: 1000, nameEn: "PLAYER 1" },
  { name: "JUGADOR 2", score: 1000, nameEn: "PLAYER 2" },
  { name: "JUGADOR 3", score: 1000, nameEn: "PLAYER 3" },
  { name: "JUGADOR 4", score: 1000, nameEn: "PLAYER 4" },
  { name: "JUGADOR 5", score: 1000, nameEn: "PLAYER 5" },
  { name: "JUGADOR 6", score: 1000, nameEn: "PLAYER 6" }
];
let turnoRetador = 0; 
let jugadorObjetivo = null; 
let puntosEnJuego = 0;
let tipoPruebaActual = "";


// SISTEMA DICCIONARIO BILINGÜE ATÁCAME CON TODO

let idiomaActual = "es";


// DICCIONARIO BILINGÜE CORREGIDO (CON BOTÓN CENTRAL)

const traducciones = {
  es: {
    start: "CLICK SPIN PARA EMPEZAR EL JUEGO",
    spinning: "GIRANDO EL DESTINO...",
    freeTurn: "TURNO LIBRE.<br>CAYÓ EN TI MISMO, {name}.",
    phase1: "{retador} APUNTA A {objetivo}.<br><br>¿QUÉ ELIGES, OBJETIVO?",
    flee: "¡COBARDE!<br>{objetivo} HUYÓ.<br>+{pts} PTS PARA {retador}.",
    phase2: "{objetivo} ELIGIÓ: {prueba}.<br><br>¿CUMPLIÓ O CONFESÓ CON ÉXITO?",
    win: "¡LOGRADO!<br>{objetivo} GANÓ {pts} PTS DE {retador}.",
    fail: "¡FALLADO!<br>{objetivo} PIERDE {pts} PTS Y SE LOS LLEVA {retador}.",
    nextTurn: "TURNO DE RETAR:<br>{retador}",
    btnTruth: "VERDAD", btnDare: "RETO", btnFlee: "✕ HUIR",
    btnYes: "SÍ", btnNo: "NO",
    btnCenterSpin: "GIRA" 
  },
  en: {
    start: "CLICK SPIN TO START THE GAME",
    spinning: "SPINNING DESTINY...",
    freeTurn: "FREE TURN.<br>LANDED ON YOURSELF, {name}.",
    phase1: "{retador} TARGETS {objetivo}.<br><br>WHAT DO YOU CHOOSE?",
    flee: "COWARD!<br>{objetivo} FLED.<br>+{pts} PTS FOR {retador}.",
    phase2: "{objetivo} CHOSE: {prueba}.<br><br>DID THEY SUCCEED OR CONFESS?",
    win: "SUCCESS!<br>{objetivo} WON {pts} PTS FROM {retador}.",
    fail: "FAILED!<br>{objetivo} LOSES {pts} PTS TO {retador}.",
    nextTurn: "NEXT TURN TO SPIN:<br>{retador}",
    btnTruth: "TRUTH", btnDare: "DARE", btnFlee: "✕ FLEE",
    btnYes: "YES", btnNo: "NO",
    btnCenterSpin: "SPIN"
  }
};


const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, duration) {
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = "square"; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + duration);
}

function drawWheel() {
  const centro = canvas.width / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < totalGajos; i++) {
    const inicioAngulo = anguloActual + (i * gajoAngulo);
    const finAngulo = inicioAngulo + gajoAngulo;
    ctx.beginPath(); ctx.moveTo(centro, centro); ctx.arc(centro, centro, centro, inicioAngulo, finAngulo);
    ctx.fillStyle = gajoColores[i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#18191d"; ctx.stroke();
    ctx.save(); ctx.translate(centro, centro); ctx.rotate(inicioAngulo + gajoAngulo / 2); ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px 'Press Start 2P', monospace"; ctx.fillText(gajoEtiquetas[i], centro - 60, 0); ctx.restore();
  }
}

function getPlayerName(idx) {
  return idiomaActual === "es" ? jugadores[idx].name : jugadores[idx].nameEn;
}

function renderPanels() {
  jugadores.forEach((j, idx) => {
    const el = document.getElementById(`p-${idx}`);
    if (el) {
      el.className = "player-card";
      if (idx === turnoRetador) el.classList.add("active-turn");
      if (idx === jugadorObjetivo) el.classList.add("target-turn");
      el.querySelector(".p-name").innerText = getPlayerName(idx);
      el.querySelector(".p-score").innerText = `${j.score} PTS`;
    }
  });
}

function cambiarIdioma(lang) {
  idiomaActual = lang;
  document.getElementById("lang-es").classList.toggle("active", lang === "es");
  document.getElementById("lang-en").classList.toggle("active", lang === "en");
  
  const t = traducciones[lang];
  document.getElementById("btn-truth").innerText = t.btnTruth;
  document.getElementById("btn-dare").innerText = t.btnDare;
  document.getElementById("btn-flee").innerText = t.btnFlee;
  document.getElementById("btn-yes").innerText = t.btnYes;
  document.getElementById("btn-no").innerText = t.btnNo;
  
  spinBtn.innerText = t.btnCenterSpin;

  renderPanels();
  if (jugadorObjetivo === null && !spinBtn.disabled) {
    consoleScreen.innerHTML = `<p>${t.nextTurn.replace("{retador}", getPlayerName(turnoRetador))}</p>`;
  }
}


function evaluarResultado() {
  let anguloNormalizado = (Math.PI * 2 - (anguloActual % (Math.PI * 2))) % (Math.PI * 2);
  let indexGajo = Math.floor(anguloNormalizado / gajoAngulo);
  let resultado = indexGajo + 1;

  playTone(500, 0.15);
  jugadorObjetivo = resultado - 1;
  renderPanels();

  const t = traducciones[idiomaActual];
  if (jugadorObjetivo === turnoRetador) {
    consoleScreen.innerHTML = `<p>${t.freeTurn.replace("{name}", getPlayerName(turnoRetador))}</p>`;
    pasarTurno();
  } else {
    consoleScreen.innerHTML = `<p>${t.phase1.replace("{retador}", getPlayerName(turnoRetador)).replace("{objetivo}", getPlayerName(jugadorObjetivo))}</p>`;
    phase1Buttons.classList.remove("hidden");
  }
}

function elegirCamino(opcion) {
  phase1Buttons.classList.add("hidden");
  const t = traducciones[idiomaActual];

  if (opcion === "HUIR") {
    let penalizacion = Math.min(jugadores[jugadorObjetivo].score, 10);
    jugadores[jugadorObjetivo].score -= penalizacion;
    jugadores[turnoRetador].score += penalizacion;
    
    consoleScreen.innerHTML = `<p>${t.flee.replace("{objetivo}", getPlayerName(jugadorObjetivo)).replace("{retador}", getPlayerName(turnoRetador)).replace("{pts}", penalizacion)}</p>`;
    pasarTurno();
  } else {
    tipoPruebaActual = opcion;
    puntosEnJuego = opcion === "RETO" ? 20 : 10;
    
    let nombrePrueba = idiomaActual === "en" ? (opcion === "RETO" ? "DARE" : "TRUTH") : opcion;
    consoleScreen.innerHTML = `<p>${t.phase2.replace("{objetivo}", getPlayerName(jugadorObjetivo)).replace("{prueba}", nombrePrueba)}</p>`;
    phase2Buttons.classList.remove("hidden");
  }
}

function resolverVotacion(cumplio) {
  phase2Buttons.classList.add("hidden");
  const t = traducciones[idiomaActual];
  
  if (cumplio) {
    let transferencia = Math.min(jugadores[turnoRetador].score, puntosEnJuego);
    jugadores[turnoRetador].score -= transferencia;
    jugadores[jugadorObjetivo].score += transferencia;
    consoleScreen.innerHTML = `<p>${t.win.replace("{objetivo}", getPlayerName(jugadorObjetivo)).replace("{retador}", getPlayerName(turnoRetador)).replace("{pts}", transferencia)}</p>`;
  } else {
    let transferencia = Math.min(jugadores[jugadorObjetivo].score, puntosEnJuego);
    jugadores[jugadorObjetivo].score -= transferencia;
    jugadores[turnoRetador].score += transferencia;
    consoleScreen.innerHTML = `<p>${t.fail.replace("{objetivo}", getPlayerName(jugadorObjetivo)).replace("{retador}", getPlayerName(turnoRetador)).replace("{pts}", transferencia)}</p>`;
  }
  pasarTurno();
}

function pasarTurno() {
  jugadorObjetivo = null;
  turnoRetador = (turnoRetador + 1) % jugadores.length;
  setTimeout(() => {
    spinBtn.disabled = false;
    const t = traducciones[idiomaActual];
    consoleScreen.innerHTML = `<p>${t.nextTurn.replace("{retador}", getPlayerName(turnoRetador))}</p>`;
    renderPanels();
  }, 3500);
}

// Escuchas de idiomas
document.getElementById("lang-es").addEventListener("click", () => cambiarIdioma("es"));
document.getElementById("lang-en").addEventListener("click", () => cambiarIdioma("en"));

document.getElementById("btn-truth").addEventListener("click", () => elegirCamino("VERDAD"));
document.getElementById("btn-dare").addEventListener("click", () => elegirCamino("RETO"));
document.getElementById("btn-flee").addEventListener("click", () => elegirCamino("HUIR"));
document.getElementById("btn-yes").addEventListener("click", () => resolverVotacion(true)); 
document.getElementById("btn-no").addEventListener("click", () => resolverVotacion(false));  

spinBtn.addEventListener("click", () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  spinBtn.disabled = true;
  consoleScreen.innerHTML = `<p>${traducciones[idiomaActual].spinning}</p>`;

  let velocidad = 0.4 + Math.random() * 0.2, desaceleracion = 0.002 + Math.random() * 0.001, lastFloor = 0;
  function animarRuleta() {
    anguloActual += velocidad; velocidad -= desaceleracion;
    let currentFloor = Math.floor(anguloActual / gajoAngulo);
    if (currentFloor !== lastFloor) { playTone(160, 0.03); lastFloor = currentFloor; }
    drawWheel();
    if (velocidad > 0) requestAnimationFrame(animarRuleta); else evaluarResultado();
  }
  animarRuleta();
});

drawWheel();
cambiarIdioma("es");
