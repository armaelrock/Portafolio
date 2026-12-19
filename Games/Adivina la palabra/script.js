
// PARTE 1: SELECTORES DOM Y DICCIONARIOS

// capturar el valor numérico correctamente:
const inputsContainer = document.querySelector(".word"),
  hintTag = document.querySelector(".hint span:last-child"),
  guessLeft = document.querySelector(".guess span:last-child"),
  mistakes = document.querySelector(".wrong span:last-child"),
  resetBtn = document.querySelector(".reset"),
  hintBtn = document.querySelector(".showhint"),
  hintElement = document.querySelector(".hint"),
  typeInput = document.querySelector(".type-input"),
  timerTag = document.querySelector(".timer span:last-child"),
  scoreTag = document.querySelector(".score span:last-child");

let word = "",
  incorrectLetters = [],
  correctLetters = [],
  maxGuesses = 0,
  score = 0,
  timer,
  maxTime = 30,
  isFirstGame = true,
  currentLang = "es",
  modalCallback = null; 

// DICCIONARIO PARA EL TRADUCTOR MULTILENGUAJE 
const dictionary = {
  es: {
    title: "Adivina la Palabra",
    score: "🏆 Puntos:",
    timer: "🕒 Tiempo:",
    guess: "Conjeturas:",
    wrong: "Errores:",
    hint: "Pista:",
    btn_reset: "Nuevo Juego",
    btn_hint: "Ver Pista",
    btn_accept: "Aceptar",
    welcome_title: "ALERTA DE SISTEMA",
    welcome_msg: "¡Comienza un nuevo juego! Adivina la palabra. :)",
    timeout_title: "TIEMPO AGOTADO",
    timeout_msg: "¡Se acabó el tiempo! 🕒 Perdiste 5 puntos. La palabra era: ",
    win_title: "CONEXIÓN LOGRADA",
    win_msg: "¡Felicidades! 🎉 Ganaste 10 puntos. La palabra era: ",
    lose_title: "GAME OVER",
    lose_msg:
      "¡Fin del juego! ❌ No te quedan intentos. Perdiste 5 puntos. La palabra era: ",
  },
  en: {
    title: "Word Guesser",
    score: "🏆 Points:",
    timer: "🕒 Time:",
    guess: "Guesses:",
    wrong: "Mistakes:",
    hint: "Hint:",
    btn_reset: "New Game",
    btn_hint: "Show Hint",
    btn_accept: "Accept",
    welcome_title: "SYSTEM ALERT",
    welcome_msg: "New game initialized! Guess the word. :)",
    timeout_title: "TIME EXPIRED",
    timeout_msg: "Time out! 🕒 You lost 5 points. The word was: ",
    win_title: "SUCCESS",
    win_msg: "Congratulations! 🎉 You won 10 points. The word was: ",
    lose_title: "GAME OVER",
    lose_msg:
      "Game Over! ❌ Out of attempts. You lost 5 points. The word was: ",
  },
};


// PARTE 2: CONTROL DE MODAL, IDIOMA Y RELOJ

function openCyberModal(title, text, callback = null) {
  clearInterval(timer); // Detiene y congela cualquier instancia previa del reloj
  modalTitle.innerText = title;
  modalText.innerText = text;
  modalCallback = callback;
  cyberModal.classList.add("active");
}

modalCloseBtn.addEventListener("click", () => {
  cyberModal.classList.remove("active");
  if (modalCallback) {
    modalCallback();
  } else {
    typeInput.focus(); // Enfoca listo para recibir el primer teclazo (reloj congelado)
  }
});

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.innerText.toLowerCase() === lang);
  });

  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate");
    if (dictionary[lang] && dictionary[lang][key]) {
      element.innerText = dictionary[lang][key];
    }
  });

  typeInput.setAttribute("spellcheck", "false");
  isFirstGame = false;
  startNewGame();
}

function initTimer() {
  if (maxTime <= 0) {
    clearInterval(timer);

    score = Math.max(0, score - 5);
    scoreTag.innerText = score;

    const allInputs = inputsContainer.querySelectorAll("input");
    for (let i = 0; i < word.length; i++) {
      allInputs[i].value = word[i];
    }

    openCyberModal(
      dictionary[currentLang].timeout_title,
      `${dictionary[currentLang].timeout_msg}${word.toUpperCase()}`,
      () => {
        startNewGame();
      },
    );
    return;
  }
  maxTime--;
  timerTag.innerText = maxTime;
}


// PARTE 3: MOTOR DEL JUEGO Y LISTENERS

let timerStarted = false; // Bandera para controlar el disparo del reloj

