const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const gameOverScreen = document.getElementById("game-over-screen");
const gameOverTitle = document.getElementById("game-over-title");
const restartBtn = document.getElementById("restart-btn");
const gameOverMsg = document.getElementById("game-over-msg");

// SISTEMA DE AUDIO

// Creamos un único contexto de audio global. No se vuelve a instanciar.
let audioCtx = null;

function playSound(frequency, type, duration) {
  try {
    // Inicializar el contexto solo la primera vez que se interactúa
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // Si por políticas del navegador está pausado, lo reactivamos al instante
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    // Volumen inicial y corte rápido y seco para evitar retrasos acumulados
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + duration,
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.log("Error de audio:", e);
  }
}

// Configuración y estado del juego
let score = 0;
let lives = 3;
let gameStatus = "PLAYING";
let animationFrameId;

// Propiedades de pádel
const paddleHeight = 12;
const paddleWidth = 75;
let paddleX = (canvas.width - paddleWidth) / 2;
const paddleSpeed = 7;
let rightPressed = false;
let leftPressed = false;

// Arreglo de Bolas para soportar Multibola
let balls = [];
const ballRadius = 4;
let isBallStuck = true;

// Cuadrícula de disposición tipo ladrillo
const brickRowCount = 5;
const brickColumnCount = 7;
const brickWidth = 55;
const brickHeight = 16;
const brickPadding = 6;
const brickOffsetTop = 25;
const brickOffsetLeft = 30;

// Propiedades de los Premios (Power-ups)
let powerUps = [];
const powerUpSpeed = 2;
const powerUpSize = 10;

// Paleta de colores estilo tu juego XO del otro jajaja
const rowColors = ["#ff0055", "#00f0ff", "#fcee0a", "#00ff66", "#ff9933"];

// Generar matriz de ladrillos
let bricks = [];
function initBricks() {
  for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
      bricks[c][r] = { x: 0, y: 0, status: 1 };
    }
  }
}
initBricks();

// Escuchadores de eventos
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
canvas.addEventListener("click", launchBall, false);
restartBtn.addEventListener("click", resetGame);

function keyDownHandler(e) {
  if (e.key === "Right" || e.key === "ArrowRight" || e.key === "d") {
    rightPressed = true;
  } else if (e.key === "Left" || e.key === "ArrowLeft" || e.key === "a") {
    leftPressed = true;
  } else if (
    gameStatus === "PLAYING" &&
    isBallStuck &&
    (e.key === "Enter" || e.key === " ")
  ) {
    launchBall();
  } else if ((e.key === " " || e.key === "Enter") && gameStatus !== "PLAYING") {
    resetGame();
  }
}

function keyUpHandler(e) {
  if (e.key === "Right" || e.key === "ArrowRight" || e.key === "d") {
    rightPressed = false;
  } else if (e.key === "Left" || e.key === "ArrowLeft" || e.key === "a") {
    leftPressed = false;
  }
}

let gamepadActionPressed = false;
let keyboardActive = false;

document.addEventListener("keydown", () => {
  keyboardActive = true;
});
document.addEventListener("keyup", () => {
  keyboardActive = false;
});

function pollGamepad() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = gamepads[0];

  if (gp) {
    // Stick izquierdo (eje 0) o cruceta D-Pad (botones 14 y 15)
    const stickX = gp.axes[0] || 0;
    const dpadLeft = gp.buttons[14]?.pressed;
    const dpadRight = gp.buttons[15]?.pressed;

    if (stickX < -0.25 || dpadLeft) {
      leftPressed = true;
      rightPressed = false;
    } else if (stickX > 0.25 || dpadRight) {
      rightPressed = true;
      leftPressed = false;
    } else if (!keyboardActive) {
      leftPressed = false;
      rightPressed = false;
    }

    // Botón A / X (botón 0) o Start (botón 9) para lanzar pelota o reiniciar
    const actionBtn = gp.buttons[0]?.pressed || gp.buttons[9]?.pressed;
    if (actionBtn && !gamepadActionPressed) {
      if (gameStatus === "PLAYING" && isBallStuck) {
        launchBall();
      } else if (gameStatus !== "PLAYING") {
        resetGame();
      }
    }
    gamepadActionPressed = actionBtn;
  }

  requestAnimationFrame(pollGamepad);
}

pollGamepad();

function launchBall() {
  if (gameStatus === "PLAYING" && isBallStuck && balls.length > 0) {
    isBallStuck = false;
    balls[0].dx = 3;
    balls[0].dy = -3;
    playSound(400, "square", 0.08); // Lanzamiento rápido
  }
}

