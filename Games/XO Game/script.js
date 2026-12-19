
// 1. Tus Variables Globales Originales
var playerTurn, moves, isGameOver, span, restartButton;
playerTurn = "x";
moves = 0;
isGameOver = false;
span = document.getElementsByTagName("span");

// CONFIGURACIÓN DE SONIDOS ARCADE
const sfxX = new Audio("img/sound X.mp3");
const sfxO = new Audio("img/sound O.mp3");
const sfxEmpate = new Audio("img/empate.mp3");
const sfxVictoria = new Audio("img/victoria.mp3");

sfxX.volume = 0.6;
sfxO.volume = 0.6;
sfxEmpate = 0.7;
sfxVictoria = 0.7;

// Tu botón de reinicio original con el SVG Cyberpunk
restartButton = '<button onclick="playAgain()"><svg xmlns="http://w3.org" width="30" height="30" fill="currentColor" class="bi bi-arrow-repeat" viewBox="0 0 16 16" style="vertical-align: middle; margin-right: 5px;"><path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z"/><path fill-rule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"/></svg> REINICIAR</button>';

// 2. Función de Juego Principal
function play(y) {
  if (y.dataset.player == "none" && window.isGameOver == false) {
    y.innerHTML = playerTurn.toUpperCase(); 
    y.dataset.player = playerTurn;
    y.parentNode.setAttribute("data-player", playerTurn); 
    
    // Reproducir sonido según el turno
    if (playerTurn === "x") {
      sfxX.currentTime = 0;
      sfxX.play().catch(e => {});
    } else {
      sfxO.currentTime = 0;
      sfxO.play().catch(e => {});
    }

    moves++;
    
    if (playerTurn == "x") {
      playerTurn = "o";
    } else if (playerTurn == "o") {
      playerTurn = "x";
    }
  }

  // Tus 8 verificaciones originales
  checkWinner(1, 2, 3);
  checkWinner(4, 5, 6);
  checkWinner(7, 8, 9);
  checkWinner(1, 4, 7);
  checkWinner(2, 5, 8);
  checkWinner(3, 6, 9);
  checkWinner(1, 5, 9);
  checkWinner(3, 5, 7);

  if (moves == 9 && window.isGameOver == false) { 
    draw(); 
  }
}


// 3. Tus Funciones Originales con Esteroides Cyberpunk mi estilo

function checkWinner(a, b, c) {
  a--; b--; c--;
  
  if ((span[a].dataset.player === span[b].dataset.player) && 
      (span[b].dataset.player === span[c].dataset.player) && 
      (span[a].dataset.player === "x" || span[a].dataset.player === "o") && 
      window.isGameOver == false) {
    span[a].parentNode.classList.add("activeBox");
    span[b].parentNode.classList.add("activeBox");
    span[c].parentNode.classList.add("activeBox");
    
    // Sonido de Victoria
    sfxVictoria.currentTime = 0;
    sfxVictoria.play().catch(e => {});

    gameOver(a);
  }
}

function gameOver(a) {
  var botonHtml = '<button onclick="playAgain()"><svg xmlns="http://w3.org" width="30" height="30" fill="currentColor" class="bi bi-arrow-repeat" viewBox="0 0 16 16" style="vertical-align: middle; margin-right: 5px;"><path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z"/><path fill-rule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"/></svg> REINICIAR</button>';
  

  var gameOverAlertElement = "<b>GAME OVER</b><br><br>Player " + span[a].dataset.player.toUpperCase() + ' Win !!! <br><br>' + botonHtml;
  
  var div = document.createElement("div");
  div.className = "alert";
  div.innerHTML = gameOverAlertElement;
  document.getElementsByTagName("body")[0].appendChild(div);
  window.isGameOver = true;
  moves = 0;
}

  // Sonido de empate
function draw() {
  sfxEmpate.currentTime = 0;
  sfxEmpate.play().catch(e => {});
  var botonHtml = '<button onclick="playAgain()"><svg xmlns="http://w3.org" width="30" height="30" fill="currentColor" class="bi bi-arrow-repeat" viewBox="0 0 16 16" style="vertical-align: middle; margin-right: 5px;"><path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z"/><path fill-rule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"/></svg> REINICIAR</button>';
  
  var drawAlertElement = "<b>DRAW!!!</b><br><br>" + botonHtml;
  
  var div = document.createElement("div");
  div.className = "alert";
  div.innerHTML = drawAlertElement;
  document.getElementsByTagName("body")[0].appendChild(div);
  window.isGameOver = true;
  moves = 0;
}


function playAgain() {
  document.getElementsByClassName("alert")[0].parentNode.removeChild(document.getElementsByClassName("alert")[0]);
  resetGame();
  window.isGameOver = false;
  
  for (var k = 0; k < span.length; k++) {
    span[k].parentNode.classList.remove("activeBox");
    span[k].parentNode.removeAttribute("data-player");
  }
}

function resetGame() {
  for (var i = 0; i < span.length; i++) {
    span[i].dataset.player = "none";
    span[i].innerHTML = "&nbsp;";
  }
  playerTurn = "x";
}
