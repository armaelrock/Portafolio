let gradientType = "linear";
let angle = 180;
let currentLang = "es"; 

// Lista de puntos de color (stops)
let stops = [
  { id: 1, color: "#7986cb", pos: 0, opacity: 100 },
  { id: 2, color: "#1a237e", pos: 100, opacity: 100 },
];
let selectedStopId = 1;

// Elementos de la Interfaz
const bar = document.getElementById("gradient-bar");
const colorInput = document.getElementById("stop-color");
const posInput = document.getElementById("stop-pos");
const opacityInput = document.getElementById("stop-opacity");
const deleteBtn = document.getElementById("delete-stop");
const angleSlider = document.getElementById("angle-slider");
const angleVal = document.getElementById("angle-val");
const angleSection = document.getElementById("angle-section");
const outputCode = document.getElementById("code");

// Elementos del Conmutador de Idiomas de la barra de título
const btnEs = document.getElementById("btn-es");
const btnEn = document.getElementById("btn-en");

// Diccionario unificado para calcar el Pixel Generator MI OTRO SELLO JA
const translations = {
  es: {
    "title": "20 Generador de Degradados",
    "main-title": "Generador de Degradados",
    "lbl-type": "TIPO",
    "type-linear": "Lineal",
    "type-radial": "Radial",
    "type-conic": "Cónico",
    "lbl-bar": "BARRA DE DEGRADADO",
    "hint-bar": "(Haz clic en la barra para añadir un color)",
    "lbl-color": "COLOR",
    "lbl-location": "UBICACIÓN (%)",
    "lbl-opacity": "OPACIDAD (%)",
    "lbl-angle": "ÁNGULO",
    "lbl-output": "CÓDIGO CSS",
    "btn-copy": "Copiar Código",
    "copied": "¡Copiado!"
  },
  en: {
    "title": "20 Gradient Generator",
    "main-title": "Gradient Generator",
    "lbl-type": "TYPE",
    "type-linear": "Linear",
    "type-radial": "Radial",
    "type-conic": "Conic",
    "lbl-bar": "GRADIENT BAR",
    "hint-bar": "(Click bar to add stop)",
    "lbl-color": "COLOR",
    "lbl-location": "LOCATION (%)",
    "lbl-opacity": "OPACITY (%)",
    "lbl-angle": "ANGLE",
    "lbl-output": "CSS OUTPUT",
    "btn-copy": "Copy",
    "copied": "Copied!"
  }
};

// Conversor HEX + Opacidad a formato RGBA
function hexToRgba(hex, opacity) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const a = (opacity / 100).toFixed(2).replace(/\.00$/, "");
  return opacity === 100 ? hex : `rgba(${r}, ${g}, ${b}, ${a})`;
}
// --- FUNCIÓN DE TRADUCCIÓN DINÁMICA ---
function changeLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  if (lang === 'es') {
    btnEs.classList.add('active');
    btnEn.classList.remove('active');
  } else {
    btnEn.classList.add('active');
    btnEs.classList.remove('active');
  }

  // Recorrer y traducir elementos estructurales
  document.querySelectorAll('[data-translate]').forEach(element => {
    const key = element.getAttribute('data-translate');
    if (translations[lang][key]) {
      if (key === 'title') {
        document.title = translations[lang][key];
      } else {
        element.textContent = translations[lang][key];
      }
    }
  });
}

btnEs.addEventListener('click', () => changeLanguage('es'));
btnEn.addEventListener('click', () => changeLanguage('en'));

// --- MOTOR DE RENDEREADO Y ENLACE DE CAPAS ---
function render() {
  const sortedStops = [...stops].sort((a, b) => a.pos - b.pos);
  const stopsString = sortedStops
    .map((s) => `${hexToRgba(s.color, s.opacity)} ${s.pos}%`)
    .join(", ");

  bar.style.background = `linear-gradient(90deg, ${stopsString})`;

  let cssGradient = "";
  if (gradientType === "linear") {
    cssGradient = `linear-gradient(${angle}deg, ${stopsString})`;
  } else if (gradientType === "radial") {
    cssGradient = `radial-gradient(circle, ${stopsString})`;
  } else if (gradientType === "conic") {
    cssGradient = `conic-gradient(from ${angle}deg, ${stopsString})`;
  }

  document.body.style.background = cssGradient;
  outputCode.value = `background: ${cssGradient};`;

  bar.innerHTML = "";
  stops.forEach((stop) => {
    const dot = document.createElement("div");
    dot.className = "color-stop" + (stop.id === selectedStopId ? " selected" : "");
    dot.style.left = `${stop.pos}%`;
    dot.style.backgroundColor = stop.color;

    dot.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      selectStop(stop.id);
      startDraggingStop(stop.id);
    });

    bar.appendChild(dot);
  });
}

