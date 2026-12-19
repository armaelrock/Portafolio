let currentLang = "ENG"; 
let soundEnabled = true; 
let currentStep = 0;

const dictionary = {
  ESP: {
    langDisplay: "🌐 IDIOMA: ESP",
    btnSfxOn: "🔊 SFX: ON",
    btnSfxOff: "🔇 SFX: OFF",
    titleStep1: "Crear Cuenta",
    titleStep2: "Redes Sociales",
    titleStep3: "Datos Personales",
    lblStep1: "Paso 1",
    lblStep2: "Paso 2",
    lblStep3: "Paso 3",
    next: "Siguiente",
    back: "Atrás",
    submit: "Enviar",
    txtClear: "¡ETAPA COMPLETADA!",
    txtSent: "DATOS ENVIADOS A TU CORREO",
    playAgain: "JUGAR DE NUEVO",
    pEmail: "Correo Electrónico",
    pPass: "Contraseña",
    pConfirm: "Confirmar Contraseña",
    pFirst: "Nombre",
    pLast: "Apellido",
    pPhone: "Número de Teléfono",
  },
  ENG: {
    langDisplay: "🌐 LANG: ENG",
    btnSfxOn: "🔊 SFX: ON",
    btnSfxOff: "🔇 SFX: OFF",
    titleStep1: "Create Account",
    titleStep2: "Social Links",
    titleStep3: "Personal Info",
    lblStep1: "Step 1",
    lblStep2: "Step 2",
    lblStep3: "Step 3",
    next: "Next",
    back: "Back",
    submit: "Submit",
    txtClear: "STAGE CLEAR!",
    txtSent: "DATA SENT TO YOUR EMAIL",
    playAgain: "PLAY AGAIN",
    pEmail: "Email",
    pPass: "Password",
    pConfirm: "Confirm Password",
    pFirst: "First Name",
    pLast: "Last Name",
    pPhone: "Phone Num",
  },
};

function applyTranslations() {
  const lang = dictionary[currentLang];

  document.getElementById("txt-lang-display").textContent = lang.langDisplay;
  document.getElementById("txt-sfx-display").textContent = soundEnabled
    ? lang.btnSfxOn
    : lang.btnSfxOff;

  const h3Form1 = document.querySelector("#form1 h3");
  const h3Form2 = document.querySelector("#form2 h3");
  const h3Form3 = document.querySelector("#form3 h3");
  if (h3Form1) h3Form1.textContent = lang.titleStep1;
  if (h3Form2) h3Form2.textContent = lang.titleStep2;
  if (h3Form3) h3Form3.textContent = lang.titleStep3;

  document.getElementById("lbl-step1").textContent = lang.lblStep1;
  document.getElementById("lbl-step2").textContent = lang.lblStep2;
  document.getElementById("lbl-step3").textContent = lang.lblStep3;

  document.getElementById("next1").textContent = lang.next;
  document.getElementById("next2").textContent = lang.next;
  document.getElementById("back1").textContent = lang.back;
  document.getElementById("back2").textContent = lang.back;
  document.getElementById("submit").textContent = lang.submit;

  const successH3 = document.querySelector("#successScreen h3");
  const successP = document.querySelector("#successScreen p");
  const resetBtn = document.getElementById("resetAllBtn");
  if (successH3) successH3.textContent = lang.txtClear;
  if (successP) successP.textContent = lang.txtSent;
  if (resetBtn) resetBtn.textContent = lang.playAgain;

  const inputEmail = document.querySelector('input[name="Email"]');
  const inputPass = document.querySelector('input[name="Password"]');
  const inputConfirm = document.querySelector('input[name="Confirm_Password"]');
  const inputFirst = document.querySelector('input[name="First_Name"]');
  const inputLast = document.querySelector('input[name="Last_Name"]');
  const inputPhone = document.querySelector('input[name="Phone"]');

  if (inputEmail) inputEmail.placeholder = lang.pEmail;
  if (inputPass) inputPass.placeholder = lang.pPass;
  if (inputConfirm) inputConfirm.placeholder = lang.pConfirm;
  if (inputFirst) inputFirst.placeholder = lang.pFirst;
  if (inputLast) inputLast.placeholder = lang.pLast;
  if (inputPhone) inputPhone.placeholder = lang.pPhone;
}


