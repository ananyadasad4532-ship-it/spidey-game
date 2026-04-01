// ================= CANVAS =================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 600;

// ================= SCREENS =================
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const pauseMenu = document.getElementById("pauseMenu");
const resultScreen = document.getElementById("resultScreen");

// ================= BUTTONS =================
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const exitBtn = document.getElementById("exitBtn");
const soundBtn = document.getElementById("soundBtn");

// ================= UI =================
const scoreDisplay = document.getElementById("score");
const finalScore = document.getElementById("finalScore");
const statusText = document.getElementById("statusText");
const diffButtons = document.querySelectorAll(".diffBtn");

// ================= GAME STATE =================
let bird, pipes;
let velocity, gravity, lift;
let score, frames;
let pipeGap, pipeSpeed, spawnRate;
let animationId;
let gameRunning = false;
let paused = false;
let difficulty = "easy";
const winScore = 10;

// ================= SOUND =================
let soundOn = true;

const flapSound = new Audio("assets/flap.wav");
const scoreSound = new Audio("assets/score.wav");


const bgm = new Audio("assets/bgm.mp3");
bgm.loop = true;
bgm.volume = 0.5;

const winSound = new Audio("assets/win.mp3");
const loseSound = new Audio("assets/lose.mp3");

// ================= IMAGES =================
const birdImg = new Image();
birdImg.src = "assets/bird.png";

// 🖼️ GAME BACKGROUND IMAGE (NEW)
const bgGame = new Image();
bgGame.src = "assets/bg-game.jpg";

// ================= SCREEN CONTROL =================
function showScreen(screen) {
  [startScreen, gameScreen, pauseMenu, resultScreen].forEach(s => {
    s.classList.add("hidden");
  });
  screen.classList.remove("hidden");
}

// ================= DIFFICULTY =================
diffButtons.forEach(btn => {
  btn.onclick = () => {
    diffButtons.forEach(b => b.classList.remove("activeDiff"));
    btn.classList.add("activeDiff");
    difficulty = btn.dataset.level;
  };
});

function applyDifficulty() {

  if (difficulty === "easy") {
    gravity = 0.25;
    lift = -6;
    pipeSpeed = 2;
    pipeGap = 180;
    spawnRate = 110; // slower pipes
  }

  else if (difficulty === "medium") {
    gravity = 0.25;
    lift = -6;
    pipeSpeed = 3;
    pipeGap = 140;
    spawnRate = 90;
  }

  else if (difficulty === "hard") {
    gravity = 0.65;
    lift = -9;
    pipeSpeed = 4;
    pipeGap = 120;
    spawnRate = 85;
  }
}

// ================= RESET =================
function resetGame() {
  bird = { x: 80, y: 200 };
  pipes = [];
  velocity = 0;
  score = 0;
  frames = 0;
  scoreDisplay.innerText = "0";
}

// ================= PIPE =================
function createPipe() {
  let top = Math.random() * (canvas.height - pipeGap - 100) + 10;

  pipes.push({
    x: canvas.width,
    top: top,
    bottom: canvas.height - (top + pipeGap),
    width: 40,
    passed: false
  });
}

// ================= BACKGROUND DRAW (NEW) =================
function drawBackground() {
  if (!bgGame.complete) return;

  const imgRatio = bgGame.width / bgGame.height;
  const canvasRatio = canvas.width / canvas.height;

  let drawWidth, drawHeight;

  if (imgRatio > canvasRatio) {
    drawWidth = canvas.width;
    drawHeight = canvas.width / imgRatio;
  } else {
    drawHeight = canvas.height;
    drawWidth = canvas.height * imgRatio;
  }

  const x = (canvas.width - drawWidth) / 2;
  const y = (canvas.height - drawHeight) / 2;

  ctx.drawImage(bgGame, x, y, drawWidth, drawHeight);

  // Optional overlay for clarity
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ================= DRAW =================
function drawBird() {
  ctx.save();

  let angle = Math.min(Math.max(velocity * 0.05, -0.5), 0.5);
  ctx.translate(bird.x + 20, bird.y + 20);
  ctx.rotate(angle);

  ctx.drawImage(birdImg, -20, -20, 40, 40);

  ctx.restore();
}

function drawPipes() {
  pipes.forEach(pipe => {
    let grad = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
    grad.addColorStop(0, "#dee13e");
    grad.addColorStop(1, "#dee13e");

    ctx.fillStyle = grad;

    ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
    ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
  });
}

// ================= UPDATE =================
function update() {
  if (!gameRunning || paused) return;

  velocity += gravity;
  velocity *= 0.98; // slight air resistance

  // limit falling speed (prevents glitchy drop)
  if (velocity > 10) velocity = 10;

  bird.y += velocity;

  if (frames % spawnRate === 0) createPipe();

  pipes.forEach(pipe => {
    pipe.x -= pipeSpeed;

    if (!pipe.passed && pipe.x + pipe.width < bird.x) {
      score++;
      scoreDisplay.innerText = score;
      pipe.passed = true;

      if (soundOn) scoreSound.play();
    }

    if (
      bird.x < pipe.x + pipe.width &&
      bird.x + 30 > pipe.x &&
      (bird.y < pipe.top || bird.y + 30 > canvas.height - pipe.bottom)
    ) {
      endGame(false);
    }
  });

  if (bird.y + 30 > canvas.height || bird.y < 0) {
    endGame(false);
  }

  if (score >= winScore) {
    endGame(true);
  }
}

// ================= LOOP =================
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground(); // 🖼️ NEW
  update();
  drawBird();
  drawPipes();

  frames++;
  animationId = requestAnimationFrame(loop);
}

// ================= CONTROLS =================
function flap(e) {
  if (!gameRunning || paused) return;
  if (e.target.tagName === "BUTTON") return;

  velocity = lift;

  if (soundOn) {
    flapSound.currentTime = 0; // prevents overlap bug
    flapSound.play();
  }
}

document.addEventListener("click", flap);
document.addEventListener("keydown", flap);
document.addEventListener("touchstart", flap);

// ================= START =================
startBtn.onclick = () => {
  applyDifficulty();
  resetGame();

  gameRunning = true;
  paused = false;

  showScreen(gameScreen);

  cancelAnimationFrame(animationId);
  loop();

  if (soundOn) {
    bgm.currentTime = 0;
    bgm.play();
  }
};

// ================= PAUSE =================
pauseBtn.onclick = () => {
  paused = true;
  showScreen(pauseMenu);
  bgm.pause();
};

resumeBtn.onclick = () => {
  paused = false;
  showScreen(gameScreen);
  if (soundOn) bgm.play();
};

exitBtn.onclick = () => {
  gameRunning = false;
  bgm.pause();
  showScreen(startScreen);
};

// ================= SOUND TOGGLE =================
soundBtn.onclick = () => {
  soundOn = !soundOn;
  soundBtn.innerText = soundOn ? "🔊 Sound: ON" : "🔇 Sound: OFF";

  if (!soundOn) bgm.pause();
};

// ================= END GAME =================
function endGame(win) {
  gameRunning = false;
  cancelAnimationFrame(animationId);
  bgm.pause();

  finalScore.innerText = "Score: " + score;

  if (win) {
    statusText.innerText = "YOU WIN 🎉";
    statusText.className = "win";
    if (soundOn) winSound.play();
  } else {
    statusText.innerText = "GAME OVER 💀";
    statusText.className = "lose";
    if (soundOn) loseSound.play();
  }

  showScreen(resultScreen);
}

// ================= RESTART =================
restartBtn.onclick = () => {
  showScreen(startScreen);
};