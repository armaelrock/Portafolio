const quoteSection = document.getElementById("quote");
const userInput = document.getElementById("quote-input");

// Elementos del sistema de idiomas
const btnEs = document.getElementById("btn-es");
const btnEn = document.getElementById("btn-en");

let currentLang = "en";
let quote = "";
let time = 60;
let timer = null;
let mistakes = 0;
let isPaused = false;
let soundEnabled = true;

// CONFIGURACIÓN DE AUDIO LOCAL
const typewriterSound = new Audio("img/click3.wav");
typewriterSound.preload = "auto";
typewriterSound.volume = 1;

// DICCIONARIO DE TRADUCCIONES PARA LA INTERFAZ
const translations = {
  es: {
    title: "09 Test de Mecanografía",
    "stat-time": "Tiempo:",
    "stat-mistakes": "Errores:",
    "btn-start": "Iniciar Test",
    "btn-pause": "Pausa",
    "btn-continue": "Continuar",
    "sound-on": "Sonido: ACTIVADO",
    "sound-off": "Sonido: DESACTIVADO",
    "result-title": "Resultados",
    "res-accuracy": "Precisión:",
    "res-speed": "Velocidad:",
    placeholder: "Escribe aquí cuando el test comience...",
    welcome:
      "Bienvenido al Sistema de Pruebas Core-Typing. Selecciona tu idioma en los botones de arriba a la izquierda y presiona 'Iniciar Test' para calibrar tus reflejos cibernéticos...",
  },
  en: {
    title: "09 Typing Test",
    "stat-time": "Time:",
    "stat-mistakes": "Mistakes:",
    "btn-start": "Start Test",
    "btn-pause": "Pause",
    "btn-continue": "Continue",
    "sound-on": "Sound: ON",
    "sound-off": "Sound: OFF",
    "result-title": "Results",
    "res-accuracy": "Accuracy:",
    "res-speed": "Speed:",
    placeholder: "Type here when the test starts...",
    welcome:
      "Welcome to Core-Typing System. Select your language using the buttons in the top-left corner and press 'Start Test' to calibrate your cybernetic reflexes...",
  },
};
// BANCO DE FRASES PARA AMBOS IDIOMAS
const localQuotes = {
  es: [
    "El único modo de hacer un gran trabajo es amar lo que haces.",
    "El éxito no es el final, el fracaso no es fatal: lo que cuenta es el valor para continuar.",
    "Cree que puedes y ya habrás recorrido la mitad del camino.",
    "No luches por ser un éxito, sino más bien por ser de valor.",
    "El futuro pertenece a quienes creen en la belleza de sus sueños.",
    "No cuentes los días, haz que los días cuenten.",
    "Te pierdes el cien por ciento de los tiros que no haces.",
    "Siempre parece imposible hasta que se hace.",
    "En medio de la dificultad se esconde la oportunidad.",
    "Si la vida te da la espalda, apodérate de sus activos.",
    "Tu tiempo es limitado, así que no lo desperdicies viviendo la vida de otro.",
    "Una inversión en conocimiento paga el mejor interés.",
    "La mejor forma de predecir el futuro es creándolo.",
    "La acción es la clave fundamental de todo éxito.",
    "Pregunta al pasado si quieres conocer el futuro.",
    "Transforma tus heridas en sabiduría.",
    "Mantén tu rostro hacia la luz del sol y las sombras caerán a tu espalda.",
    "Las grandes cosas se hacen mediante una serie de pequeñas cosas reuniidas.",
    "Haz lo que puedas, con lo que tengas, donde estés.",
  ],
  en: [
    "The only way to do great work is to love what you do.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "Believe you can and you're halfway there.",
    "Strive not to be a success, but rather to be of value.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "Don't count the days, make the days count.",
    "You miss 100% of the shots you don't take.",
    "It always seems impossible until it's done.",
    "In the middle of difficulty lies opportunity.",
    "If life turns its back on you, grab its assets.",
    "Your time is limited, so don't waste it living someone else's life.",
    "An investment in knowledge pays the best interest.",
    "The best way to predict the future is to create it.",
    "Action is the foundational key to all success.",
    "Inquire of the past if you would know the future.",
    "Turn your wounds into wisdom.",
    "Keep your face always toward the sunshine, and shadows will fall behind you.",
    "Great things are done by a series of small things brought together.",
    "Do what you can, with what you have, where you are.",
  ],
};