//2: AUDIO ENGINE

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration, type = "square", delay = 0) {
  if (!soundEnabled) return;
  setTimeout(() => {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      audioCtx.currentTime + duration,
    );
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }, delay * 1000);
}

const sfx = {
  next: () => {
    playTone(523.25, 0.08);
    playTone(659.25, 0.12, "square", 0.07);
  },
  back: () => {
    playTone(440, 0.08);
    playTone(349.23, 0.12, "square", 0.07);
  },
  eye: () => playTone(880, 0.05),
  win: () => {
    playTone(523.25, 0.1, "square", 0);
    playTone(659.25, 0.1, "square", 0.1);
    playTone(783.99, 0.1, "square", 0.2);
    playTone(1046.5, 0.3, "square", 0.3);
  },
};


// 3: NAVIGATION ENGINE & VALIDATION

const form1 = document.getElementById("form1");
const form2 = document.getElementById("form2");
const form3 = document.getElementById("form3");
const successScreen = document.getElementById("successScreen");

const next1 = document.getElementById("next1");
const next2 = document.getElementById("next2");
const back1 = document.getElementById("back1");
const back2 = document.getElementById("back2");
const submitBtn = document.getElementById("submit");

const progress = document.getElementById("progress");
const stepCols = document.querySelectorAll(".step-col");
const container = document.querySelector(".container");

stepCols[0].classList.add("active");

function updateSteps(activeIndex) {
  stepCols.forEach((col, index) => {
    col.classList.toggle("active", index <= activeIndex);
  });
}

function showForm(formToShow, formToHide, direction) {
  container.scrollLeft = 0;
  formToHide.style.left = direction === "next" ? "-560px" : "560px";
  formToHide.style.opacity = "0";
  formToHide.style.pointerEvents = "none";

  formToShow.style.left = "36px";
  formToShow.style.opacity = "1";
  formToShow.style.pointerEvents = "auto";

  const firstInput = formToShow.querySelector("input");
  if (firstInput) {
    setTimeout(() => {
      container.scrollLeft = 0;
      firstInput.focus({ preventScroll: true });
    }, 360);
  }
}

// Paso 1 -> Paso 2 (¡Blindado contra errores de lectura!)
next1.onclick = function () {
  if (!form1.reportValidity()) return;
  const passwords = form1.querySelectorAll('input[type="password"]');
  if (passwords && passwords.length >= 2) {
    if (passwords[0].value !== passwords[1].value) {
      const errorMsg =
        currentLang === "ESP"
          ? "¡LAS CONTRASEÑAS NO COINCIDEN!"
          : "PASSWORDS DO NOT MATCH!";
      passwords[1].setCustomValidity(errorMsg);
      passwords[1].reportValidity();
      passwords[1].setCustomValidity("");
      return;
    }
  }

  // Si todo está bien o si no hay contraseñas que validar
  sfx.next();
  showForm(form2, form1, "next");
  progress.style.width = "66.66%";
  updateSteps(1);
};

// Paso 2 -> Paso 1
back1.onclick = function () {
  sfx.back();
  showForm(form1, form2, "back");
  progress.style.width = "33.33%";
  updateSteps(0);
};

// Paso 2 -> Paso 3
next2.onclick = function () {
  if (!form2.reportValidity()) return;
  sfx.next();
  showForm(form3, form2, "next");
  progress.style.width = "100%";
  updateSteps(2);
};

// Paso 3 -> Paso 2
back2.onclick = function () {
  sfx.back();
  showForm(form2, form3, "back");
  progress.style.width = "66.66%";
  updateSteps(1);
};


//4: SUBMIT & DATA EXTREMES (CORREGIDO ANTI-SPAM)

