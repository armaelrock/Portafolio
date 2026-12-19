let currentLang = "es";

const translations = {
  es: {
    langBtn: "IDIOMA: ESP",
    title: "CONSOLA DE COTIZACIONES",
    subtitle: "Datos financieros sincronizados al 100%",
    addExpenseTitle: "COSTOS / GASTOS",
    itemLabel: "Nombre del producto:",
    itemPlaceholder: "Producto o servicio",
    qtyLabel: "Cantidad / Unidades:",
    priceLabel: "Precio unitario:",
    pricePlaceholder: "$ 100.00",
    addExpenseBtn: "Agregar Costo",
    budgetTitle: "PRECIO Y MARGEN",
    totalCostsLabel: "Total de cantidades y precio unitario:",
    percentLabel: "Porcentaje de ganancia (%):",
    percentPlaceholder: "Ej. % 30",
    calcBtn: "Calcular",
    budgetLabel: "Precio total al cliente ($):",
    setBudgetBtn: "Guardar Cotización",
    statBudget: "PRECIO AL CLIENTE",
    statExpenses: "COSTO TOTAL",
    statBalance: "GANANCIA NETA",
    listTitle: "DESGLOSE DE COSTOS",
    exportBtn: "Exportar Excel / CSV",
  },
  en: {
    langBtn: "LANG: ENG",
    title: "QUOTATION CONSOLE",
    subtitle: "Financial data 100% synced",
    addExpenseTitle: "COSTS / EXPENSES",
    itemLabel: "Product name:",
    itemPlaceholder: "Product or service",
    qtyLabel: "Quantity / Units:",
    priceLabel: "Unit price:",
    pricePlaceholder: "$ 100.00",
    addExpenseBtn: "Add Cost",
    budgetTitle: "PRICE & MARGIN",
    totalCostsLabel: "Total quantities and unit price:",
    percentLabel: "Profit percentage (%):",
    percentPlaceholder: "E.g. % 30",
    calcBtn: "Calculate",
    budgetLabel: "Total client price ($):",
    setBudgetBtn: "Save Quote",
    statBudget: "CLIENT PRICE",
    statExpenses: "TOTAL COST",
    statBalance: "NET PROFIT",
    listTitle: "COST BREAKDOWN",
    exportBtn: "Export Excel / CSV",
  },
};

function toggleLanguage() {
  if (typeof playArcadeSound === "function") {
    playArcadeSound("click");
  }

  const prevLang = currentLang;
  currentLang = currentLang === "es" ? "en" : "es";
  const fromDict = translations[prevLang];
  const toDict = translations[currentLang];
  const isEs = currentLang === "es";

  const langTextEl = document.getElementById("lang-text");
  if (langTextEl) langTextEl.innerText = toDict.langBtn;

  // Traduce textos generales del DOM
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false,
  );
  let node;
  while ((node = walker.nextNode())) {
    const cleanText = node.nodeValue.trim();
    if (!cleanText) continue;

    for (const key in fromDict) {
      if (cleanText === fromDict[key]) {
        node.nodeValue = node.nodeValue.replace(cleanText, toDict[key]);
        break;
      }
    }
  }

  // Traducción directa garantizada de etiquetas y placeholders
  const mapLabels = [
    ['label[for="product-title"]', toDict.itemLabel],
    ['label[for="product-quantity"]', toDict.qtyLabel],
    ['label[for="user-amount"]', toDict.priceLabel],
    ['label[for="total-costs-input"]', toDict.totalCostsLabel],
    ['label[for="profit-percent"]', toDict.percentLabel],
    ['label[for="total-amount"]', toDict.budgetLabel],
  ];

  mapLabels.forEach(([selector, text]) => {
    const el = document.querySelector(selector);
    if (el) el.innerText = text;
  });

  if (productTitle) productTitle.placeholder = toDict.itemPlaceholder;
  if (userAmount) userAmount.placeholder = toDict.pricePlaceholder;
  if (profitPercentInput)
    profitPercentInput.placeholder = toDict.percentPlaceholder;
  if (totalAmount) totalAmount.placeholder = " ";
}