function duplicateBalls() {
  let currentLength = balls.length;
  if (currentLength >= 6) return;

  for (let i = 0; i < currentLength; i++) {
    let original = balls[i];
    balls.push({
      x: original.x,
      y: original.y,
      dx: -original.dx || 3,
      dy: original.dy || -3,
    });
  }
  playSound(587.33, "triangle", 0.15); // Recompensa más limpia
}

// Detección de colisiones e impactos para todas las bolas
function collisionDetection() {
  let allCleared = true;
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      let b = bricks[c][r];
      if (b.status === 1) {
        allCleared = false;

        for (let i = 0; i < balls.length; i++) {
          let ball = balls[i];
          if (
            ball.x + ballRadius > b.x &&
            ball.x - ballRadius < b.x + brickWidth &&
            ball.y + ballRadius > b.y &&
            ball.y - ballRadius < b.y + brickHeight
          ) {
            ball.dy = -ball.dy;
            b.status = 0;
            score += 10;
            scoreEl.textContent = score;

            playSound(523.25, "square", 0.05); // Tono agudo y ultracorto al romper bloque

            if (Math.random() < 0.35) {
              let rand = Math.random();
              let type = "POINTS";
              if (rand > 0.85) type = "LIFE";
              else if (rand > 0.6) type = "MULTIBALL";

              powerUps.push({
                x: b.x + brickWidth / 2 - powerUpSize / 2,
                y: b.y + brickHeight,
                type: type,
              });
            }
            return;
          }
        }
      }
    }
  }

  if (allCleared && gameStatus === "PLAYING") {
    gameStatus = "WIN";
    gameOverTitle.textContent = "VICTORIA";
    gameOverTitle.style.color = "#00ffcc";
    gameOverScreen.style.borderColor = "#00ffcc";
    gameOverScreen.style.boxShadow = "0 0 20px #00ffcc";
    restartBtn.style.backgroundColor = "#00ffcc";
    restartBtn.style.color = "#000";
    gameOverMsg.textContent = "¡Has limpiado todos los bloques!";
    gameOverScreen.classList.remove("hidden");

    playSound(523.25, "square", 0.1);
    setTimeout(() => playSound(659.25, "square", 0.2), 100);
  }
}

// Dibujo de todas las bolas activas en el arreglo
function drawBalls() {
  balls.forEach((ball) => {
    ctx.beginPath();
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ffffff";
    ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
    ctx.closePath();
  });
}

// Barra estilizada como el sprite sheet metálico original
function drawPaddle() {
  ctx.save();
  ctx.shadowBlur = 0;

  // Extremos redondeados rojos
  ctx.beginPath();
  ctx.roundRect(
    paddleX,
    canvas.height - paddleHeight - 5,
    paddleWidth,
    paddleHeight,
    6,
  );
  ctx.fillStyle = "#ff0055";
  ctx.fill();
  ctx.closePath();

  // Centro metálico brillante cilíndrico
  const metalWidth = paddleWidth - 12;
  const metalX = paddleX + 6;
  const metalY = canvas.height - paddleHeight - 5;

  ctx.beginPath();
  ctx.rect(metalX, metalY, metalWidth, paddleHeight);

  let gradient = ctx.createLinearGradient(0, metalY, 0, metalY + paddleHeight);
  gradient.addColorStop(0, "#777777");
  gradient.addColorStop(0.3, "#ffffff");
  gradient.addColorStop(0.5, "#aaaaaa");
  gradient.addColorStop(1, "#333333");

  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.closePath();

  // Anillos divisorios cyan neón del sprite
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(metalX, metalY, 2, paddleHeight);
  ctx.fillRect(metalX + metalWidth - 2, metalY, 2, paddleHeight);

  ctx.restore();
}

// Bloques con relieve 3D / Biselados como el sprite
function drawBricks() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      let brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
      let brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
      bricks[c][r].x = brickX;
      bricks[c][r].y = brickY;

      if (bricks[c][r].status === 1) {
        ctx.beginPath();
        ctx.save();
        ctx.shadowBlur = 6;
        ctx.shadowColor = rowColors[r];

        ctx.fillStyle = rowColors[r];
        ctx.fillRect(brickX, brickY, brickWidth, brickHeight);

        ctx.shadowBlur = 0;

        // Brillo 3D (Arriba e Izquierda)
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillRect(brickX, brickY, brickWidth, 3);
        ctx.fillRect(brickX, brickY, 3, brickHeight);

        // Sombra 3D (Abajo y Derecha)
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(brickX, brickY + brickHeight - 3, brickWidth, 3);
        ctx.fillRect(brickX + brickWidth - 3, brickY, 3, brickHeight);

        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 1;
        ctx.strokeRect(brickX, brickY, brickWidth, brickHeight);

        ctx.restore();
        ctx.closePath();
      }
    }
  }
}