submitBtn.onclick = async function () {
  if (!form3.reportValidity()) return;
  console.clear();
  sfx.next(); 
  const originalText = submitBtn.textContent;
  submitBtn.textContent = currentLang === "ESP" ? "ENVIANDO..." : "SENDING...";
  submitBtn.disabled = true;
  const formData = new FormData();
  formData.append("access_key", "36c7615a-ede7-427a-9d21-4128de88272f");
  formData.append("subject", "Nuevo registro desde Multi-Step Form");
  [form1, form2, form3].forEach((form) => {
    const inputs = form.querySelectorAll("input");
    inputs.forEach((input) => {
      if (
        input.type !== "password" &&
        input.name &&
        input.name !== "botcheck" &&
        input.value.trim() !== ""
      ) {
        formData.append(input.name, input.value);
      }
    });
  });

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (response.ok && data.success) {
      sfx.win();
      showStageClear();
    } else {
      alert("Error: " + (data.message || "Security Filter Rejected"));
    }
  } catch (error) {
    alert(
      currentLang === "ESP"
        ? "Algo salió mal. Inténtalo de nuevo."
        : "Something went wrong. Please try again.",
    );
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
};

function showStageClear() {
  const email = form1.querySelector('input[type="email"]').value;
  const firstName = form3.querySelector('input[name="First_Name"]').value;
  const github = form2.querySelector('input[name="Github"]').value || "N/A";

  document.getElementById("summaryBox").innerHTML = `
    <div><span>PLAYER:</span> ${firstName}</div>
    <div><span>EMAIL:</span> ${email}</div>
    <div><span>GITHUB:</span> ${github}</div>
  `;

  form3.style.left = "-560px";
  form3.style.opacity = "0";
  form3.style.pointerEvents = "none";
  successScreen.classList.add("active");
}

document.getElementById("resetAllBtn").onclick = function () {
  sfx.back();
  form1.reset();
  form2.reset();
  form3.reset();
  successScreen.classList.remove("active");

  form2.style.left = "560px";
  form3.style.left = "560px";
  form1.style.left = "36px";
  form1.style.opacity = "1";
  form1.style.pointerEvents = "auto";

  progress.style.width = "33.33%";
  updateSteps(0);
};

//5: SVGS, KEY EVENTS & CONTROL PANEL LISTENERS

[form1, form2, form3].forEach((form, idx) => {
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx === 0) next1.click();
      if (idx === 1) next2.click();
      if (idx === 2) submitBtn.click();
    }
  });
});

const eyeOpenSVG = `<svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor"><path d="M5 4h6v1h2v1h1v1h1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2V9H1V7h1V6h1V5h2V4zm1 2v1H5v2h1v1h4V9h1V7h-1V6H6zm1 1h2v2H7V7z"/></svg>`;
const eyeClosedSVG = `<svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor"><path d="M13 2h1v1h-1v1h-1v1h1v1h1v1h1v2h-1v1h-1v1h-2v1H6v1H5v1H4v1H3v-1H2v-1h1v-1h1v-1H3v-1H2V9H1V7h1V6h1V5h2V4h5V3h1V2h2zm-7 4v1H5v2h1v1h1V9h1V8h1V7h1V6H6zm3 3v1H8v1h2v-1h1V8h-1v1H9z"/></svg>`;

document.querySelectorAll(".toggle-pass").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.eye();
    const input = btn.previousElementSibling;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    btn.innerHTML = isPassword ? eyeClosedSVG : eyeOpenSVG;
    btn.classList.toggle("showing", isPassword);
  });
});

// LISTENERS SUPERIORES DE TU NUEVO CONTROLLER PANEL
document.getElementById("btn-lang").addEventListener("click", () => {
  currentLang = currentLang === "ENG" ? "ESP" : "ENG";
  applyTranslations();
  sfx.next();
});

document.getElementById("btn-sound").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  document.getElementById("txt-sfx-display").textContent = soundEnabled
    ? dictionary[currentLang].btnSfxOn
    : dictionary[currentLang].btnSfxOff;
  if (soundEnabled) sfx.next();
});