let totalAmount = document.getElementById("total-amount");
let userAmount = document.getElementById("user-amount");
let productQuantity = document.getElementById("product-quantity");
const totalCostsInput = document.getElementById("total-costs-input");
const profitPercentInput = document.getElementById("profit-percent");
const checkAmountButton = document.getElementById("check-amount");
const totalAmountButton = document.getElementById("total-amount-button");
const productTitle = document.getElementById("product-title");
const errorMessage = document.getElementById("budget-error");
const productTitleError = document.getElementById("product-title-error");
const amount = document.getElementById("amount");
const expenditureValue = document.getElementById("expenditure-value");
const balanceValue = document.getElementById("balance-amount");
const list = document.getElementById("list");
const toggleSoundButton = document.getElementById("toggle-sound");

let sfxEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

if (toggleSoundButton) {
  toggleSoundButton.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;

    if (sfxEnabled) {
      toggleSoundButton.classList.remove("muted");
      toggleSoundButton.innerHTML = `<i class="fa-solid fa-volume-high"></i> <span id="sound-status-text">SFX: ON</span>`;
      playArcadeSound("click");
    } else {
      toggleSoundButton.classList.add("muted");
      toggleSoundButton.innerHTML = `<i class="fa-solid fa-volume-xmark"></i> <span id="sound-status-text">SFX: OFF</span>`;
    }
  });
}

function playArcadeSound(tipo) {
  if (!sfxEnabled) return;

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const ahora = audioCtx.currentTime;

  if (tipo === "success") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ahora);
    osc.frequency.setValueAtTime(880, ahora + 0.08);
    gain.gain.setValueAtTime(0.12, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.2);
    osc.start(ahora);
    osc.stop(ahora + 0.2);
  } else if (tipo === "click") {
    osc.type = "square";
    osc.frequency.setValueAtTime(600, ahora);
    gain.gain.setValueAtTime(0.04, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.05);
    osc.start(ahora);
    osc.stop(ahora + 0.05);
  } else if (tipo === "error") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, ahora);
    osc.frequency.linearRampToValueAtTime(80, ahora + 0.25);
    gain.gain.setValueAtTime(0.15, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.25);
    osc.start(ahora);
    osc.stop(ahora + 0.25);
  } else if (tipo === "delete") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(250, ahora);
    osc.frequency.linearRampToValueAtTime(60, ahora + 0.18);
    gain.gain.setValueAtTime(0.18, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
    osc.start(ahora);
    osc.stop(ahora + 0.18);
  }
}

let budgetNumber = 0;
let expensesNumber = 0;

const formatMoney = (number) => {
  return number.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
};

function syncCostBox() {
  if (totalCostsInput) {
    totalCostsInput.value =
      expensesNumber > 0 ? formatMoney(expensesNumber) : "";
  }
}

const updateDashboardVisuals = () => {
  const profit = budgetNumber - expensesNumber;
  amount.innerText = formatMoney(budgetNumber);
  expenditureValue.innerText = formatMoney(expensesNumber);

  let marginText = "";
  if (expensesNumber > 0 && budgetNumber > 0) {
    const realPercent = ((profit / expensesNumber) * 100).toFixed(0);
    marginText = ` (${realPercent}%)`;
  }

  balanceValue.innerText = formatMoney(profit) + marginText;

  if (profit > 0) {
    balanceValue.style.color = "#10b981";
  } else if (profit < 0) {
    balanceValue.style.color = "#ef4444";
  } else {
    balanceValue.style.color = "#f8fafc";
  }
};


// PERSISTENCIA CON LOCALSTORAGE