// CAMBIO DINÁMICO DE IDIOMA Y REDIRECCIÓN DEL CORRECTOR DEL NAVEGADOR
function changeLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  if (lang === "es") {
    btnEs.classList.add("active");
    btnEn.classList.remove("active");
  } else {
    btnEn.classList.add("active");
    btnEs.classList.remove("active");
  }
  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate");
    if (translations[lang][key]) {
      if (key === "title") {
        document.title = translations[lang][key];
      } else if (key !== "sound-on" && key !== "sound-off") {
        element.textContent = translations[lang][key];
      }
    }
  });

  userInput.placeholder = translations[lang]["placeholder"];

  const startBtn = document.getElementById("start-test");
  if (
    startBtn.style.display !== "none" &&
    startBtn.innerText !== "Restart" &&
    startBtn.innerText !== "Reiniciar"
  ) {
    quoteSection.innerHTML = `<span style='color: #7dd3fc; opacity: 0.7;'>${translations[lang]["welcome"]}</span>`;
  }
}

btnEs.addEventListener("click", () => changeLanguage("es"));
btnEn.addEventListener("click", () => changeLanguage("en"));
let isTimerRunning = false; 

// Cargar y trocear una frase según el idioma activo
const renderNewQuote = () => {
  const quotesList = localQuotes[currentLang];
  const randomIndex = Math.floor(Math.random() * quotesList.length);
  quote = quotesList[randomIndex].trim();

  let arr = quote.split("").map((value) => {
    if (value === " ") {
      return "<span class='quote-chars' style='white-space: pre;'> </span>";
    }
    return "<span class='quote-chars'>" + value + "</span>";
  });
  quoteSection.innerHTML = arr.join("");

  if (quoteSection.firstChild) {
    quoteSection.firstChild.classList.add("current-char");
  }
};

// Rastrear la escritura del usuario en tiempo real
userInput.addEventListener("input", (event) => {
  if (isPaused) return;
  if (!isTimerRunning && userInput.value.length === 1) {
    isTimerRunning = true;
    clearInterval(timer);
    timer = setInterval(updateTimer, 1000);
  }
  const esBorrado =
    event.inputType === "deleteContentBackward" ||
    event.inputType === "deleteContentForward";

  if (soundEnabled && !esBorrado) {
    const soundClone = typewriterSound.cloneNode();
    soundClone.volume = typewriterSound.volume;
    soundClone
      .play()
      .catch((e) => console.log("Permiso de audio en espera:", e));
  }
  let quoteChars = document.querySelectorAll(".quote-chars");
  quoteChars = Array.from(quoteChars);
  let userInputChars = userInput.value.split("");

  quoteChars.forEach((char, index) => {
    char.classList.remove("current-char");

    if (userInputChars[index] != null) {
      if (quote[index] === userInputChars[index]) {
        char.classList.add("success");
        char.classList.remove("fail");
      } else {
        if (!char.classList.contains("fail")) {
          mistakes++;
          char.classList.add("fail");
        }
        char.classList.remove("success");
      }
    } else {
      char.classList.remove("success");
      char.classList.remove("fail");
    }
  });

  let currentIndex = userInputChars.length;
  if (currentIndex < quoteChars.length) {
    quoteChars[currentIndex].classList.add("current-char");
  }

  document.getElementById("mistakes").innerText = mistakes;

  let check = quoteChars.every((element) =>
    element.classList.contains("success"),
  );
  if (check && userInput.value.length === quote.length) {
    displayResult();
  }
});

function updateTimer() {
  if (time <= 0) {
    displayResult();
  } else {
    document.getElementById("timer").innerText = --time + "s";
  }
}

