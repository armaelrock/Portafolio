const ratioWidthDisplay = document.getElementById("ratio-width");
const ratioHeightDisplay = document.getElementById("ratio-height");
const widthInput = document.getElementById("width");
const heightInput = document.getElementById("height");
const dials = document.querySelectorAll(".dial-wheel");

// Elementos del sistema de idiomas
const btnEs = document.getElementById("btn-es");
const btnEn = document.getElementById("btn-en");

let ratioW = 16;
let ratioH = 9;

// Diccionario de traducciones
const translations = {
  es: {
    title: "09 Calculadora de Aspect Ratio",
    subtitle: "Relación de Aspecto",
    "main-title": "Calculadora",
    "label-w": "RATIO W",
    "label-h": "RATIO H",
    "width-label": "Ancho (Width):",
    "height-label": "Alto (Height):",
  },
  en: {
    title: "09 Aspect Ratio Calculator",
    subtitle: "Aspect Ratio",
    "main-title": "Calculator",
    "label-w": "RATIO W",
    "label-h": "RATIO H",
    "width-label": "Width:",
    "height-label": "Height:",
  },
};

// Función para cambiar de idioma
function changeLanguage(lang) {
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
      } else {
        element.textContent = translations[lang][key];
      }
    }
  });
}

// Listeners para los botones de idioma
btnEs.addEventListener("click", () => changeLanguage("es"));
btnEn.addEventListener("click", () => changeLanguage("en"));

// Calcula Height basado en Width
function calculateHeight() {
  const w = parseFloat(widthInput.value) || 0;
  heightInput.value = Math.round(w / (ratioW / ratioH));
}

// Calcula Width basado en Height
function calculateWidth() {
  const h = parseFloat(heightInput.value) || 0;
  widthInput.value = Math.round(h * (ratioW / ratioH));
}

widthInput.addEventListener("input", calculateHeight);
heightInput.addEventListener("input", calculateWidth);

// Lógica de movimiento de cada perilla
dials.forEach((dial) => {
  const type = dial.getAttribute("data-type");
  const dotRing = dial.querySelector(".dial-dot");
  let rotation = 0;
  let isDragging = false;
  let startY = 0;

  function updateDial(step) {
    if (type === "w") {
      ratioW = Math.max(1, ratioW + step);
      ratioWidthDisplay.textContent = ratioW;
      calculateWidth();
    } else {
      ratioH = Math.max(1, ratioH + step);
      ratioHeightDisplay.textContent = ratioH;
      calculateHeight();
    }
    rotation += step * 20;
    dotRing.style.transform = "rotate(" + rotation + "deg)";
  }

  // 1. Girar con la rueda del ratón (Scroll)
  dial.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 1 : -1;
      updateDial(step);
    },
    { passive: false },
  );

  // 2. Girar haciendo clic y arrastrando arriba/abajo
  dial.addEventListener("mousedown", (e) => {
    e.preventDefault();
    isDragging = true;
    startY = e.clientY;
    dial.classList.add("active");
    document.body.style.cursor = "ns-resize";
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const diffY = startY - e.clientY;
    if (Math.abs(diffY) >= 8) {
      const step = diffY > 0 ? 1 : -1;
      updateDial(step);
      startY = e.clientY;
    }
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      dial.classList.remove("active");
      document.body.style.cursor = "default";
    }
  });

  // 3. Soporte táctil (Touch)
  dial.addEventListener(
    "touchstart",
    (e) => {
      const touch = e.touches.item(0);
      if (!touch) return;
      isDragging = true;
      startY = touch.clientY;
      dial.classList.add("active");
    },
    { passive: true },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging) return;
      const touch = e.touches.item(0);
      if (!touch) return;
      const diffY = startY - touch.clientY;
      if (Math.abs(diffY) >= 8) {
        const step = diffY > 0 ? 1 : -1;
        updateDial(step);
        startY = touch.clientY;
      }
    },
    { passive: true },
  );

  window.addEventListener("touchend", () => {
    isDragging = false;
    dial.classList.remove("active");
  });
});
