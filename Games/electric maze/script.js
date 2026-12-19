// ==========================================
// 1. CONFIGURACIÓN INICIAL, UI Y SONIDOS
// ==========================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreBoard = document.getElementById('scoreBoard');
const levelBoard = document.getElementById('levelBoard');
const timeBoard = document.getElementById('timeBoard');

const screenStart = document.getElementById('screenStart');
const screenGameOver = document.getElementById('screenGameOver');
const finalScoreText = document.getElementById('finalScore');
const btnStart = document.getElementById('btnStart');
const btnRestart = document.getElementById('btnRestart');

// CARGA DE LOS 4 EFECTOS DE SONIDO
const sfxStart = new Audio('img/star-gamer.mp3');
const sfxAtrapado = new Audio('img/atrapado.mp3');
const sfxChoque = new Audio('img/zumbido-chispas.mp3');
const sfxVictory = new Audio('img/victory-sound.mp3');
const sfxGameOver = new Audio('img/game-over.mp3');

function reproducirSonido(audio) {
    audio.currentTime = 0;
    audio.play().catch(err => console.log("Audio esperando interacción:", err));
}

canvas.addEventListener('contextmenu', e => e.preventDefault());

const TAM_BLOQUE = 8;
const COLS = 16;
const FILAS = 16;
let mapa = [];

const player = {
    x: 12,
    y: 12,
    size: 4,
    vx: 0,
    vy: 0,
    friccion: 0.985
};

let tesoros = [];
const TOTAL_TESOROS = 5;
let score = 0;
let nivel = 1;
let tiempoRestante = 45;
let juegoActivo = false;
let intervaloTiempo = null;
let pinzasTomadas = false;
let efectoElectrochoque = false;

// ==========================================
// 2. GENERADOR ALGORÍTMICO DE LABERINTOS (DFS)
// ==========================================
function generarLaberinto() {
    mapa = Array(FILAS).fill().map(() => Array(COLS).fill(1));
    let visitados = Array(FILAS).fill().map(() => Array(COLS).fill(false));
    let pila = [];

    let actual = {f: 1, c: 1};
    visitados[actual.f][actual.c] = true;
    mapa[actual.f][actual.c] = 0;

    while (true) {
        let vecinos = [];
        let direcciones = [
            {df: -2, dc: 0},
            {df: 2, dc: 0},
            {df: 0, dc: -2},
            {df: 0, dc: 2}
        ];

        direcciones.forEach(d => {
            let nf = actual.f + d.df;
            let nc = actual.c + d.dc;
            if (nf > 0 && nf < FILAS - 1 && nc > 0 && nc < COLS - 1 && !visitados[nf][nc]) {
                vecinos.push({f: nf, c: nc, df: d.df, dc: d.dc});
            }
        });

        if (vecinos.length > 0) {
            let proximo = vecinos[Math.floor(Math.random() * vecinos.length)];
            mapa[actual.f + proximo.df / 2][actual.c + proximo.dc / 2] = 0;
            mapa[proximo.f][proximo.c] = 0;
            visitados[proximo.f][proximo.c] = true;
            pila.push(actual);
            actual = {f: proximo.f, c: proximo.c};
        } else if (pila.length > 0) {
            actual = pila.pop();
        } else {
            break;
        }
    }

    // Asegurar paredes perimetrales
    for (let f = 0; f < FILAS; f++) {
        mapa[f][0] = 1;
        mapa[f][COLS - 1] = 1;
    }
    for (let c = 0; c < COLS; c++) {
        mapa[0][c] = 1;
        mapa[FILAS - 1][c] = 1;
    }
}

function colocarTesoros() {
    tesoros = [];
    let casillasLibres = [];
    
    for (let f = 1; f < FILAS - 1; f++) {
        for (let c = 1; c < COLS - 1; c++) {
            if (mapa[f][c] === 0 && !(f === 1 && c === 1)) {
                casillasLibres.push({f, c});
            }
        }
    }

    for (let i = 0; i < TOTAL_TESOROS && casillasLibres.length > 0; i++) {
        let indice = Math.floor(Math.random() * casillasLibres.length);
        let casilla = casillasLibres.splice(indice, 1)[0];
        tesoros.push({
            x: casilla.c * TAM_BLOQUE + 2.5,
            y: casilla.f * TAM_BLOQUE + 2.5,
            size: 3,
            color: '#ffcc00'
        });
    }
}

function iniciarNivel() {
    generarLaberinto();
    colocarTesoros();
    player.x = TAM_BLOQUE + 2;
    player.y = TAM_BLOQUE + 2;
    player.vx = 0;
    player.vy = 0;
    pinzasTomadas = false; // Espera en pausa hasta que el mouse toque al jugador
    
    clearInterval(intervaloTiempo); // Detiene el reloj temporalmente
    
    // CORRECCIÓN: Actualizar el marcador de tiempo visualmente con los segundos acumulados
    timeBoard.textContent = `TIEMPO: ${tiempoRestante}`; 
    
    levelBoard.textContent = `NIVEL: ${nivel}`;
}


// ==========================================
// 3. MOVIMIENTO MEDIANTE MOUSE Y COLISIONES
// ==========================================
canvas.addEventListener('mousemove', (e) => {
    if (!juegoActivo) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    if (!pinzasTomadas) {
        const enX = mouseX >= player.x && mouseX <= player.x + player.size;
        const enY = mouseY >= player.y && mouseY <= player.y + player.size;
        
        if (enX && enY) {
            pinzasTomadas = true;
            clearInterval(intervaloTiempo);
            intervaloTiempo = setInterval(actualizarTiempo, 1000);
        }
        return; 
    }

    const nuevoX = mouseX - player.size / 2;
    const nuevoY = mouseY - player.size / 2;

    if (verificarColisionPared(nuevoX, nuevoY)) {
        electrocutarJugador();
    } else {
        player.x = nuevoX;
        player.y = nuevoY;
    }
});

