const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const rulesScreen = document.getElementById("rules-screen");
const startBtn = document.getElementById("start-btn");

let playerX;
let bullets = [];
let enemies = [];
let score = 0;
let lives = 3;
let gameOver = false;
let enemyInterval;

function resetPlayer() {
  playerX = window.innerWidth / 2 - 30;
  player.style.left = playerX + "px";
}

// Movement & shooting, but only when game is running
document.addEventListener("keydown", (e) => {
  if (gameOver) return;

  if (e.key === "ArrowLeft") {
    playerX -= 20;
    if (playerX < 0) playerX = 0;
  } else if (e.key === "ArrowRight") {
    playerX += 20;
    if (playerX > window.innerWidth - 60) playerX = window.innerWidth - 60;
  } else if (e.key === " ") {
    shootBullet();
  }
  player.style.left = playerX + "px";
});

function shootBullet() {
  const bullet = document.createElement("div");
  bullet.classList.add("bullet");
  bullet.style.left = playerX + 27 + "px";
  bullet.style.bottom = "40px";
  game.appendChild(bullet);
  bullets.push(bullet);
}

function spawnEnemy() {
  if (gameOver) return;
  const enemy = document.createElement("div");
  enemy.classList.add("enemy");
  enemy.style.left = Math.random() * (window.innerWidth - 40) + "px";
  game.appendChild(enemy);
  enemies.push(enemy);
}

function updateGame() {
  if (gameOver) return;

  bullets.forEach((bullet, i) => {
    let bottom = parseInt(bullet.style.bottom);
    bottom += 10;
    if (bottom > window.innerHeight) {
      bullet.remove();
      bullets.splice(i, 1);
    } else {
      bullet.style.bottom = bottom + "px";
    }
  });

  enemies.forEach((enemy, i) => {
    let top = parseInt(enemy.style.top) || 0;
    top += 3;
    if (top > window.innerHeight - 60) {
      enemy.remove();
      enemies.splice(i, 1);
      loseLife();
    } else {
      enemy.style.top = top + "px";
    }
  });

  bullets.forEach((bullet, bIndex) => {
    const bRect = bullet.getBoundingClientRect();
    enemies.forEach((enemy, eIndex) => {
      const eRect = enemy.getBoundingClientRect();
      if (
        bRect.left < eRect.right &&
        bRect.right > eRect.left &&
        bRect.top < eRect.bottom &&
        bRect.bottom > eRect.top
      ) {
        bullet.remove();
        enemy.remove();
        bullets.splice(bIndex, 1);
        enemies.splice(eIndex, 1);
        score++;
        scoreEl.textContent = score;
      }
    });
  });

  requestAnimationFrame(updateGame);
}

function loseLife() {
  lives--;
  livesEl.textContent = lives;
  if (lives <= 0) {
    endGame();
  }
}

function endGame() {
  gameOver = true;
  clearInterval(enemyInterval);

  enemies.forEach(e => e.remove());
  bullets.forEach(b => b.remove());
  enemies = [];
  bullets = [];

  Swal.fire({
    title: 'Game Over',
    text: `Your score: ${score}`,
    icon: 'error',
    confirmButtonText: 'Play Again',
    allowOutsideClick: false,
    allowEscapeKey: false
  }).then(() => {
    restartGame();
  });
}

function restartGame() {
  score = 0;
  lives = 3;
  gameOver = false;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  resetPlayer();
  enemyInterval = setInterval(spawnEnemy, 1500);
  updateGame();
}

startBtn.addEventListener("click", () => {
  rulesScreen.style.display = "none";
  game.style.display = "block";
  resetPlayer();
  enemyInterval = setInterval(spawnEnemy, 1500);
  updateGame();
});
