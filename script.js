const API_URL = "https://github.com";
const DEFAULT_USER = "armaelrock";
const MAX_REPOS = 6;
const MAX_LANGUAGES = 6;

// Tus proyectos locales dentro de la carpeta portafolio/
const PROYECTOS_LOCALES = [
  {
    numero: "#01",
    imagen: "img/preview-gamer.jpg",
    titulo: "Proyecto Gamer",
    descripcion:
      "Interfaz temática enfocada en gaming con diseño visual de alto impacto y estructura responsiva.",
    puntos: ["HTML5 Semántico", "CSS Grid & Flexbox", "Diseño UI Responsivo"],
    demo: "Games/Verdad O Reto/index.html",
    codigo: "https://github.com/armaelrock/Portafolio/tree/main/Games",
  },
  {
    numero: "#02",
    imagen: "img/preview-api.jpg",
    titulo: "Consumo de API & Mapas",
    descripcion:
      "Aplicación dinámica que consulta y renderiza datos y mapas interactivos en tiempo real.",
    puntos: ["JavaScript Moderno", "Integración de API", "Manejo del DOM"],
    demo: "API/App Clima/index.html",
    codigo: "https://github.com/armaelrock/Portafolio/tree/main/API",
  },
  {
    numero: "#03",
    imagen: "img/preview-proyectos.jpg",
    titulo: "Multi-Step Form & Pixel Art",
    descripcion:
      "Formulario interactivo dividido por pasos con validaciones e ilustraciones creadas con CSS puro.",
    puntos: ["Validación por Pasos", "CSS Pixel Art", "Eventos y Estados JS"],
    demo: "Proyectos/Pixel Art/index.html",
    codigo: "https://github.com/armaelrock/Portafolio/tree/main/Proyectos",
  },
];

// Tus fotos dentro de la carpeta img/ (cambia los nombres por los de tus archivos reales)
const DISENOS_GRAFICOS = [
  {
    portada: "img/ciobanus/portada.jpg",
    titulo: "Ciobanu's · Identidad Completa de Restaurante",
    galeria: [
      "img/ciobanus/portada.jpg",
      "img/ciobanus/menu2.jpg",
      "img/ciobanus/menunavideno.jpg",
      "img/ciobanus/apps.jpg",
      "img/ciobanus/diseno1.jpg",
      "img/ciobanus/diseno2.jpg",
      "img/ciobanus/14febrero.jpg",
      "img/ciobanus/fachada.jpg",
    ],
  },
  {
    portada: "img/solarian/portada.jpg",
    titulo: "Solarian · Arte Discográfico y Merch",
    galeria: [
      "img/solarian/portada.jpg",
      "img/solarian/portada2.jpg",
      "img/solarian/SencilloLPportada.jpg",
      "img/solarian/playera3.jpg",
      "img/solarian/playera5.jpg",
      "img/solarian/flayer.jpg",
    ],
  },
  {
    portada: "img/avetejedora/portada.jpg",
    titulo: "Ave Tejedora · Branding e Ilustración",
    galeria: [
      "img/avetejedora/portada.jpg",
      "img/avetejedora/etiqueta.jpg",
      "img/avetejedora/tarjetas.jpg",
    ],
  },
];

// Y aquí empieza su propia lista aparte para Dibujos:
const DIBUJOS = [
  {
    portada: "img/dibujos/dibujo-digital-1.jpg",
    titulo: "Ilustración & Diseño para Tatuajes",
    galeria: [
      "img/dibujos/dibujo-digital-1.jpg",
      "img/dibujos/dibujo-digital-2.jpg",
      "img/dibujos/dibujo-1.jpg",
      "img/dibujos/dibujo-2.jpg",
      "img/dibujos/dibujo-3.jpg",
      "img/dibujos/dibujo-4.jpg",
      "img/dibujos/dibujo-5.jpg",
      "img/dibujos/dibujo-6.jpg",
      "img/dibujos/dibujo-7.jpg",
      "img/dibujos/dibujo-8.jpg",
      "img/dibujos/dibujo-9.jpg",
      "img/dibujos/dibujo-10.jpg",
      "img/dibujos/dibujo-11.jpg",
      "img/dibujos/dibujo-12.jpg",
      "img/dibujos/dibujo-13.jpg",
    ],
  },
];

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#663399",
  Python: "#3572a5",
  Vue: "#41b883",
  Astro: "#ff5a03",
  Otros: "#6e7681",
};

const dateFormatter = new Intl.DateTimeFormat("es", { dateStyle: "long" });
const numberFormatter = new Intl.NumberFormat("es", { notation: "compact" });
const relativeFormatter = new Intl.RelativeTimeFormat("es", {
  numeric: "auto",
});