// Guarda toda la lista actual en la memoria del navegador
function saveListToLocalStorage() {
  const rowsData = [];
  document.querySelectorAll(".sublist-content").forEach((row) => {
    rowsData.push({
      name: row.querySelector(".product").innerText.split(" (x")[0],
      totalValue: parseFloat(row.getAttribute("data-amount")) || 0,
      unitPrice: parseFloat(row.getAttribute("data-unit-price")) || 0,
      qty: parseInt(row.getAttribute("data-qty")) || 1,
      mode: row.getAttribute("data-mode") || "unit",
      saved: row.hasAttribute("data-saved"),
      clientPrice: parseFloat(row.getAttribute("data-client-price")) || 0,
      percent: row.getAttribute("data-percent") || "",
    });
  });

  localStorage.setItem("consola_cotizaciones_items", JSON.stringify(rowsData));
  localStorage.setItem("consola_cotizaciones_lang", currentLang);
}

// Recupera los datos guardados al abrir o recargar la página
function loadFromLocalStorage() {
  const savedLang = localStorage.getItem("consola_cotizaciones_lang");
  if (savedLang && savedLang !== currentLang) {
    toggleLanguage();
  }

  const rawItems = localStorage.getItem("consola_cotizaciones_items");
  if (!rawItems) return;

  try {
    const rowsData = JSON.parse(rawItems);
    rowsData.forEach((item) => {
      listCreator(
        item.name,
        item.totalValue,
        item.unitPrice,
        item.qty,
        item.mode,
      );
      const lastRow = list.lastElementChild;
      if (lastRow && item.saved) {
        lastRow.setAttribute("data-saved", "true");
        lastRow.setAttribute("data-client-price", item.clientPrice);
        lastRow.setAttribute("data-percent", item.percent);
      }
      if (!item.saved) {
        expensesNumber += item.totalValue;
      }
    });

    syncCostBox();
    updateDashboardVisuals();
  } catch (e) {
    console.error("Error leyendo localStorage:", e);
  }
}

updateDashboardVisuals();
// 1. Calcular margen: actualiza el input Y también los marcadores de abajo en vivo
function calculateByMargin() {
  const percent = parseFloat(profitPercentInput.value);

  if (isNaN(percent) || percent < 0 || expensesNumber <= 0) {
    playArcadeSound("error");
    errorMessage.classList.remove("hide");
    return;
  }

  playArcadeSound("click");
  errorMessage.classList.add("hide");

  const profitAmount = expensesNumber * (percent / 100);
  budgetNumber = expensesNumber + profitAmount;
  totalAmount.value = budgetNumber.toFixed(2);

  // Actualiza PRECIO AL CLIENTE, COSTO TOTAL y GANANCIA NETA al instante
  updateDashboardVisuals();
}

// También actualiza los marcadores de abajo en vivo si el usuario edita el Precio total al cliente a mano
totalAmount.addEventListener("input", () => {
  const manualPrice = parseFloat(totalAmount.value);
  budgetNumber = !isNaN(manualPrice) && manualPrice >= 0 ? manualPrice : 0;
  updateDashboardVisuals();
});

// Variable de control para saber si estamos editando un registro
let isEditingMode = false;

