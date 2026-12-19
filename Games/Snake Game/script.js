const playBoard = document.querySelector(".play-board");
const scoreElement = document.querySelector(".score");
const highScoreElement = document.querySelector(".high-score");
const controls = document.querySelectorAll(".controls i");

// Elementos del modal Game Over
const gameOverModal = document.getElementById("gameOverModal");
const finalScoreText = document.getElementById("finalScoreText");
const restartBtn = document.getElementById("restartBtn");

// --- MOTOR DE SONIDO ARCADE (8-BIT) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const playSound = (type) => {
  // Activa el audio al primer toque/tecla si el navegador lo tenía pausado
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === "move") {
    // Blip corto y sutil al girar
    osc.type = "triangle";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.04);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.start(now);
    osc.stop(now + 0.04);
  } else if (type === "eat") {
    // Doble tono ascendente tipo moneda al comer
    osc.type = "square";
    osc.frequency.setValueAtTime(523.25, now); // Do5
    osc.frequency.setValueAtTime(783.99, now + 0.06); // Sol5
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.start(now);
    osc.stop(now + 0.16);
  } else if (type === "gameover") {
    // Descenso grave retro al perder
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.45);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now);
    osc.stop(now + 0.45);
  }
};

// --- VARIABLES DEL JUEGO ---
let gameOver = false;
let foodX, foodY;
let snakeX = 5, snakeY = 5;
let velocityX = 0, velocityY = 0;
let snakeBody = [];
let setIntervalId;
let score = 0;
let canChangeDirection = true;

let highScore = localStorage.getItem("high-score") || 0;
highScoreElement.innerText = `High Score: ${highScore}`;

const updateFoodPosition = () => {
  let isOnSnake;
  do {
    foodX = Math.floor(Math.random() * 30) + 1;
    foodY = Math.floor(Math.random() * 30) + 1;
    isOnSnake = snakeBody.some(
      (segment) => segment[0] === foodX && segment[1] === foodY
    );
  } while (isOnSnake);
};

const handleGameOver = () => {
  clearInterval(setIntervalId);
  playSound("gameover");
  finalScoreText.innerText = `Score: ${score}  |  Best: ${highScore}`;
  gameOverModal.classList.add("active");
};

restartBtn.addEventListener("click", () => {
  location.reload();
});

const changeDirection = (e) => {
  if (gameOver && (e.key === "Enter" || e.key === " ")) {
    location.reload();
    return;
  }

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    if (e.preventDefault) e.preventDefault();
  }

  if (!canChangeDirection) return;

  if ((e.key === "ArrowUp" || e.key === "w" || e.key === "W") && velocityY !== 1) {
    velocityX = 0;
    velocityY = -1;
    canChangeDirection = false;
    playSound("move");
  } else if ((e.key === "ArrowDown" || e.key === "s" || e.key === "S") && velocityY !== -1) {
    velocityX = 0;
    velocityY = 1;
    canChangeDirection = false;
    playSound("move");
  } else if ((e.key === "ArrowLeft" || e.key === "a" || e.key === "A") && velocityX !== 1) {
    velocityX = -1;
    velocityY = 0;
    canChangeDirection = false;
    playSound("move");
  } else if ((e.key === "ArrowRight" || e.key === "d" || e.key === "D") && velocityX !== -1) {
    velocityX = 1;
    velocityY = 0;
    canChangeDirection = false;
    playSound("move");
  }
};

controls.forEach((button) =>
  button.addEventListener("click", () =>
    changeDirection({ key: button.dataset.key })
  )
);

const initGame = () => {
  if (gameOver) return handleGameOver();

  canChangeDirection = true;

  let html = `<div class="food" style="grid-area: ${foodY} / ${foodX}"></div>`;

  // Cuando la serpiente come
  if (snakeX === foodX && snakeY === foodY) {
    playSound("eat");
    updateFoodPosition();
    snakeBody.push([foodX, foodY]);
    score++;
    highScore = score >= highScore ? score : highScore;

    localStorage.setItem("high-score", highScore);
    scoreElement.innerText = `Score: ${score}`;
    highScoreElement.innerText = `High Score: ${highScore}`;
  }

  snakeX += velocityX;
  snakeY += velocityY;

  for (let i = snakeBody.length - 1; i > 0; i--) {
    snakeBody[i] = snakeBody[i - 1];
  }

  snakeBody[0] = [snakeX, snakeY];

  if (snakeX <= 0 || snakeX > 30 || snakeY <= 0 || snakeY > 30) {
    return (gameOver = true);
  }

  for (let i = 0; i < snakeBody.length; i++) {
    html += `<div class="head" style="grid-area: ${snakeBody[i][1]} / ${snakeBody[i][0]}"></div>`;
    if (
      i !== 0 &&
      snakeBody[0][1] === snakeBody[i][1] &&
      snakeBody[0][0] === snakeBody[i][0]
    ) {
      gameOver = true;
    }
  }

  playBoard.innerHTML = html;
};

updateFoodPosition();
setIntervalId = setInterval(initGame, 95);
document.addEventListener("keydown", changeDirection);
