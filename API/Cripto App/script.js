
// 1. ESTADO GLOBAL, TRADUCCIONES Y RESPALDO (FALLBACK)

let currentLang = "es"; 
let currentCurrency = "MXN"; 
let selectedCoin = "bitcoin";
let usdToMxnRate = 19.87;

const translations = {
  es: {
    title: "Resumen de Terminal de Mercado",
    pageTitle: "Terminal Analítica Cripto NYSE",
    days: {
      Mon: "Lun",
      Tue: "Mar",
      Wed: "Mié",
      Thu: "Jue",
      Fri: "Vie",
      Sat: "Sáb",
      Sun: "Dom",
    },
  },
  en: {
    title: "Market Terminal Overview",
    pageTitle: "NYSE Crypto Analytics Terminal",
    days: {
      Mon: "Mon",
      Tue: "Tue",
      Wed: "Wed",
      Thu: "Thu",
      Fri: "Fri",
      Sat: "Sat",
      Sun: "Sun",
    },
  },
};

const fallbackHistoryUSD = {
  bitcoin: {
    labels: ["01:00", "04:00", "08:00", "12:00", "16:00", "18:00"],
    prices: [44600, 44850, 44500, 45100, 44900, 44990],
  },
  tether: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    prices: [1.001, 0.999, 1.0, 0.998, 1.002, 1.0],
  },
  ethereum: {
    labels: ["01:00", "04:00", "08:00", "12:00", "16:00", "18:00"],
    prices: [2250, 2210, 2240, 2225, 2235, 2232.93],
  },
  litecoin: {
    labels: ["01:00", "04:00", "08:00", "12:00", "16:00", "18:00"],
    prices: [54.1, 53.5, 52.8, 52.2, 52.05, 52.02],
  },
  cardano: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    prices: [0.195, 0.19, 0.188, 0.184, 0.182, 0.181],
  },
  dogecoin: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    prices: [0.076, 0.074, 0.075, 0.072, 0.073, 0.071],
  },
};

let livePrices = {};
let liveHistory = {};
window.activeChart = null;


// 2. CONEXIÓN A LA API REAL DE COINGECKO (PRECIOS + HISTORIAL)

function getCoinGeckoBaseUrl() {
  const protocol = "https://";
  const host = ["api", "coingecko", "com"].join(".");
  const path = "/api/v3";
  return protocol + host + path;
}

async function fetchLiveMarketData() {
  const coinIds = "bitcoin,tether,ethereum,litecoin,cardano,dogecoin";
  const url = `${getCoinGeckoBaseUrl()}/simple/price?ids=${coinIds}&vs_currencies=usd,mxn&include_24hr_change=true`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Error al conectar con CoinGecko");
    const data = await response.json();

    livePrices = data;

    if (data.tether && data.tether.mxn && data.tether.usd) {
      usdToMxnRate = data.tether.mxn / data.tether.usd;
    } else if (data.bitcoin && data.bitcoin.mxn && data.bitcoin.usd) {
      usdToMxnRate = data.bitcoin.mxn / data.bitcoin.usd;
    }

    renderCryptoTerminal();
    await fetchCoinChartHistory(selectedCoin);
  } catch (error) {
    console.warn("Usando datos de respaldo temporalmente:", error);
    for (const [coin, info] of Object.entries(fallbackHistoryUSD)) {
      const lastUsd = info.prices[info.prices.length - 1];
      livePrices[coin] = {
        usd: lastUsd,
        mxn: lastUsd * usdToMxnRate,
        usd_24h_change: -0.25,
        mxn_24h_change: -0.25,
      };
    }
    renderCryptoTerminal();
    updateChart(selectedCoin);
  }
}