// 1. Botón Doble: "Guardar Cotización" (Normal) / "Actualizar Cambios"
totalAmountButton.addEventListener("click", () => {
  const finalClientPrice = parseFloat(totalAmount.value);
  const isEs = currentLang === "es";

  // Si estamos en MODO EDICIÓN ("Actualizar Cambios")
  if (isEditingMode) {
    const expenseValueParsed = parseFloat(userAmount.value);
    const quantityParsed = parseInt(productQuantity.value) || 1;

    if (
      !productTitle.value.trim() ||
      !userAmount.value ||
      expenseValueParsed <= 0 ||
      isNaN(expenseValueParsed) ||
      quantityParsed < 1 ||
      isNaN(finalClientPrice) ||
      finalClientPrice < 0
    ) {
      playArcadeSound("error");
      errorMessage.classList.remove("hide");
      return;
    }

    playArcadeSound("success");
    errorMessage.classList.add("hide");
    productTitleError.classList.add("hide");

    const priceMode =
      document.querySelector('input[name="price-mode"]:checked')?.value ||
      "unit";
    const isPackage = priceMode === "package";
    const totalExpenseItem = isPackage
      ? expenseValueParsed
      : expenseValueParsed * quantityParsed;
    const realUnitCost = isPackage
      ? expenseValueParsed / quantityParsed
      : expenseValueParsed;

    // Recrea la fila actualizada en la lista
    listCreator(
      productTitle.value.trim(),
      totalExpenseItem,
      realUnitCost,
      quantityParsed,
      priceMode,
    );

    // Guarda el precio final y % en la fila recién actualizada
    const lastRow = list.lastElementChild;
    if (lastRow) {
      lastRow.setAttribute("data-saved", "true");
      lastRow.setAttribute("data-client-price", finalClientPrice);
      lastRow.setAttribute("data-percent", profitPercentInput.value || "");
    }

    // Sale del modo edición y restaura el botón a "Guardar Cotización"
    isEditingMode = false;
    totalAmountButton.innerText = isEs ? "Guardar Cotización" : "Save Quote";
    totalAmountButton.style.backgroundColor = "";
    disableButtons(false);
  } else {
    // Guardar Cotización
    if (
      totalAmount.value === "" ||
      finalClientPrice < 0 ||
      isNaN(finalClientPrice) ||
      list.children.length === 0
    ) {
      playArcadeSound("error");
      errorMessage.classList.remove("hide");
      return;
    }

    playArcadeSound("success");
    errorMessage.classList.add("hide");

    // Guarda el precio final y % en los artículos de la lista actual
    const currentPercent = profitPercentInput.value || "";
    Array.from(list.children).forEach((row) => {
      if (!row.hasAttribute("data-saved")) {
        row.setAttribute("data-saved", "true");
        row.setAttribute("data-client-price", finalClientPrice);
        row.setAttribute("data-percent", currentPercent);
      }
    });
  }

  // Limpia toda la consola para una cotización nueva
  budgetNumber = 0;
  expensesNumber = 0;
  productTitle.value = "";
  userAmount.value = "";
  productQuantity.value = "1";
  profitPercentInput.value = "";
  totalAmount.value = "";
  if (totalCostsInput) totalCostsInput.value = "";

  const unitRadio = document.querySelector(
    'input[name="price-mode"][value="unit"]',
  );
  if (unitRadio) unitRadio.checked = true;
  if (typeof updatePriceModeLabel === "function") updatePriceModeLabel();

  updateDashboardVisuals();
  saveListToLocalStorage();
});

// 2. Lápiz Azul ("Actualizar Cambios")
const modifyElement = (element, edit = false) => {
  const newLocal = ".sublist-content";
  let parentDiv = element.closest(newLocal);
  let parentAmount = parseFloat(parentDiv.getAttribute("data-amount")) || 0;
  let unitPrice =
    parseFloat(parentDiv.getAttribute("data-unit-price")) || parentAmount;
  let qty = parseInt(parentDiv.getAttribute("data-qty")) || 1;
  let mode = parentDiv.getAttribute("data-mode") || "unit";
  let savedClientPrice =
    parseFloat(parentDiv.getAttribute("data-client-price")) || 0;
  let savedPercent = parentDiv.getAttribute("data-percent") || "";
  const isEs = currentLang === "es";

  if (edit) {
    playArcadeSound("click");
    let parentText = parentDiv.querySelector(".product").innerText;

    // Restaura tarjeta izquierda
    productTitle.value = parentText.split(" (x")[0];
    productQuantity.value = qty;

    const modeRadio = document.querySelector(
      `input[name="price-mode"][value="${mode}"]`,
    );
    if (modeRadio) modeRadio.checked = true;
    if (typeof updatePriceModeLabel === "function") updatePriceModeLabel();

    userAmount.value = mode === "package" ? parentAmount : unitPrice;

    // Restaura tarjeta derecha
    if (profitPercentInput) profitPercentInput.value = savedPercent;
    if (totalAmount)
      totalAmount.value =
        savedClientPrice > 0 ? savedClientPrice.toFixed(2) : "";

    // Restaura acumulados y marcadores de abajo en vivo
    expensesNumber = parentAmount;
    budgetNumber = savedClientPrice;
    syncCostBox();
    updateDashboardVisuals();

    // botón derecho a "Actualizar Cambios"
    isEditingMode = true;
    totalAmountButton.innerText = isEs
      ? "Actualizar Cambios"
      : "Update Changes";
    totalAmountButton.style.backgroundColor = "#22d3ee";

    disableButtons(true);
    parentDiv.remove();
    return;
  } else {
    playArcadeSound("delete");
    expensesNumber -= parentAmount;
    if (expensesNumber < 0.001) expensesNumber = 0;
    parentDiv.remove();

    if (list.children.length === 0) {
      budgetNumber = 0;
      if (totalAmount) totalAmount.value = "";
      if (profitPercentInput) profitPercentInput.value = "";
    }

    syncCostBox();
    updateDashboardVisuals();
    saveListToLocalStorage();
  }
};