function selectStop(id) {
  selectedStopId = id;
  const stop = stops.find((s) => s.id === id);
  if (!stop) return;
  colorInput.value = stop.color;
  posInput.value = stop.pos;
  opacityInput.value = stop.opacity;
  render();
}

// Control cinemático de arrastre para los stops sobre el eje X
function startDraggingStop(id) {
  const onMove = (e) => {
    const rect = bar.getBoundingClientRect();
    let percent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    percent = Math.max(0, Math.min(100, percent));

    const stop = stops.find((s) => s.id === id);
    if (stop) {
      stop.pos = percent;
      posInput.value = percent;
      render();
    }
  };

  const onUp = () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onUp);
  };

  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
}
// Clic en la barra para agregar un nuevo color de parada (stop)
bar.addEventListener("mousedown", (e) => {
  if (e.target !== bar) return;
  const rect = bar.getBoundingClientRect();
  const percent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
  const newId = Date.now();
  stops.push({
    id: newId,
    color: "#ffffff",
    pos: Math.max(0, Math.min(100, percent)),
    opacity: 100,
  });
  selectStop(newId);
});

// Inputs de control para la parada seleccionada
colorInput.addEventListener("input", (e) => {
  const stop = stops.find((s) => s.id === selectedStopId);
  if (stop) {
    stop.color = e.target.value;
    render();
  }
});

posInput.addEventListener("input", (e) => {
  const stop = stops.find((s) => s.id === selectedStopId);
  if (stop) {
    stop.pos = Math.max(0, Math.min(100, Number(e.target.value)));
    render();
  }
});

opacityInput.addEventListener("input", (e) => {
  const stop = stops.find((s) => s.id === selectedStopId);
  if (stop) {
    stop.opacity = Math.max(0, Math.min(100, Number(e.target.value)));
    render();
  }
});

// Eliminar parada seleccionada (mínimo deben quedar 2 por seguridad matemática)
deleteBtn.addEventListener("click", () => {
  if (stops.length <= 2) return;
  stops = stops.filter((s) => s.id !== selectedStopId);
  selectStop(stops[0].id);
});

// Alternar entre tipos de degradado (Linear / Radial / Conic)
document.querySelectorAll(".type-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".type-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    gradientType = btn.dataset.type;

    // Ocultar sección de ángulo si es de tipo Radial
    angleSection.style.display = gradientType === "radial" ? "none" : "block";
    render();
  });
});

// Control manual del slider de ángulo
angleSlider.addEventListener("input", (e) => {
  angle = Number(e.target.value);
  angleVal.innerText = `${angle}°`;
  document
    .querySelectorAll(".buttons button")
    .forEach((b) => b.classList.remove("active"));
  render();
});

// Asignar ángulo predefinido con las flechas direccionales
function setAngle(deg, btnElement) {
  angle = deg;
  angleSlider.value = deg;
  angleVal.innerText = `${deg}°`;
  document
    .querySelectorAll(".buttons button")
    .forEach((b) => b.classList.remove("active"));
  btnElement.classList.add("active");
  render();
}

// Copiar código resultante al portapapeles con cambio de etiqueta dinámico
function copyText() {
  outputCode.select();
  navigator.clipboard.writeText(outputCode.value);
  const copyBtn = document.getElementById("copy");
  const originalHtml = copyBtn.innerHTML;
  copyBtn.innerHTML = `✓ ${translations[currentLang]["copied"]}`;
  setTimeout(() => (copyBtn.innerHTML = originalHtml), 1500);
}

// --- SISTEMA DE VENTANA FLOTANTE ARRASTRABLE OPTIMIZADO ---
const panel = document.querySelector(".container");
let isDraggingPanel = false;
let offsetX, offsetY;

panel.addEventListener("mousedown", (e) => {
  if (["BUTTON", "INPUT", "TEXTAREA", "I"].includes(e.target.tagName) ||
      e.target.classList.contains("gradient-bar") ||
      e.target.classList.contains("color-stop")) return;

  isDraggingPanel = true;
  const rect = panel.getBoundingClientRect();
  
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;

  panel.style.left = `${rect.left}px`;
  panel.style.top = `${rect.top}px`;
  panel.style.transform = "none";
  panel.style.cursor = "grabbing";
});

document.addEventListener("mousemove", (e) => {
  if (!isDraggingPanel) return;
  panel.style.left = `${e.clientX - offsetX}px`;
  panel.style.top = `${e.clientY - offsetY}px`;
});

document.addEventListener("mouseup", () => {
  if (isDraggingPanel) {
    isDraggingPanel = false;
    panel.style.cursor = "default";
  }
});

// --- DISPARO DE CARGA INICIAL ---
window.addEventListener("load", () => {
  selectStop(1);
  changeLanguage("es"); 
});
