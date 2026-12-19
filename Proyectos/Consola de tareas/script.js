const inputTarea = document.getElementById("nueva-tarea");
const inputFecha = document.getElementById("fecha-tarea");
const selectPrioridad = document.getElementById("prioridad-tarea");
const btnAgregar = document.getElementById("btn-agregar");
const listaTareas = document.getElementById("lista-tareas");
const btnLang = document.getElementById("btn-lang");
const txtLangDisplay = document.getElementById("txt-lang-display");

// Corrección de enlaces con el HTML
const btnSonido = document.getElementById("btn-sound");
const btnAvisos = document.getElementById("btn-avisos");
const txtAvisosDisplay = document.getElementById("txt-avisos-display");

const resumenTareas = document.getElementById("resumen-tareas");
const barraProgreso = document.getElementById("barra-progreso");

let tareas = JSON.parse(localStorage.getItem("misTareasAgenda")) || [];
let filtroActual = "todas";
let sonidoActivo = true;
let idiomaActual = "es";

// --- DICCIONARIO DE TRADUCCIÓN BILINGÜE ---
const traducciones = {
  es: {
    titulo: "📒 Consola de tareas",
    todas: "Todas",
    pendientes: "Pendientes",
    listas: "Listas",
    seccion: "Mis Tareas",
    lang: "🌐 IDIOMA: ESP",
    sfxOn: "🔊 SFX: ON",
    sfxOff: "🔇 SFX: OFF",
    avisosOn: "🔔 Avisos: ON",
    avisosOff: "🔔 Avisos",
    placeholder: "Escribe una nueva tarea...",
    labelFecha: "Fecha y hora límite",
    labelPrioridad: "Prioridad",
    pBaja: "Baja",
    pMedia: "Normal",
    pAlta: "Urgente",
    btnAgregar: "Agregar Tarea",
    sinFecha: "Sin fecha límite",
    vencida: "[VENCIDA]",
    pronto: "[PRONTO]",
    vacio: "// No hay tareas en esta vista.",
    completadas: "completadas",
  },
  en: {
    titulo: "📒 Task Console",
    todas: "All",
    pendientes: "Pending",
    listas: "Done",
    seccion: "My Tasks",
    lang: "🌐 LANG: ENG",
    sfxOn: "🔊 SFX: ON",
    sfxOff: "🔇 SFX: OFF",
    avisosOn: "🔔 Alerts: ON",
    avisosOff: "🔔 Alerts",
    placeholder: "Write a new task...",
    labelFecha: "Deadline date & time",
    labelPrioridad: "Priority",
    pBaja: "Low",
    pMedia: "Normal",
    pAlta: "Urgent",
    btnAgregar: "Add Task",
    sinFecha: "No deadline",
    vencida: "[OVERDUE]",
    pronto: "[SOON]",
    vacio: "// No tasks found in this view.",
    completadas: "completed",
  },
};

// --- MOTOR DE SONIDO REGENERATIVO DE 8 BITS (Web Audio API) MI ESTILO ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function reproducirSonido(tipo) {
  if (!sonidoActivo) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const ahora = audioCtx.currentTime;

  if (tipo === "agregar") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, ahora);
    osc.frequency.exponentialRampToValueAtTime(880, ahora + 0.12);
    gain.gain.setValueAtTime(0.15, ahora);
    gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.12);
    osc.start(ahora);
    osc.stop(ahora + 0.12);
  } else if (tipo === "completar") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ahora);
    osc.frequency.setValueAtTime(880, ahora + 0.08);
    gain.gain.setValueAtTime(0.15, ahora);
    gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.2);
    osc.start(ahora);
    osc.stop(ahora + 0.2);
  } else if (tipo === "posponer") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, ahora);
    gain.gain.setValueAtTime(0.1, ahora);
    gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.08);
    osc.start(ahora);
    osc.stop(ahora + 0.08);
  } else if (tipo === "eliminar") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, ahora);
    osc.frequency.exponentialRampToValueAtTime(120, ahora + 0.15);
    gain.gain.setValueAtTime(0.1, ahora);
    gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.15);
    osc.start(ahora);
    osc.stop(ahora + 0.15);
  } else if (tipo === "tab") {
    osc.type = "square";
    osc.frequency.setValueAtTime(600, ahora);
    gain.gain.setValueAtTime(0.04, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.04);
    osc.start(ahora);
    osc.stop(ahora + 0.04);
  }
}

