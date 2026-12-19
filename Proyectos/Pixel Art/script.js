let gridButton = document.getElementById("submit-grid");
let clearGridButton = document.getElementById("clear-grid");
let gridWidth = document.getElementById("width-range");
let gridHeight = document.getElementById("height-range");
let colorButton = document.getElementById("color-input");
let eraseBtn = document.getElementById("erase-btn");
let paintBtn = document.getElementById("paint-btn");
let widthValue = document.getElementById("width-value");
let heightValue = document.getElementById("height-value");
let wrapper = document.querySelector(".wrapper");
let bucketBtn = document.getElementById("bucket-btn");

// Controles de tamaño y acciones
let undoBtn = document.getElementById("undo-btn");
let saveBtn = document.getElementById("save-btn");
let gridSizeSlider = document.getElementById("size-range");
let sizeValue = document.getElementById("size-value");

let events = {
  mouse: { down: "mousedown", move: "mousemove", up: "mouseup" },
  touch: { down: "touchstart", move: "touchmove", up: "touchend" },
};

let deviceType = "";
let draw = false;
let erase = false;
let fillMode = false;
let historyStack = [];

const isTouchDevice = () => {
  try {
    document.createEvent("TouchEvent");
    deviceType = "touch";
    return true;
  } catch (e) {
    deviceType = "mouse";
    return false;
  }
};
isTouchDevice();

const formatNumber = (val) => (parseInt(val) < 10 ? `0${val}` : val);

// Sliders interactivos
gridWidth.addEventListener("input", () => {
  widthValue.innerHTML = formatNumber(gridWidth.value);
});
gridHeight.addEventListener("input", () => {
  heightValue.innerHTML = formatNumber(gridHeight.value);
});

// Control en tiempo real del tamaño de los cuadros
gridSizeSlider.addEventListener("input", () => {
  sizeValue.innerHTML = formatNumber(gridSizeSlider.value);
  let columnas = document.querySelectorAll(".gridCol");
  columnas.forEach((col) => {
    col.style.width = `${gridSizeSlider.value}px`;
    col.style.height = `${gridSizeSlider.value}px`;
  });
});

function eliminarGridExistente() {
  let filas = document.querySelectorAll(".gridRow");
  filas.forEach((fila) => fila.remove());
  historyStack = [];
}

function generarGrid() {
  eliminarGridExistente();
  let currentPixelSize = gridSizeSlider.value;

  for (let i = 0; i < gridHeight.value; i++) {
    let div = document.createElement("div");
    div.classList.add("gridRow");

    for (let j = 0; j < gridWidth.value; j++) {
      let col = document.createElement("div");
      col.classList.add("gridCol");

      col.style.width = `${currentPixelSize}px`;
      col.style.height = `${currentPixelSize}px`;

      col.addEventListener(events[deviceType].down, (e) => {
        guardarEstadoHistorial();

        if (fillMode) {
          let todasLasColumnas = Array.from(document.querySelectorAll(".gridCol"));
          let index = todasLasColumnas.indexOf(col);
          let anchoGrid = parseInt(gridWidth.value);

          let x = index % anchoGrid;
          let y = Math.floor(index / anchoGrid);
          let colorObjetivo = col.style.backgroundColor || "rgb(255, 255, 255)";
          let nuevoColor = colorButton.value;

          let rgbTemporal = document.createElement("div");
          rgbTemporal.style.color = nuevoColor;
          document.body.appendChild(rgbTemporal);
          let nuevoColorRGB = window.getComputedStyle(rgbTemporal).color;
          rgbTemporal.remove();

          if (colorObjetivo !== nuevoColorRGB) {
            floodFill(x, y, colorObjetivo, nuevoColorRGB);
          }
        } else {
          draw = true;
          pintarOBorrar(col);
        }
      });

      col.addEventListener(events[deviceType].move, (e) => {
        if (!draw || fillMode) return;
        let clientX = deviceType === "touch" ? e.touches.clientX : e.clientX;
        let clientY = deviceType === "touch" ? e.touches.clientY : e.clientY;
        let targetElement = document.elementFromPoint(clientX, clientY);

        if (targetElement && targetElement.classList.contains("gridCol")) {
          pintarOBorrar(targetElement);
        }
      });

      div.appendChild(col);
    }
    document.body.appendChild(div);
  }
}

gridButton.addEventListener("click", generarGrid);

function pintarOBorrar(elemento) {
  if (erase) {
    elemento.style.backgroundColor = "#ffffff";
  } else {
    elemento.style.backgroundColor = colorButton.value;
  }
}

window.addEventListener(events[deviceType].up, () => {
  draw = false;
});

eraseBtn.addEventListener("click", () => {
  erase = true;
  fillMode = false;
  eraseBtn.classList.add("active");
  paintBtn.classList.remove("active");
  bucketBtn.classList.remove("active");
});

paintBtn.addEventListener("click", () => {
  erase = false;
  fillMode = false;
  paintBtn.classList.add("active");
  eraseBtn.classList.remove("active");
  bucketBtn.classList.remove("active");
});

bucketBtn.addEventListener("click", () => {
  erase = false;
  fillMode = true;
  bucketBtn.classList.add("active");
  paintBtn.classList.remove("active");
  eraseBtn.classList.remove("active");
});