// Creador de filas en Desglose de Costos
const listCreator = (
  expenseName,
  totalValue,
  unitPrice,
  qty,
  mode = "unit",
) => {
  let subListContent = document.createElement("div");
  subListContent.classList.add("sublist-content");
  subListContent.setAttribute("data-amount", totalValue);
  subListContent.setAttribute("data-unit-price", unitPrice);
  subListContent.setAttribute("data-qty", qty);
  subListContent.setAttribute("data-mode", mode);

  const displayName = qty > 1 ? `${expenseName} (x${qty})` : expenseName;

  subListContent.innerHTML = `
    <p class="product">${displayName}</p>
    <p class="amount">${formatMoney(totalValue)}</p>
    <button class="edit" title="Editar"><i class="fa-solid fa-pen-to-square"></i></button>
    <button class="delete" title="Eliminar"><i class="fa-solid fa-trash-can"></i></button>
  `;

  const editBtn = subListContent.querySelector(".edit");
  const deleteBtn = subListContent.querySelector(".delete");

  editBtn.addEventListener("click", () => modifyElement(editBtn, true));
  deleteBtn.addEventListener("click", () => modifyElement(deleteBtn, false));

  list.appendChild(subListContent);
};

// 4. Botón Agregar Costo
checkAmountButton.addEventListener("click", () => {
  const expenseValueParsed = parseFloat(userAmount.value);
  const quantityParsed = parseInt(productQuantity.value) || 1;

  if (
    !productTitle.value.trim() ||
    !userAmount.value ||
    expenseValueParsed <= 0 ||
    isNaN(expenseValueParsed) ||
    quantityParsed < 1
  ) {
    playArcadeSound("error");
    productTitleError.classList.remove("hide");
    return false;
  }

  playArcadeSound("success");
  productTitleError.classList.add("hide");
  disableButtons(false);

  const priceMode =
    document.querySelector('input[name="price-mode"]:checked')?.value || "unit";
  const isPackage = priceMode === "package";

  const totalExpenseItem = isPackage
    ? expenseValueParsed
    : expenseValueParsed * quantityParsed;
  const realUnitCost = isPackage
    ? expenseValueParsed / quantityParsed
    : expenseValueParsed;

  expensesNumber += totalExpenseItem;
  syncCostBox();
  updateDashboardVisuals();

  listCreator(
    productTitle.value.trim(),
    totalExpenseItem,
    realUnitCost,
    quantityParsed,
    priceMode,
  );
});


// FUNCIONES COMPLEMENTARIAS DEL FINAL


const disableButtons = (bool) => {
  let editButtons = document.getElementsByClassName("edit");
  let deleteButtons = document.getElementsByClassName("delete");
  Array.from(editButtons).forEach((el) => (el.disabled = bool));
  Array.from(deleteButtons).forEach((el) => (el.disabled = bool));
};

function changeQty(delta) {
  const input = document.getElementById("product-quantity");
  const current = parseInt(input.value) || 1;
  const next = current + delta;

  if (next >= 1) {
    input.value = next;
    if (typeof playArcadeSound === "function") {
      playArcadeSound("click");
    }
  }
}