function handlePowerUps() {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    let p = powerUps[i];
    p.y += powerUpSpeed;

    ctx.beginPath();
    ctx.save();
    ctx.shadowBlur = 10;
    let color = "#fcee0a";
    if (p.type === "LIFE") color = "#ff0055";
    else if (p.type === "MULTIBALL") color = "#00f0ff";

    ctx.rect(p.x, p.y, powerUpSize, powerUpSize);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    ctx.closePath();

    const paddleTopY = canvas.height - paddleHeight - 5;
    if (
      p.y + powerUpSize >= paddleTopY &&
      p.y <= canvas.height - 5 &&
      p.x + powerUpSize >= paddleX &&
      p.x <= paddleX + paddleWidth
    ) {
      if (p.type === "POINTS") {
        score += 50;
        scoreEl.textContent = score;
        playSound(587.33, "square", 0.08);
      } else if (p.type === "LIFE") {
        lives++;
        livesEl.textContent = lives;
        playSound(698.46, "sine", 0.15);
      } else if (p.type === "MULTIBALL") {
        duplicateBalls();
      }

      powerUps.splice(i, 1);
      continue;
    }

    if (p.y > canvas.height) {
      powerUps.splice(i, 1);
    }
  }
}

function resetBallAndPaddle() {
  paddleX = (canvas.width - paddleWidth) / 2;
  isBallStuck = true;
  const paddleTopY = canvas.height - paddleHeight - 5;

  balls = [
    {
      x: paddleX + paddleWidth / 2,
      y: paddleTopY - ballRadius,
      dx: 0,
      dy: 0,
    },
  ];
}

function resetGame() {
  cancelAnimationFrame(animationFrameId);
  score = 0;
  lives = 3;
  gameStatus = "PLAYING";
  powerUps = [];
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  gameOverScreen.classList.add("hidden");
  initBricks();
  resetBallAndPaddle();
  update();
}

// Bucle de animación infinito
function update() {
  if (gameStatus !== "PLAYING") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBricks();
  drawBalls();
  drawPaddle();
  collisionDetection();
  handlePowerUps();

  const paddleTopY = canvas.height - paddleHeight - 5;

  for (let i = balls.length - 1; i >= 0; i--) {
    let ball = balls[i];

    if (isBallStuck) {
      ball.x = paddleX + paddleWidth / 2;
      ball.y = paddleTopY - ballRadius;
      continue;
    }

    if (
      ball.x + ball.dx > canvas.width - ballRadius ||
      ball.x + ball.dx < ballRadius
    ) {
      ball.dx = -ball.dx;
      playSound(293.66, "square", 0.03); // Beep de rebote seco en pared
    }

    if (ball.y + ball.dy < ballRadius) {
      ball.dy = -ball.dy;
      playSound(293.66, "square", 0.03); // Beep de rebote seco en techo
    }

    if (ball.y + ball.dy > paddleTopY - ballRadius) {
      if (
        ball.x >= paddleX &&
        ball.x <= paddleX + paddleWidth &&
        ball.y <= paddleTopY
      ) {
        let collidePoint = ball.x - (paddleX + paddleWidth / 2);
        collidePoint = collidePoint / (paddleWidth / 2);
        let angle = collidePoint * (Math.PI / 3);

        ball.dx = 5 * Math.sin(angle);
        ball.dy = -5 * Math.cos(angle);

        playSound(220, "square", 0.06); // Rebote en barra sin lag
      } else if (ball.y + ball.dy > canvas.height - ballRadius) {
        balls.splice(i, 1);

        if (balls.length === 0) {
          lives--;
          livesEl.textContent = lives;

          if (lives <= 0) {
            gameStatus = "GAMEOVER";
            gameOverTitle.textContent = "GAME OVER";
            gameOverTitle.style.color = "#ffffff";
            gameOverScreen.style.borderColor = "#ff0055";
            gameOverScreen.style.boxShadow = "0 0 20px #ff0055";
            restartBtn.style.backgroundColor = "#ff0055";
            restartBtn.style.color = "#fff";
            gameOverMsg.textContent = `Puntuación final: ${score}`;
            gameOverScreen.classList.remove("hidden");

            playSound(90, "sawtooth", 0.4);
          } else {
            playSound(150, "sawtooth", 0.2);
            resetBallAndPaddle();
          }
        }
        continue;
      }
    }

    ball.x += ball.dx;
    ball.y += ball.dy;
  }

  if (rightPressed && paddleX < canvas.width - paddleWidth) {
    paddleX += paddleSpeed;
  } else if (leftPressed && paddleX > 0) {
    paddleX -= paddleSpeed;
  }

  animationFrameId = requestAnimationFrame(update);
}

// Inicialización final
resetBallAndPaddle();
update();