function startNewGame() {
  clearInterval(timer);
  maxTime = 30;
  timerTag.innerText = maxTime;
  timerStarted = false; // El reloj nace congelado en cada nueva sesión de palabra

  if (isFirstGame) {
    isFirstGame = false;
    openCyberModal(
      dictionary[currentLang].welcome_title,
      dictionary[currentLang].welcome_msg,
      () => {
        typeInput.focus();
      },
    );
  } else {
    typeInput.focus();
  }

  hintElement.style.display = "none";
  hintElement.style.opacity = "0";

  // Enrutador bilingüe dinámico cruzado desde words-db.js
  if (typeof wordList !== "undefined" && wordList[currentLang]) {
    const currentList = wordList[currentLang];
    const ranWord = currentList[Math.floor(Math.random() * currentList.length)];
    word = ranWord.word.toLowerCase();
    hintTag.innerText = ranWord.hint;
  } else {
    word = "cyberpunk";
    hintTag.innerText = "Default Node String";
  }

  maxGuesses = word.length >= 9 ? 9 : 5;
  incorrectLetters = [];
  correctLetters = [];

  guessLeft.innerText = maxGuesses;
  mistakes.innerText = "";
  scoreTag.innerText = score;

  inputsContainer.innerHTML = "";
  for (let i = 0; i < word.length; i++) {
    const input = document.createElement("input");
    input.type = "text";
    input.disabled = true;
    input.setAttribute("spellcheck", "false");
    inputsContainer.appendChild(input);
  }
}

function handleInput(e) {
  if (
    cyberModal.classList.contains("active") ||
    maxTime <= 0 ||
    maxGuesses < 1
  ) {
    typeInput.value = "";
    return;
  }

  if (maxTime <= 0 || maxGuesses < 1) return;

  const key = e.target.value.toLowerCase();
  typeInput.value = "";

  if (
    !key.match(/^[a-zñáéíóúü]+$/i) ||
    incorrectLetters.includes(key) ||
    correctLetters.includes(key)
  ) {
    return;
  }

  // ACTIVA EL RELOJ EXCLUSIVAMENTE CON EL PRIMER INPUT
  if (!timerStarted) {
    timerStarted = true;
    timer = setInterval(initTimer, 1000);
  }

  const allInputs = inputsContainer.querySelectorAll("input");

  if (word.includes(key)) {
    for (let i = 0; i < word.length; i++) {
      if (word[i] === key) {
        allInputs[i].value = key;
      }
    }
    correctLetters.push(key);
  } else {
    maxGuesses--;
    incorrectLetters.push(key);
    mistakes.innerText = incorrectLetters.join(", ");
  }

  guessLeft.innerText = maxGuesses;

  setTimeout(() => {
    const isWon = [...word].every((letter) => correctLetters.includes(letter));

    if (isWon) {
      clearInterval(timer);
      score += 10;
      scoreTag.innerText = score;
      openCyberModal(
        dictionary[currentLang].win_title,
        `${dictionary[currentLang].win_msg}${word.toUpperCase()}`,
        () => {
          startNewGame();
        },
      );
    } else if (maxGuesses < 1) {
      clearInterval(timer);
      score = Math.max(0, score - 5);
      scoreTag.innerText = score;

      for (let i = 0; i < word.length; i++) {
        allInputs[i].value = word[i];
      }

      openCyberModal(
        dictionary[currentLang].lose_title,
        `${dictionary[currentLang].lose_msg}${word.toUpperCase()}`,
        () => {
          startNewGame();
        },
      );
    }
  }, 100);
}

function showHintElement() {
  if (hintElement.style.display !== "block") {
    score = Math.max(0, score - 3);
    scoreTag.innerText = score;

    hintElement.style.display = "block";
    hintElement.style.opacity = "1";

    typeInput.focus();
  }
}

// Event Listeners
resetBtn.addEventListener("click", () => {
  isFirstGame = false;
  startNewGame();
});
hintBtn.addEventListener("click", showHintElement);
typeInput.addEventListener("input", handleInput);
inputsContainer.addEventListener("click", () => typeInput.focus());

document.addEventListener("keydown", (e) => {
  // Si el modal está activo y presionan Enter, cerramos el modal
  if (cyberModal.classList.contains("active") && e.key === "Enter") {
    e.preventDefault(); // Evita que el Enter se cuele al input o active otro botón por error
    modalCloseBtn.click();
    return;
  }

  // Si el modal NO está activo y presionan una letra, enfocamos el input
  if (e.key.length === 1 && !cyberModal.classList.contains("active")) {
    typeInput.focus();
  }
});

// Inicialización Inicial
startNewGame();
