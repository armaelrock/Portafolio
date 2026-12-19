// Motor de 8 bits (Mi Sello)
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
  osc.type = "square"; // Tono puramente arcade

  if (tipo === "click") {
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime); // Bajado un toque para no saturar
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } else if (tipo === "success") {
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.08);
    osc.frequency.setValueAtTime(900, audioCtx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
  }
}

// ----------------------------------------------------------------------

const soundBtn = document.getElementById("btn-sound");
const display = document.getElementById("display");

const buttonValues = [
  "AC", "+/-", "%", "÷",
  "7", "8", "9", "×",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "0", ".", "="
];
const rightSymbols = ["÷", "×", "-", "+", "="];
const topSymbols = ["AC", "+/-", "%"];

display.value = "0"; // Inicializamos el display en 0

let A = null; 
let operator = null;
let B = null;
let shouldResetDisplay = false; 

function clearAll() {
  A = null;
  operator = null;
  B = null;
  shouldResetDisplay = false;
}

// 🕹️ ESCUCHADOR DEL SONIDO (Fuera del ciclo for, se ejecuta UNA sola vez)
if (soundBtn) {
  soundBtn.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    soundBtn.innerHTML = sfxEnabled
      ? "<span>🔊 SFX: ON</span>"
      : "<span>🔇 SFX: OFF</span>";
    if (sfxEnabled) playArcadeSound("click");
  });
}

// 🧮 RENDERIZACIÓN Y LÓGICA DE LOS BOTONES
for (let i = 0; i < buttonValues.length; i++) {
  let value = buttonValues[i];
  let button = document.createElement("button");
  button.innerText = value;

  // Estilizado dinámico versión Consola Cyberpunk
  if (value == "0") {
    button.style.gridColumn = "span 2";
  }

  if (value == "=") {
    button.style.backgroundColor = "#FFC812";
    button.style.color = "#12131A"; 
    button.style.borderColor = "#FFC812";
  } else if (rightSymbols.includes(value)) {
    button.style.color = "#FFC812"; 
    button.style.borderColor = "#3E371B"; 
  } else if (topSymbols.includes(value)) {
    button.style.backgroundColor = "#161822";
    button.style.color = "#6E728A";
  }

  // Procesamiento de clicks de la calculadora
  button.addEventListener("click", function () {
    // 🔊 Ejecutamos tu sonido arcade personalizado en cada tecla
    if (value == "=" && A !== null && operator !== null) {
      playArcadeSound("success"); // Sonido especial victorioso al dar el resultado
    } else {
      playArcadeSound("click"); // Clic normal para los demás
    }

    if (rightSymbols.includes(value)) {
      if (value == "=") {
        if (A !== null && operator !== null) {
          B = display.value;
          let numA = Number(A);
          let numB = Number(B);
          let result = 0;

          if (operator == "÷") result = numB !== 0 ? numA / numB : "Error";
          else if (operator == "×") result = numA * numB;
          else if (operator == "-") result = numA - numB;
          else if (operator == "+") result = numA + numB;

          // Evitar que salgan demasiados decimales flotantes feos
          if (typeof result === "number" && !Number.isInteger(result)) {
            result = parseFloat(result.toFixed(8));
          }

          display.value = result;
          clearAll();
        }
      } else {
        operator = value;
        A = display.value;
        shouldResetDisplay = true;
      }
    } else if (topSymbols.includes(value)) {
      if (value == "AC") {
        clearAll();
        display.value = "0";
      } else if (value == "+/-") {
        if (display.value !== "" && display.value !== "0") {
          display.value = display.value.startsWith("-")
            ? display.value.slice(1)
            : "-" + display.value;
        }
      } else if (value == "%") {
        display.value = Number(display.value) / 100;
      }
    } else {
      if (shouldResetDisplay) {
        display.value = "";
        shouldResetDisplay = false;
      }

      if (value == ".") {
        if (!display.value.includes(".")) {
          display.value = display.value === "" ? "0." : display.value + ".";
        }
      } else {
        if (display.value == "0") {
          display.value = value;
        } else {
          display.value += value;
        }
      }
    }
  });

  document.getElementById("buttons").appendChild(button);
}