function verificarColisionPared(siguienteX, siguienteY) {
    const esquinas = [
        { x: siguienteX, y: siguienteY },
        { x: siguienteX + player.size, y: siguienteY },
        { x: siguienteX, y: siguienteY + player.size },
        { x: siguienteX + player.size, y: siguienteY + player.size }
    ];

    for (let i = 0; i < esquinas.length; i++) {
        const col = Math.floor(esquinas[i].x / TAM_BLOQUE);
        const fila = Math.floor(esquinas[i].y / TAM_BLOQUE);

        if (fila < 0 || fila >= FILAS || col < 0 || col >= COLS || mapa[fila][col] === 1) {
            return true;
        }
    }
    return false;
}

function electrocutarJugador() {
    if (efectoElectrochoque) return;
    efectoElectrochoque = true;

    reproducirSonido(sfxChoque);

    tiempoRestante = Math.max(0, tiempoRestante - 5);
    timeBoard.textContent = `TIEMPO: ${tiempoRestante}`;

    // Si el choque te dejó en 0 segundos, ¡Game Over inmediato!
    if (tiempoRestante <= 0) {
        efectoElectrochoque = false;
        finalizarJuego();
        return;
    }

    player.x = TAM_BLOQUE + 2;
    player.y = TAM_BLOQUE + 2;
    pinzasTomadas = false;
    clearInterval(intervaloTiempo);

    setTimeout(() => {
        efectoElectrochoque = false;
    }, 200);
}

function finalizarJuego() {
    juegoActivo = false;
    pinzasTomadas = false;
    clearInterval(intervaloTiempo);
    
    // Detener el zumbido eléctrico para que no tape el sonido de derrota
    sfxChoque.pause();
    sfxChoque.currentTime = 0;

    // Reproducir sonido de Gamer Over
    reproducirSonido(sfxGameOver);

    if (finalScoreText) finalScoreText.textContent = score;
    if (screenGameOver) screenGameOver.style.display = 'flex';
}


// ==========================================
// 4. ACTUALIZACIÓN (UPDATE) Y RENDER (DRAW)
// ==========================================
function update() {
    if (!juegoActivo || !pinzasTomadas) return;

    for (let i = tesoros.length - 1; i >= 0; i--) {
        const t = tesoros[i];
        const dx = (player.x + player.size / 2) - t.x;
        const dy = (player.y + player.size / 2) - t.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < (player.size / 2 + t.size / 2)) {
            tesoros.splice(i, 1);
            score += 100 * nivel;
            scoreBoard.textContent = `SCORE: ${score}`;

            if (tesoros.length === 0) {
                // 🔊 SONIDO 4: Victoria al limpiar todo el nivel
                reproducirSonido(sfxVictory);
                nivel++;
                tiempoRestante = 60;
                iniciarNivel();
            } else {
                // 🔊 SONIDO 2: Atrapado al recoger un tesoro normal
                reproducirSonido(sfxAtrapado);
            }
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    for (let f = 0; f < FILAS; f++) {
        for (let c = 0; c < COLS; c++) {
            if (mapa[f][c] === 1) {
                ctx.fillStyle = efectoElectrochoque ? '#ff0033' : '#a61e4d';
                ctx.fillRect(c * TAM_BLOQUE, f * TAM_BLOQUE, TAM_BLOQUE, TAM_BLOQUE);
            } else {
                ctx.fillStyle = '#1e1e2e';
                ctx.fillRect(c * TAM_BLOQUE, f * TAM_BLOQUE, TAM_BLOQUE, TAM_BLOQUE);
            }
        }
    }

    tesoros.forEach(t => {
        ctx.fillStyle = t.color;
        ctx.fillRect(t.x - t.size / 2, t.y - t.size / 2, t.size, t.size);
    });

    ctx.fillStyle = efectoElectrochoque ? '#ffffff' : '#a6e3a1';
    ctx.fillRect(player.x, player.y, player.size, player.size);
}

// ==========================================
// 5. CONTROL DE TIEMPO Y SISTEMA DE PANTALLAS
// ==========================================
// ==========================================
function actualizarTiempo() {
    if (!juegoActivo || !pinzasTomadas) return;
    
    tiempoRestante--;
    timeBoard.textContent = `TIEMPO: ${tiempoRestante}`;

    if (tiempoRestante <= 0) {
        finalizarJuego();
    }
}

function iniciarJuego(e) {
    if (e) e.preventDefault(); 
    
    reproducirSonido(sfxStart);

    score = 0;
    nivel = 1;
    tiempoRestante = 60; 
    juegoActivo = true;
    pinzasTomadas = false; 
    
    scoreBoard.textContent = `SCORE: ${score}`;
    levelBoard.textContent = `NIVEL: ${nivel}`;
    timeBoard.textContent = `TIEMPO: ${tiempoRestante}`;
    
    if(screenStart) screenStart.style.display = 'none';
    if(screenGameOver) screenGameOver.style.display = 'none';

    iniciarNivel();
}

// ¡AQUÍ YA NO VA finalizarJuego() PORQUE YA LA PUSIMOS ARRIBA!

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}


// ==========================================
// 6. ENLACES Y DISPARADORES INICIALES
// ==========================================
if(btnStart) btnStart.addEventListener('click', (e) => iniciarJuego(e));
if(btnRestart) btnRestart.addEventListener('click', (e) => iniciarJuego(e));

window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        iniciarJuego();
    }
});

generarLaberinto(); 
gameLoop();