const result = document.querySelector("#result");

function getLanguageColor(name) {
  return LANGUAGE_COLORS[name] || "#d91e18";
}

function formatRelative(date) {
  const seconds = (new Date(date) - Date.now()) / 1000;
  const UNITS = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, amount] of UNITS) {
    if (Math.abs(seconds) >= amount) {
      return relativeFormatter.format(Math.round(seconds / amount), unit);
    }
  }
  return relativeFormatter.format(Math.round(seconds), "second");
}

function escapeHTML(text = "") {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function countLanguages(repos) {
  const counts = repos.reduce((acc, repo) => {
    if (!repo.language) return acc;
    acc[repo.language] = (acc[repo.language] ?? 0) + 1;
    return acc;
  }, {});

  const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a);
  const total = sorted.reduce((sum, [, count]) => sum + count, 0);
  if (total === 0) return [];

  return sorted.slice(0, MAX_LANGUAGES).map(([name, count]) => ({
    name,
    count,
    percent: (count / total) * 100,
  }));
}

function renderLoading() {
  if (!result) return;
  result.innerHTML = `
    <div class="profile-layout" aria-busy="true">
      <div class="skeleton" style="height: 460px"></div>
      <div class="content">
        <div class="skeleton" style="height: 96px"></div>
        <div class="repos">
          ${'<div class="skeleton" style="height: 110px"></div>'.repeat(4)}
        </div>
      </div>
    </div>
  `;
}

function renderPortfolio({ user = null, repos = [] }) {
  if (!result) return;
  const languages = countLanguages(repos);
  const topRepos = repos.filter((r) => !r.fork).slice(0, MAX_REPOS);

  const languagesHTML =
    languages.length === 0
      ? `<p class="meta">Diseño Gráfico · UI/UX · HTML5 · CSS3 · JavaScript</p>`
      : `
      <div class="lang-bar">
        ${languages.map(({ name, percent }) => `<span style="width: ${percent}%; background: ${getLanguageColor(name)}"></span>`).join("")}
      </div>
      <ul class="lang-legend">
        ${languages
          .map(
            ({ name, percent, count }) => `
          <li><i style="background: ${getLanguageColor(name)}"></i>${escapeHTML(name)} <small>${percent.toFixed(1)}% · ${count}</small></li>
        `,
          )
          .join("")}
      </ul>
    `;

  const drawingsHTML = DIBUJOS.map(
    (item, index) => `
  <figure class="gallery-item" onclick="openProjectGallery(${index}, 'dibujos')">
    <img src="${escapeHTML(item.portada)}" alt="${escapeHTML(item.titulo)}" loading="lazy">
    <figcaption>${escapeHTML(item.titulo)}</figcaption>
  </figure>
`,
  ).join("");

  const localHTML = PROYECTOS_LOCALES.map(
    (item) => `
    <article class="dev-card">
      <a href="${escapeHTML(item.demo)}" target="_blank" rel="noopener noreferrer" class="dev-thumb">
        <img src="${escapeHTML(item.imagen)}" alt="Captura de ${escapeHTML(item.titulo)}" loading="lazy">
        <span class="dev-num">${escapeHTML(item.numero)}</span>
      </a>
      <div class="dev-body">
        <h3>${escapeHTML(item.titulo)}</h3>
        <p>${escapeHTML(item.descripcion)}</p>
        <ul class="dev-tags">
          ${item.puntos.map((p) => `<li>${escapeHTML(p)}</li>`).join("")}
        </ul>
        <div class="card-buttons">
          <a href="${escapeHTML(item.demo)}" target="_blank" rel="noopener noreferrer" class="btn-demo">Demo</a>
          <a href="${escapeHTML(item.codigo)}" target="_blank" rel="noopener noreferrer" class="btn-code">Código</a>
        </div>
      </div>
    </article>
  `,
  ).join("");

  const reposHTML =
    topRepos.length === 0
      ? ""
      : `
      <section>
        <h2>⭐ Repositorios en GitHub</h2>
        <div class="repos">
          ${topRepos
            .map(
              (repo) => `
            <a class="repo" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener">
              <h3>${escapeHTML(repo.name)}</h3>
              <p>${escapeHTML(repo.description ?? "Proyecto desarrollado en GitHub")}</p>
              <footer>
                ${repo.language ? `<span class="repo-lang"><i style="background: ${getLanguageColor(repo.language)}"></i>${escapeHTML(repo.language)}</span>` : ""}
                <span>⭐ ${numberFormatter.format(repo.stargazers_count)}</span>
                <span>${formatRelative(repo.pushed_at ?? repo.updated_at)}</span>
              </footer>
            </a>
          `,
            )
            .join("")}
        </div>
      </section>
    `;

  const galleryHTML = DISENOS_GRAFICOS.map(
    (item, index) => `
    <figure class="gallery-item" onclick="openProjectGallery(${index})">
      <img src="${escapeHTML(item.portada)}" alt="${escapeHTML(item.titulo)}" loading="lazy">
      <figcaption>${escapeHTML(item.titulo)}</figcaption>
    </figure>
  `,
  ).join("");

  result.innerHTML = `
    <div class="profile-layout">
      <aside class="card profile">
        <img src="img/logo.jpg" alt="Logotipo AC Graphic Designer" width="220" height="220">
        <h1>AC Design</h1>
        <p class="login">Diseñador Gráfico · Pre-prensa Digital · Frontend Dev</p>
        <p class="bio">
          Más de 15 años de experiencia profesional en diseño gráfico y pre-prensa digital, trasladando esa precisión técnica, control de color y rigor visual al desarrollo web moderno.
        </p>
        <div class="stats">
          <div><strong>+15</strong><span>años exp.</span></div>
          <div><strong>Pre-prensa</strong><span>&amp; UI/UX</span></div>
          <div><strong>${user ? numberFormatter.format(user.public_repos) : "4+"}</strong><span>repos</span></div>
        </div>
        <ul class="meta">
          <li>🖨️ +15 años en Pre-prensa Digital y Producción</li>
          <li>📍 Estado de México / Remoto</li>
          <li>💼 Disponible para proyectos independientes</li>
          ${user ? `<li>📅 En GitHub desde el ${dateFormatter.format(new Date(user.created_at))}</li>` : ""}
        </ul>
      </aside>

      <div class="content">
        <section class="card">
          <h2>Stack creativo y lenguajes</h2>
          ${
            languages.length === 0
              ? `<p class="meta">Pre-prensa Digital · Diseño Gráfico · UI/UX · HTML5 · CSS3 · JavaScript</p>`
              : languagesHTML
          }
    
        </section>

        <section id="proyectos-locales">
          <h2>🚀 Proyectos Destacados (Demos en Vivo)</h2>
          <div class="repos">${localHTML}</div>
        </section>

        ${reposHTML}

        <section id="galeria-diseno">
          <h2>🎨 Portafolio de Diseño Gráfico</h2>
          <div class="gallery-grid">${galleryHTML}</div>
        </section>

        <section id="galeria-dibujos">
          <h2>✏️ Ilustración &amp; Dibujo</h2>
          <div class="gallery-grid">${drawingsHTML}</div>
        </section>
      </div>
    </div>
  `;
}