// --- CONTROLES DE LA INTERFAZ DE USUARIO ---
if (btnSonido) {
  btnSonido.addEventListener("click", () => {
    sonidoActivo = !sonidoActivo;
    const t = traducciones[idiomaActual];
    btnSonido.querySelector("span").textContent = sonidoActivo
      ? t.sfxOn
      : t.sfxOff;
    btnSonido.classList.toggle("activo", sonidoActivo);
    if (sonidoActivo) reproducirSonido("tab");
  });
  btnSonido.classList.add("activo");
}

if (btnLang) {
  btnLang.addEventListener("click", () => {
    idiomaActual = idiomaActual === "es" ? "en" : "es";
    reproducirSonido("tab");
    aplicarIdioma();
    mostrarTareas();
  });
}

function aplicarIdioma() {
  const t = traducciones[idiomaActual];
  const tituloApp = document.querySelector(".titulo-app");
  if (tituloApp) tituloApp.textContent = t.titulo;

  const tituloSeccion = document.getElementById("titulo-seccion");
  if (tituloSeccion) tituloSeccion.textContent = t.seccion;

  const pestanas = document.querySelectorAll(".pestana");
  if (pestanas.length >= 3) {
    pestanas[0].textContent = t.todas;
    pestanas[1].textContent = t.pendientes;
    pestanas[2].textContent = t.listas;
  }

  if (txtLangDisplay) txtLangDisplay.textContent = t.lang;

  if (btnSonido) {
    const spanSound = btnSonido.querySelector("span") || btnSonido;
    spanSound.textContent = sonidoActivo ? t.sfxOn : t.sfxOff;
  }

  if (btnAvisos) {
    const spanAvisos = btnAvisos.querySelector("span") || btnAvisos;
    spanAvisos.textContent =
      "Notification" in window && Notification.permission === "granted"
        ? t.avisosOn
        : t.avisosOff;
  }

  if (inputTarea) inputTarea.placeholder = t.placeholder;

  const etiquetas = document.querySelectorAll(".etiqueta-campo");
  if (etiquetas.length >= 2) {
    etiquetas[0].textContent = t.labelFecha;
    etiquetas[1].textContent = t.labelPrioridad;
  }

  if (selectPrioridad) {
    const opciones = selectPrioridad.options;
    if (opciones.length >= 3) {
      opciones[0].textContent = t.pBaja;
      opciones[1].textContent = t.pMedia;
      opciones[2].textContent = t.pAlta;
    }
  }

  if (btnAgregar) btnAgregar.textContent = t.btnAgregar;
}

// --- SISTEMA DE NOTIFICACIONES ---
if (btnAvisos) {
  btnAvisos.addEventListener("click", () => {
    reproducirSonido("tab");
    if (!("Notification" in window)) {
      alert(
        idiomaActual === "es"
          ? "Tu navegador no soporta notificaciones."
          : "Your browser does not support notifications.",
      );
      return;
    }
    Notification.requestPermission().then(() => {
      actualizarBotonPermiso();
    });
  });
}

function actualizarBotonPermiso() {
  if (
    btnAvisos &&
    "Notification" in window &&
    Notification.permission === "granted"
  ) {
    txtAvisosDisplay.textContent = traducciones[idiomaActual].avisosOn;
    btnAvisos.classList.add("activo");
  }
}

function cambiarFiltro(nuevoFiltro, boton) {
  reproducirSonido("tab");
  filtroActual = nuevoFiltro;
  document
    .querySelectorAll(".pestana")
    .forEach((p) => p.classList.remove("activa"));
  boton.classList.add("activa");
  mostrarTareas();
}

btnAgregar.addEventListener("click", agregarTarea);
inputTarea.addEventListener("keypress", (e) => {
  if (e.key === "Enter") agregarTarea();
});

inputFecha.addEventListener("click", () => {
  if ("showPicker" in HTMLInputElement.prototype) {
    inputFecha.showPicker();
  }
});

function agregarTarea() {
  const texto = inputTarea.value.trim();
  const fecha = inputFecha.value;
  const prioridad = selectPrioridad.value;
  if (texto === "") return;

  reproducirSonido("agregar");

  tareas.push({
    texto: texto,
    fecha: fecha,
    prioridad: prioridad,
    completada: false,
    notificada: false,
  });

  inputTarea.value = "";
  inputFecha.value = "";
  selectPrioridad.value = "media";
  guardarYMostrar();
}

function alternarCompletada(indice) {
  tareas[indice].completada = !tareas[indice].completada;
  reproducirSonido(tareas[indice].completada ? "completar" : "posponer");
  guardarYMostrar();
}

