const download = document.querySelector(".download");
const dark = document.querySelector(".dark");
const light = document.querySelector(".light");
const qrContainer = document.querySelector("#qr-code");
const qrText = document.querySelector(".qr-text");
const shareBtn = document.querySelector(".share-btn");
const sizes = document.querySelector(".sizes");

// Diccionario de traducción de idiomas
const translations = {
  es: {
    appTitle: "GENERADOR MATRIZ QR",
    inputPlaceholder: "DATALINK // INGRESE URL O TEXTO",
    btnDownload: "Descargar",
    btnShare: "Compartir",
    shareError: "Tu navegador no soporta la función de compartir."
  },
  en: {
    appTitle: "QR NODE GENERATOR",
    inputPlaceholder: "DATALINK // ENTER URL OR TEXT",
    btnDownload: "Download",
    btnShare: "Share",
    shareError: "Your browser doesn't support sharing."
  }
};

let currentLang = 'es';

// Variables de estado de la API
const defaultUrl = "https://youtube.com";
let colorLight = "#ffffff", 
    colorDark = "#000000", 
    size = 400;
function handleDarkColor(e) {
    colorDark = e.target.value;
    generateQRCode();
}

function handleLightColor(e) {
    colorLight = e.target.value;
    generateQRCode();
}

function handleQRText(e) {
    const value = e.target.value;
    text = value;
    if (!value) {
        text = defaultUrl;
    }
    generateQRCode();
}

// 3. Renderizador de la Matriz QR
async function generateQRCode() {
    qrContainer.innerHTML = "";
    new QRCode("qr-code", {
        text,
        height: size,
        width: size,
        colorLight,
        colorDark,
    });
    download.href = await resolveDataUrl();
}

// 4. Compartición asíncrona mediante la API del Sistema Operativo
async function handleShare() {
    setTimeout(async () => {
        try {
            const base64url = await resolveDataUrl();
            const blob = await (await fetch(base64url)).blob();
            const file = new File([blob], "QRCode.png", {
                type: blob.type,
            });
            await navigator.share({
                files: [file],
                title: text,
            });
        } catch (error) {
            alert(translations[currentLang].shareError);
        }
    }, 100);
}

function handleSize(e) {
    size = e.target.value;
    generateQRCode();
}

// Resuelve la URL binaria de la imagen o del elemento Canvas renderizado
function resolveDataUrl() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const img = document.querySelector("#qr-code img");
            if (img && img.currentSrc) {
                resolve(img.currentSrc);
                return;
            }
            const canvas = document.querySelector("canvas");
            if (canvas) {
                resolve(canvas.toDataURL());
            }
        }, 50);
    });
}

// 5. Sistema Multiidioma (ES / EN)
function changeLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('qrGenLang', lang);

  document.querySelectorAll('[data-translate]').forEach(element => {
    const key = element.getAttribute('data-translate');
    if (translations[lang][key]) {
      element.textContent = translations[lang][key];
    }
  });

  if (qrText) {
    qrText.placeholder = translations[lang].inputPlaceholder;
  }

  document.getElementById('btn-es').classList.toggle('active', lang === 'es');
  document.getElementById('btn-en').classList.toggle('active', lang === 'en');
}

// 6. Escuchadores de Eventos (Event Listeners)
dark.addEventListener("input", handleDarkColor);
light.addEventListener("input", handleLightColor);
qrText.addEventListener("input", handleQRText);
sizes.addEventListener("change", handleSize);
shareBtn.addEventListener("click", handleShare);

document.getElementById('btn-es').addEventListener('click', () => changeLanguage('es'));
document.getElementById('btn-en').addEventListener('click', () => changeLanguage('en'));

// Inicializar de forma segura cuando todo el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
    const savedLang = localStorage.getItem('qrGenLang') || 'es';
    changeLanguage(savedLang);
    generateQRCode();
});