clearGridButton.addEventListener("click", eliminarGridExistente);
function floodFill(startX, startY, targetColor, replacementColor) {
  let anchoGrid = parseInt(gridWidth.value);
  let altoGrid = parseInt(gridHeight.value);
  let todasLasColumnas = document.querySelectorAll(".gridCol");
  
  let queue = [[startX, startY]];

  while (queue.length > 0) {
    let [x, y] = queue.shift();

    if (x < 0 || x >= anchoGrid || y < 0 || y >= altoGrid) continue;

    let index = y * anchoGrid + x;
    let colActual = todasLasColumnas[index];
    let colorActual = colActual.style.backgroundColor || "rgb(255, 255, 255)";

    if (colorActual === targetColor) {
      colActual.style.backgroundColor = replacementColor;

      queue.push([x + 1, y]);
      queue.push([x - 1, y]);
      queue.push([x, y + 1]);
      queue.push([x, y - 1]);
    }
  }
}

// control Z
function guardarEstadoHistorial() {
  let columnas = document.querySelectorAll(".gridCol");
  let estadoActual = [];
  columnas.forEach((col) => {
    estadoActual.push(col.style.backgroundColor || "#ffffff");
  });
  if (historyStack.length >= 20) historyStack.shift();
  historyStack.push(estadoActual);
}

function desarmarUltimoMovimiento() {
  if (historyStack.length === 0) return;
  let ultimoEstado = historyStack.pop();
  let columnas = document.querySelectorAll(".gridCol");
  columnas.forEach((col, index) => {
    col.style.backgroundColor = ultimoEstado[index];
  });
}

undoBtn.addEventListener("click", desarmarUltimoMovimiento);

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    desarmarUltimoMovimiento();
  }
});

// Guardar png
saveBtn.addEventListener("click", () => {
  let filas = document.querySelectorAll(".gridRow");
  if (filas.length === 0) return;

  let anchoGrid = parseInt(gridWidth.value);
  let altoGrid = parseInt(gridHeight.value);
  let pixelScale = 16;

  let canvas = document.createElement("canvas");
  canvas.width = anchoGrid * pixelScale;
  canvas.height = altoGrid * pixelScale;
  let ctx = canvas.getContext("2d");

  let columnas = document.querySelectorAll(".gridCol");

  columnas.forEach((col, index) => {
    let x = (index % anchoGrid) * pixelScale;
    let y = Math.floor(index / anchoGrid) * pixelScale;

    let color = col.style.backgroundColor;
    if (!color || color === "initial" || color === "transparent" || color === "rgb(255, 255, 255)") {
      ctx.fillStyle = "#ffffff";
    } else {
      ctx.fillStyle = color;
    }

    ctx.fillRect(x, y, pixelScale, pixelScale);
  });

  let link = document.createElement("a");
  link.download = "pixel-art.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// Arrastre de ventana flotante
if (deviceType === "mouse") {
  let isDraggingWindow = false;
  let offsetX, offsetY;
  let windowHandle = document.querySelector(".window-handle");

  windowHandle.addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) return;
    isDraggingWindow = true;
    offsetX = e.clientX - wrapper.getBoundingClientRect().left;
    offsetY = e.clientY - wrapper.getBoundingClientRect().top;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDraggingWindow) return;
    wrapper.style.left = `${e.clientX - offsetX}px`;
    wrapper.style.top = `${e.clientY - offsetY}px`;
  });

  window.addEventListener("mouseup", () => {
    isDraggingWindow = false;
  });
}

// TRADUCCIONES
const dicTraducciones = {
  en: {
    title: "Pixel Generator",
    width: "Grid Width",
    height: "Grid Height",
    size: "Pixel Size (px)",
    color: "Color",
    paint: "✏️ Paint",
    bucket: "🪣 Bucket",
    erase: "🧹 Erase",
    create: "Create Grid",
    clear: "Clear Grid",
    undo: "↩️ Undo",
    save: "💾 Save PNG"
  },
  es: {
    title: "Generador de Píxeles",
    width: "Ancho Regilla",
    height: "Alto Regilla",
    size: "Tamaño Píxel (px)",
    color: "Color",
    paint: "✏️ Pintar",
    bucket: "🪣 Bote",
    erase: "🧹 Borrar",
    create: "Crear Regilla",
    clear: "Limpiar Regilla",
    undo: "↩️ Deshacer",
    save: "💾 Guardar PNG"
  }
};

function cambiarIdioma(idioma) {
  document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`btn-${idioma}`).classList.add('active');

  document.querySelectorAll('[data-translate]').forEach(el => {
    const clave = el.getAttribute('data-translate');
    if (dicTraducciones[idioma][clave]) {
      el.innerHTML = dicTraducciones[idioma][clave];
    }
  });
}

document.getElementById('btn-es').addEventListener('click', () => cambiarIdioma('es'));
document.getElementById('btn-en').addEventListener('click', () => cambiarIdioma('en'));

window.onload = () => {
  gridHeight.value = 30;
  gridWidth.value = 40;
  gridSizeSlider.value = 20;
  widthValue.innerHTML = formatNumber(gridWidth.value);
  heightValue.innerHTML = formatNumber(gridHeight.value);
  sizeValue.innerHTML = formatNumber(gridSizeSlider.value);

  const idiomaNavegador = navigator.language || navigator.userLanguage;
  if (idiomaNavegador.startsWith('es')) {
    cambiarIdioma('es');
  } else {
    cambiarIdioma('en');
  }

  generarGrid();
};