const togglePause = () => {
  const stopBtn = document.getElementById("stop-test");

  if (!isPaused) {
    isPaused = true;
    clearInterval(timer);
    userInput.disabled = true;
    stopBtn.innerText = translations[currentLang]["btn-continue"];
    stopBtn.style.backgroundColor = "#22d3ee";
    stopBtn.style.color = "#020c12";
  } else {
    isPaused = false;
    userInput.disabled = false;
    userInput.focus();
    if (isTimerRunning) {
      timer = setInterval(updateTimer, 1000);
    }
    stopBtn.innerText = translations[currentLang]["btn-pause"];
    stopBtn.style.backgroundColor = "rgba(232, 28, 78, 0.2)";
    stopBtn.style.color = "#ffffff";
  }
};

const displayResult = () => {
  clearInterval(timer);
  isTimerRunning = false; 
  document.querySelector(".result").style.display = "block";
  document.getElementById("stop-test").style.display = "none";

  const startBtn = document.getElementById("start-test");
  startBtn.innerText = currentLang === "es" ? "Reiniciar" : "Restart";
  startBtn.style.display = "block";

  userInput.disabled = true;

  let timeTakenInSeconds = 60 - time;
  let timeTakenInMinutes =
    timeTakenInSeconds > 0 ? timeTakenInSeconds / 60 : 1 / 60;

  let wpm = userInput.value.length / 5 / timeTakenInMinutes;
  document.getElementById("wpm").innerText = wpm.toFixed(2) + " wpm";

  let accuracy =
    userInput.value.length > 0
      ? Math.round(
          ((userInput.value.length - mistakes) / userInput.value.length) * 100,
        )
      : 0;

  document.getElementById("accuracy").innerText =
    (accuracy < 0 ? 0 : accuracy) + "%";
};

const startTest = () => {
  mistakes = 0;
  isPaused = false;
  isTimerRunning = false;
  document.getElementById("mistakes").innerText = mistakes;
  userInput.value = "";

  document.querySelector(".result").style.display = "none";
  document.getElementById("start-test").style.display = "none";

  const stopBtn = document.getElementById("stop-test");
  stopBtn.innerText = translations[currentLang]["btn-pause"];
  stopBtn.style.backgroundColor = "rgba(232, 28, 78, 0.2)";
  stopBtn.style.color = "#ffffff";
  stopBtn.style.display = "block";

  renderNewQuote();

  userInput.disabled = false;
  userInput.focus();

  typewriterSound
    .play()
    .then(() => {
      typewriterSound.pause();
      typewriterSound.currentTime = 0;
    })
    .catch(() => {});

  time = 60;
  document.getElementById("timer").innerText = time + "s";
  clearInterval(timer); // Limpieza de seguridad, el intervalo se iniciará en el listener 'input'
};

// CONTROLADOR DEL INTERRUPTOR DE AUDIO
document.getElementById("toggle-sound").addEventListener("click", () => {
  const soundBtn = document.getElementById("toggle-sound");
  soundEnabled = !soundEnabled;

  if (soundEnabled) {
    soundBtn.innerHTML = `<span data-translate="sound-on">${translations[currentLang]["sound-on"]}</span>`;
    soundBtn.classList.remove("sound-off");
    typewriterSound
      .play()
      .then(() => {
        typewriterSound.pause();
        typewriterSound.currentTime = 0;
      })
      .catch(() => {});
  } else {
    soundBtn.innerHTML = `<span data-translate="sound-off">${translations[currentLang]["sound-off"]}</span>`;
    soundBtn.classList.add("sound-off");
  }
  if (!userInput.disabled) {
    userInput.focus();
  }
});

// Iniciar juego presionando Enter al cargar
window.addEventListener("keydown", (event) => {
  if (
    event.key === "Enter" &&
    document.getElementById("start-test").style.display !== "none"
  ) {
    startTest();
  }
});

// DISPARO DE BIENVENIDA INICIAL
window.onload = () => {
  userInput.value = "";
  userInput.disabled = true;
  document.getElementById("start-test").style.display = "block";
  document.getElementById("stop-test").style.display = "none";
  changeLanguage("en");
};
