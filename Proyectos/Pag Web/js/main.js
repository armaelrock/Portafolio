// ==========================================================================
// 🧠 ACdesign.com - CONTROL DE TEMA DEFINTIVO (REPARADO POR FIN Y UNIFICADO)
// ==========================================================================

function toggleTheme() {
  // 🎯 CAMBIO CLAVE: Leemos desde la raíz html para ir en sintonía con el CSS
  const root = document.documentElement;
  const themeIcon = document.getElementById("themeIcon");
  const currentTheme = root.getAttribute("data-theme");

  if (currentTheme === "light") {
    // 🌙 CAMBIAR A MODO OSCURO (Quitamos de raíz y de body por seguridad)
    root.removeAttribute("data-theme");
    document.body.removeAttribute("data-theme");
    localStorage.setItem("theme", "dark");

    if (themeIcon) {
      themeIcon.innerHTML = `<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />`;
    }
  } else {
    // ☀️ CAMBIAR A MODO CLARO (Inyectamos en la raíz html)
    root.setAttribute("data-theme", "light");
    document.body.setAttribute("data-theme", "light");
    localStorage.setItem("theme", "light");

    if (themeIcon) {
      themeIcon.innerHTML = `<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14 12a2 2 0 11-4 0 2 2 0 014 0z" />`;
    }
  }
}

// 2. COMPROBACIÓN INMEDIATA AL CARGAR LA PÁGINA (PERSISTENCIA PERFECTA)
(function () {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");

    document.addEventListener("DOMContentLoaded", () => {
      document.body.setAttribute("data-theme", "light");
      const themeIcon = document.getElementById("themeIcon");
      if (themeIcon) {
        themeIcon.innerHTML = `<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14 12a2 2 0 11-4 0 2 2 0 014 0z" />`;
      }
    });
  } else {
    document.documentElement.removeAttribute("data-theme");
    document.addEventListener("DOMContentLoaded", () => {
      const themeIcon = document.getElementById("themeIcon");
      if (themeIcon) {
        themeIcon.innerHTML = `<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />`;
      }
    });
  }
})();
