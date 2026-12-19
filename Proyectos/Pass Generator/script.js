// 1. Selectores actualizados con el nuevo HTML Semántico
const lengthSlider = document.querySelector("#length-slider");
const lengthValue = document.querySelector(".length-val");
const options = document.querySelectorAll(".option input");
const copyBtn = document.querySelector(".copy-btn");
const copyIcon = copyBtn.querySelector(".material-symbols-outlined");
const passwordInput = document.querySelector(".input-box input");
const passIndicator = document.querySelector(".pass-indicator");
const generateBtn = document.querySelector(".generate-btn");

// Diccionario de idiomas
const translations = {
  es: {
    appTitle: "GENERADOR DE CONTRASEÑAS",
    passLength: "Longitud de contraseña",
    passSettings: "Ajustes de Contraseña",
    optLowercase: "Minúsculas",
    optUppercase: "Mayúsculas (A-Z)",
    optNumbers: "Números (0-9)",
    optSymbols: "Símbolos (!-$⌃+)",
    optDuplicate: "Excluir Duplicados",
    optSpaces: "Incluir Espacios",
    btnGenerate: "GENERAR CONTRASEÑA",
    alertOption: "SELECCIONA UNA OPCIÓN...",
  },
  en: {
    appTitle: "PASS GENERATOR",
    passLength: "Password Length",
    passSettings: "Pass Settings",
    optLowercase: "Lowercase",
    optUppercase: "Uppercase (A-Z)",
    optNumbers: "Numbers (0-9)",
    optSymbols: "Symbols (!-$⌃+)",
    optDuplicate: "Exclude Duplicate",
    optSpaces: "Include Spaces",
    btnGenerate: "GENERATE PASSWORD",
    alertOption: "SELECT AN OPTION...",
  },
};

let currentLang = "es";

// Base de caracteres para la encriptación
const characters = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!$%&|[](){}:;.,*+-#@<>~",
};

// 2. Función principal optimizada para generar la contraseña
const generatePassword = () => {
  let staticPassword = "";
  let randomPassword = "";
  let excludeDuplicate = false;
  const passLength = parseInt(lengthSlider.value);

  // Recorremos las opciones activadas
  options.forEach((option) => {
    if (option.checked) {
      if (option.id !== "exc-duplicate" && option.id !== "spaces") {
        staticPassword += characters[option.id];
      } else if (option.id === "spaces") {
        staticPassword += "  "; // Añade espacios reales al pool
      } else {
        excludeDuplicate = true;
      }
    }
  });

  // Validación: Si el usuario desmarca todo, evitamos un bucle infinito
  if (!staticPassword) {
    passwordInput.value = translations[currentLang].alertOption;
    return;
  }

  // Bucle de generación del password
  for (let i = 0; i < passLength; i++) {
    const randomIndex = Math.floor(Math.random() * staticPassword.length);
    const randomChar = staticPassword[randomIndex];
    if (excludeDuplicate) {
      if (!randomPassword.includes(randomChar) || randomChar === " ") {
        randomPassword += randomChar;
      } else {
        i--;
      }
    } else {
      randomPassword += randomChar;
    }
  }

  passwordInput.value = randomPassword;
};

// 3. Actualiza el indicador visual de seguridad (Neón Dinámico usando clases)
const updatePassIndicator = () => {
  const value = lengthSlider.value;
  passIndicator.classList.remove("weak", "medium", "strong");
  if (value <= 8) {
    passIndicator.classList.add("weak");
  } else if (value <= 16) {
    passIndicator.classList.add("medium");
  } else {
    passIndicator.classList.add("strong");
  }
};

// 4. Sincroniza los números del visor e inicia la terminal
const updateSlider = () => {
  lengthValue.textContent = lengthSlider.value;
  generatePassword();
  updatePassIndicator();
};

// 5. Función de copiado con feedback visual Cyberpunk
const copyPassword = async () => {
  if (
    !passwordInput.value ||
    passwordInput.value === translations["es"].alertOption ||
    passwordInput.value === translations["en"].alertOption
  )
    return;

  try {
    await navigator.clipboard.writeText(passwordInput.value);
    copyIcon.textContent = "check";
    copyIcon.style.color = "#00ff66";
    setTimeout(() => {
      copyIcon.textContent = "copy_all";
      copyIcon.style.color = "";
    }, 1500);
  } catch (err) {
    console.error("Error al copiar al portapapeles: ", err);
  }
};

// 6. Función para cambiar el idioma de la interfaz
function changeLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("passGenLang", lang);
  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate");
    if (translations[lang][key]) {
      element.textContent = translations[lang][key];
    }
  });
  document.getElementById("btn-es").classList.toggle("active", lang === "es");
  document.getElementById("btn-en").classList.toggle("active", lang === "en");
  if (
    passwordInput.value === translations.es.alertOption ||
    passwordInput.value === translations.en.alertOption
  ) {
    passwordInput.value = translations[lang].alertOption;
  }
}

// 7. Escuchadores de Eventos (Event Listeners)
copyBtn.addEventListener("click", copyPassword);
lengthSlider.addEventListener("input", updateSlider);
generateBtn.addEventListener("click", generatePassword);

document.getElementById("btn-es").addEventListener("click", () => {
  changeLanguage("es");
  generatePassword();
});

document.getElementById("btn-en").addEventListener("click", () => {
  changeLanguage("en");
  generatePassword(); 
});

// Inicializar la interfaz y cargar idioma guardado
const savedLang = localStorage.getItem("passGenLang") || "es";
changeLanguage(savedLang);
updateSlider();