let currentGallery = [];
let currentPhotoIndex = 0;
let currentGalleryTitle = "";

function updateLightboxView() {
  const imgEl = document.getElementById("lightbox-img");
  const capEl = document.getElementById("lightbox-caption");
  imgEl.src = currentGallery[currentPhotoIndex];
  const counter =
    currentGallery.length > 1
      ? ` (${currentPhotoIndex + 1} de ${currentGallery.length})`
      : "";
  capEl.textContent = `${currentGalleryTitle}${counter}`;
}

window.openProjectGallery = function (projectIndex, tipo = "diseno") {
  const lista = tipo === "dibujos" ? DIBUJOS : DISENOS_GRAFICOS;
  const project = lista[projectIndex];
  if (!project) return;
  currentGallery = project.galeria;
  currentPhotoIndex = 0;
  currentGalleryTitle = project.titulo;
  updateLightboxView();
  document.getElementById("lightbox").classList.add("active");
};

window.changePhoto = function (step, event) {
  event.stopPropagation(); // Evita que se cierre el modal al dar clic en los botones
  if (currentGallery.length <= 1) return;
  currentPhotoIndex =
    (currentPhotoIndex + step + currentGallery.length) % currentGallery.length;
  updateLightboxView();
};

window.closeLightbox = function () {
  document.getElementById("lightbox").classList.remove("active");
};

async function init() {
  renderLoading();
  try {
    const userRes = await fetch(
      `${API_URL}/users/${encodeURIComponent(DEFAULT_USER)}`,
    );
    if (!userRes.ok) throw new Error("Usuario no encontrado aún");
    const user = await userRes.json();

    const reposRes = await fetch(
      `${API_URL}/users/${encodeURIComponent(DEFAULT_USER)}/repos?sort=updated&per_page=100`,
    );
    const repos = reposRes.ok ? await reposRes.json() : [];

    renderPortfolio({ user, repos });
  } catch {
    renderPortfolio({ user: null, repos: [] });
  }
}

init();