async function fetchCoinChartHistory(coinName) {
  const currencyLower = currentCurrency.toLowerCase();
  const cacheKey = `${coinName}_${currencyLower}`;

  if (liveHistory[cacheKey]) {
    updateChart(coinName);
    return;
  }

  try {
    const url = `${getCoinGeckoBaseUrl()}/coins/${coinName}/market_chart?vs_currency=${currencyLower}&days=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Límite de peticiones en historial");
    const data = await response.json();

    const pricesRaw = data.prices || [];
    const step = Math.max(1, Math.floor(pricesRaw.length / 8));
    const labels = [];
    const prices = [];

    for (let i = 0; i < pricesRaw.length; i += step) {
      const [timestamp, price] = pricesRaw[i];
      const date = new Date(timestamp);
      const hours = date.getHours().toString().padStart(2, "0");
      const mins = date.getMinutes().toString().padStart(2, "0");
      labels.push(`${hours}:${mins}`);
      prices.push(price);
    }

    liveHistory[cacheKey] = { labels, prices };
  } catch (error) {
    console.warn(`Usando curva base escalada para ${coinName}:`, error);
  }

  updateChart(coinName);
}


// 3. FUNCIÓN PARA DIBUJAR LA GRÁFICA EN MXN O USD

function updateChart(coinName) {
  const canvasElement = document.getElementById("cryptoChart");
  if (!canvasElement || typeof Chart === "undefined") return;

  const ctx = canvasElement.getContext("2d");
  const currencyLower = currentCurrency.toLowerCase();
  const cacheKey = `${coinName}_${currencyLower}`;

  let labels, prices;

  if (liveHistory[cacheKey]) {
    labels = liveHistory[cacheKey].labels;
    prices = liveHistory[cacheKey].prices;
  } else {
    const base = fallbackHistoryUSD[coinName];
    const multiplier = currentCurrency === "MXN" ? usdToMxnRate : 1;
    labels = base.labels.map(
      (lbl) => translations[currentLang].days[lbl] || lbl,
    );
    prices = base.prices.map((p) =>
      Number((p * multiplier).toFixed(p < 1 ? 4 : 2)),
    );
  }

  if (window.activeChart && typeof window.activeChart.destroy === "function") {
    window.activeChart.destroy();
  }

  const gradientFill = ctx.createLinearGradient(0, 0, 0, 350);
  gradientFill.addColorStop(0, "rgba(0, 240, 255, 0.25)");
  gradientFill.addColorStop(0.5, "rgba(30, 64, 175, 0.1)");
  gradientFill.addColorStop(1, "rgba(0, 0, 0, 0)");

  const locale = currentCurrency === "MXN" ? "es-MX" : "en-US";

  window.activeChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: `${coinName.toUpperCase()} (${currentCurrency})`,
          data: prices,
          borderColor: "#00f0ff",
          borderWidth: 3,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#00f0ff",
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: gradientFill,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              const val = context.parsed.y;
              const formatted = val.toLocaleString(locale, {
                minimumFractionDigits: val < 1 ? 4 : 2,
                maximumFractionDigits: val < 1 ? 4 : 2,
              });
              return ` $${formatted} ${currentCurrency}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.04)" },
          ticks: { color: "#64748b" },
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.04)" },
          ticks: {
            color: "#64748b",
            callback: function (value) {
              if (value >= 1000) {
                return "$" + (value / 1000).toFixed(0) + "k";
              }
              return (
                "$" + value.toLocaleString(locale, { maximumFractionDigits: 3 })
              );
            },
          },
        },
      },
    },
  });
}

// 4. FUNCIÓN PARA PINTAR LAS TARJETAS EN MXN O USD
function renderCryptoTerminal() {
  const cryptoList = document.getElementById("crypto-list");
  if (!cryptoList) return;

  const coins = [
    "bitcoin",
    "tether",
    "ethereum",
    "litecoin",
    "cardano",
    "dogecoin",
  ];
  const currencyKey = currentCurrency.toLowerCase();
  const changeKey = `${currencyKey}_24h_change`;
  const locale = currentCurrency === "MXN" ? "es-MX" : "en-US";

  cryptoList.innerHTML = "";

  for (let coin of coins) {
    const coinInfo = livePrices[coin];
    if (!coinInfo) continue;

    const price = coinInfo[currencyKey];
    const rawChange = coinInfo[changeKey] ?? coinInfo.usd_24h_change ?? 0;
    const change = rawChange.toFixed(4);

    const formattedPrice = price.toLocaleString(locale, {
      minimumFractionDigits: price < 1 ? 3 : 2,
      maximumFractionDigits: price < 1 ? 4 : 2,
    });

    const isSelected = coin === selectedCoin;

    cryptoList.innerHTML += `
      <div class="coin ${rawChange < 0 ? "falling" : "rising"}" data-coin="${coin}" style="cursor: pointer; opacity: ${isSelected ? "1" : "0.55"};">
        <div class="coin-logo">
          <img src="img/${coin}.png" onerror="this.src='https://coingecko.com'">
        </div>
        <div class="coin-name">
          <h3>${coin}</h3>
          <span>/${currentCurrency}</span>
        </div>
        <div class="coin-price">
          <span class="price">$${formattedPrice}</span>
          <span class="change">${rawChange > 0 ? "+" : ""}${change}%</span>
        </div>
      </div>
    `;
  }

  document.querySelectorAll(".coin").forEach((card) => {
    card.addEventListener("click", function () {
      selectedCoin = this.getAttribute("data-coin");

      document
        .querySelectorAll(".coin")
        .forEach((c) => (c.style.opacity = "0.55"));
      this.style.opacity = "1";

      fetchCoinChartHistory(selectedCoin);
    });
  });
}


// 5. SELECTOR DE BANDERAS (MÉXICO ES/MXN <-> EE. UU. EN/USD)
function setupFlagButtons() {
  const buttons = document.querySelectorAll(".flag-btn");
  const titleEl = document.getElementById("terminal-title");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      currentLang = btn.getAttribute("data-lang");
      currentCurrency = btn.getAttribute("data-currency");

      document.documentElement.lang = currentLang;
      document.title = translations[currentLang].pageTitle;
      if (titleEl) {
        titleEl.textContent = translations[currentLang].title;
      }

      renderCryptoTerminal();
      fetchCoinChartHistory(selectedCoin);
    });
  });
}


// 6. INICIALIZADOR PRINCIPAL

window.addEventListener("load", () => {
  setupFlagButtons();
  fetchLiveMarketData();

  setInterval(fetchLiveMarketData, 60000);
});