function setPresetQty(amount) {
  const input = document.getElementById("product-quantity");
  if (input) {
    input.value = amount;
    if (typeof playArcadeSound === "function") {
      playArcadeSound("click");
    }
  }
}

function updatePriceModeLabel() {
  if (typeof playArcadeSound === "function") {
    playArcadeSound("click");
  }
  const priceMode =
    document.querySelector('input[name="price-mode"]:checked')?.value || "unit";
  const priceLabel = document.querySelector('label[for="user-amount"]');
  const isEs = currentLang === "es";

  if (priceLabel) {
    if (priceMode === "package") {
      priceLabel.innerText = isEs
        ? "Precio total del paquete ($):"
        : "Total package price ($):";
    } else {
      priceLabel.innerText = isEs
        ? "Precio por pieza ($):"
        : "Price per unit ($):";
    }
  }
}

function exportToCSV() {
  const items = document.querySelectorAll(".sublist-content");

  if (items.length === 0 && budgetNumber === 0) {
    playArcadeSound("error");
    return;
  }

  playArcadeSound("success");

  const isEs = currentLang === "es";
  let csvRows = [];
  let sumCostsFromRows = 0;
  let savedPriceFromRows = 0;

  csvRows.push(
    isEs
      ? "Concepto,Cantidad,Costo Unitario,Subtotal"
      : "Item,Quantity,Unit Cost,Subtotal",
  );

  items.forEach((row) => {
    const rawName = row.querySelector(".product").innerText.split(" (x")[0];
    const cleanName = `"${rawName.replace(/"/g, '""')}"`;
    const qty = row.getAttribute("data-qty") || "1";
    const unitPrice = parseFloat(
      row.getAttribute("data-unit-price") || 0,
    ).toFixed(2);
    const subtotalNum = parseFloat(row.getAttribute("data-amount") || 0);
    const rowClientPrice = parseFloat(
      row.getAttribute("data-client-price") || 0,
    );

    sumCostsFromRows += subtotalNum;
    if (rowClientPrice > 0) savedPriceFromRows = rowClientPrice;

    csvRows.push(
      `${cleanName},${qty},$${unitPrice},$${subtotalNum.toFixed(2)}`,
    );
  });

  // Usa los valores en vivo si están activos, o los recuperados de las filas si ya se guardó la cotización
  const finalCost = expensesNumber > 0 ? expensesNumber : sumCostsFromRows;
  const finalClientPrice = budgetNumber > 0 ? budgetNumber : savedPriceFromRows;
  const finalProfit = finalClientPrice - finalCost;

  csvRows.push("");
  csvRows.push(
    isEs
      ? `,,COSTO TOTAL,$${finalCost.toFixed(2)}`
      : `,,TOTAL COST,$${finalCost.toFixed(2)}`,
  );
  csvRows.push(
    isEs
      ? `,,PRECIO AL CLIENTE,$${finalClientPrice.toFixed(2)}`
      : `,,CLIENT PRICE,$${finalClientPrice.toFixed(2)}`,
  );
  csvRows.push(
    isEs
      ? `,,GANANCIA NETA,$${finalProfit.toFixed(2)}`
      : `,,NET PROFIT,$${finalProfit.toFixed(2)}`,
  );

  const csvString = "\uFEFF" + csvRows.join("\n");
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  const fecha = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = isEs ? `cotizacion_${fecha}.csv` : `quotation_${fecha}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Recalcula el costo acumulado en vivo mientras estás en modo edición
function liveRecalcEditing() {
  if (!isEditingMode) return;
  const val = parseFloat(userAmount.value) || 0;
  const qty = parseInt(productQuantity.value) || 1;
  const mode =
    document.querySelector('input[name="price-mode"]:checked')?.value || "unit";

  expensesNumber = mode === "package" ? val : val * qty;
  syncCostBox();
  updateDashboardVisuals();
}

userAmount.addEventListener("input", liveRecalcEditing);
productQuantity.addEventListener("input", liveRecalcEditing);
// Carga los datos guardados al iniciar
loadFromLocalStorage();