function posponerTarea(indice, evento) {
  if (evento) evento.stopPropagation();

  reproducirSonido("posponer");
  let fechaBase = tareas[indice].fecha
    ? new Date(tareas[indice].fecha)
    : new Date();
  fechaBase.setDate(fechaBase.getDate() + 1);

  const offset = fechaBase.getTimezoneOffset() * 60000;
  const fechaLocal = new Date(fechaBase.getTime() - offset)
    .toISOString()
    .slice(0, 16);

  tareas[indice].fecha = fechaLocal;
  tareas[indice].notificada = false;
  guardarYMostrar();
}

function eliminarTarea(indice, evento) {
  if (evento) evento.stopPropagation();

  reproducirSonido("eliminar");
  tareas.splice(indice, 1);
  guardarYMostrar();
}

function guardarYMostrar() {
  localStorage.setItem("misTareasAgenda", JSON.stringify(tareas));
  mostrarTareas();
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return traducciones[idiomaActual].sinFecha;
  const fechaObj = new Date(fechaStr);
  return fechaObj.toLocaleString(idiomaActual === "es" ? "es-MX" : "en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function actualizarProgreso() {
  const total = tareas.length;
  const completadas = tareas.filter((t) => t.completada).length;
  const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);

  resumenTareas.textContent = `${completadas} ${idiomaActual === "es" ? "de" : "of"} ${total} ${traducciones[idiomaActual].completadas} (${porcentaje}%)`;
  barraProgreso.style.width = `${porcentaje}%`;
}

function mostrarTareas() {
  listaTareas.innerHTML = "";
  actualizarProgreso();

  const ahora = new Date();
  const unDiaEnMs = 24 * 60 * 60 * 1000;
  let visibles = 0;
  const t = traducciones[idiomaActual];

  tareas.forEach((tarea, indice) => {
    if (filtroActual === "pendientes" && tarea.completada) return;
    if (filtroActual === "completadas" && !tarea.completada) return;
    visibles++;

    const li = document.createElement("li");
    li.classList.add(`prioridad-${tarea.prioridad || "media"}`);
    if (tarea.completada) li.classList.add("completada");

    let estadoClase = "";
    let estadoTexto = "";

    if (tarea.fecha && !tarea.completada) {
      const tiempoRestante = new Date(tarea.fecha) - ahora;
      if (tiempoRestante < 0) {
        estadoClase = "vencida";
        estadoTexto = t.vencida;
      } else if (tiempoRestante <= unDiaEnMs) {
        estadoClase = "proxima";
        estadoTexto = t.pronto;
      }
    }

    li.innerHTML = `
      <div class="info-tarea" onclick="alternarCompletada(${indice})">
        <span class="texto-tarea">${tarea.texto}</span>
        <span class="fecha-etiqueta ${estadoClase}">
          ${formatearFecha(tarea.fecha)} ${estadoTexto}
        </span>
      </div>
      <div class="acciones">
        <button class="btn-posponer" onclick="posponerTarea(${indice}, event)" title="Posponer 1 día">+1d</button>
        <button class="btn-eliminar" onclick="eliminarTarea(${indice}, event)" title="Eliminar">X</button>
      </div>
    `;
    listaTareas.appendChild(li);
  });

  if (visibles === 0) {
    listaTareas.innerHTML = `<div class="estado-vacio">${t.vacio}</div>`;
  }
}

// --- CRON DE VERIFICACIÓN EN SEGUNDO PLANO ---
setInterval(() => {
  const ahora = new Date();
  const unDiaEnMs = 24 * 60 * 60 * 1000;
  let huboCambios = false;

  tareas.forEach((tarea) => {
    if (tarea.fecha && !tarea.completada && !tarea.notificada) {
      const tiempoRestante = new Date(tarea.fecha) - ahora;
      if (tiempoRestante > 0 && tiempoRestante <= unDiaEnMs) {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(
            idiomaActual === "es" ? "⚠️ Tarea Próxima" : "⚠️ Upcoming Task",
            {
              body: `${tarea.texto} - ${formatearFecha(tarea.fecha)}`,
              icon: "img/ACdeisng.ico",
            },
          );
          tarea.notificada = true;
          huboCambios = true;
        }
      }
    }
  });

  if (huboCambios) guardarYMostrar();
}, 60000);

// --- ARRANQUE DE LA MATRIZ RECARGADA ---
actualizarBotonPermiso();
aplicarIdioma();
mostrarTareas();
