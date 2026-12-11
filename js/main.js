const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});

const resumeTabs = document.querySelector("[data-resume-tabs]");

if (resumeTabs) {
  const tabs = Array.from(resumeTabs.querySelectorAll('[role="tab"]'));
  const panels = Array.from(resumeTabs.querySelectorAll('[role="tabpanel"]'));

  const activateTab = (tab) => {
    const selectedTab = tab.dataset.tab;

    tabs.forEach((item) => {
      const isSelected = item === tab;
      item.setAttribute("aria-selected", String(isSelected));
      item.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== selectedTab;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    });
  });
}

const brickBreaker = document.querySelector("[data-brick-breaker]");

if (brickBreaker) {
  const canvas = brickBreaker.querySelector("[data-brick-canvas]");
  const ctx = canvas.getContext("2d");
  const scoreLabel = brickBreaker.querySelector("[data-brick-score]");
  const livesLabel = brickBreaker.querySelector("[data-brick-lives]");
  const startButton = brickBreaker.querySelector("[data-brick-start]");
  const statusLabel = brickBreaker.querySelector("[data-brick-status]");
  const countLabel = brickBreaker.querySelector("[data-brick-count]");
  const progressCount = brickBreaker.querySelector("[data-brick-progress-count]");
  const progressBar = brickBreaker.querySelector("[data-brick-progress]");
  const progressFill = brickBreaker.querySelector("[data-brick-progress-bar]");
  const achievementCards = Array.from(brickBreaker.querySelectorAll("[data-brick-achievement]:not([data-brick-achievement='master'])"));
  const masterBadge = brickBreaker.querySelector("[data-brick-achievement='master']");
  const toast = brickBreaker.querySelector("[data-brick-toast]");
  const toastIcon = brickBreaker.querySelector("[data-brick-toast-icon]");
  const toastTitle = brickBreaker.querySelector("[data-brick-toast-title]");

  const paddle = { x: 340, y: 438, width: 112, height: 12, speed: 9 };
  const ball = { x: 380, y: 420, radius: 7, dx: 4.2, dy: -5.2 };
  const particles = [];
  const keys = new Set();
  const milestones = [50, 150, 300, 500];
  const achievementNames = [
    "ADA University CS Student",
    "Logic Gates & Hardware Builder",
    "Hour of Code Mentor",
    "Robotics & Creative Soul"
  ];
  let bricks = [];
  let score = 0;
  let lives = 3;
  let unlocked = 0;
  let running = false;
  let gameOver = false;
  let toastTimer;

  const colors = ["#63ffb1", "#35d6a2", "#58c7ff", "#f2a58d", "#d9b4df"];

  const createBricks = () => {
    bricks = [];
    const rows = 5;
    const cols = 10;
    const gap = 8;
    const width = 66;
    const height = 22;
    const startX = 23;
    const startY = 44;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        bricks.push({ x: startX + col * (width + gap), y: startY + row * (height + gap), width, height, color: colors[row], alive: true });
      }
    }
  };

  const showToast = (icon, title) => {
    toastIcon.textContent = icon;
    toastTitle.textContent = title;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  };

  const updateProgress = () => {
    const displayScore = Math.min(score, 500);
    countLabel.textContent = `${unlocked} / 4`;
    progressCount.textContent = `${displayScore} / 500 XP`;
    progressBar.setAttribute("aria-valuenow", String(displayScore));
    progressFill.style.width = `${(displayScore / 500) * 100}%`;
  };

  const unlockAchievements = () => {
    while (unlocked < milestones.length && score >= milestones[unlocked]) {
      achievementCards[unlocked].classList.add("is-unlocked");
      const icons = ["CS", "⚙", "♫", "EV3"];
      showToast(icons[unlocked], achievementNames[unlocked]);
      unlocked += 1;
      updateProgress();
    }
    if (unlocked === 4) {
      masterBadge.classList.add("is-unlocked");
      statusLabel.textContent = "+10 bonus unlocked";
      window.setTimeout(() => showToast("+10", "+10 Gamified Bonus"), 450);
    }
  };

  const resetBall = () => {
    ball.x = paddle.x + paddle.width / 2;
    ball.y = paddle.y - ball.radius - 4;
    ball.dx = 4.2 * (Math.random() > .5 ? 1 : -1);
    ball.dy = -5.2;
  };

  const spawnParticles = (x, y, color) => {
    for (let i = 0; i < 11; i += 1) {
      particles.push({
        x, y,
        dx: (Math.random() - .5) * 5,
        dy: (Math.random() - .5) * 5,
        life: 30 + Math.random() * 18,
        color
      });
    }
  };

  const startGame = () => {
    if (gameOver) {
      score = 0;
      lives = 3;
      unlocked = 0;
      gameOver = false;
      achievementCards.forEach((card) => card.classList.remove("is-unlocked"));
      masterBadge.classList.remove("is-unlocked");
      createBricks();
      statusLabel.textContent = "Playing";
    }
    resetBall();
    running = true;
    startButton.textContent = "Restart";
    scoreLabel.textContent = String(score).padStart(4, "0");
    livesLabel.textContent = Array(lives).fill("♥").join(" ");
  };

  const loseLife = () => {
    lives -= 1;
    livesLabel.textContent = lives > 0 ? Array(lives).fill("♥").join(" ") : "—";
    if (lives <= 0) {
      running = false;
      gameOver = true;
      statusLabel.textContent = "Game over";
      startButton.textContent = "Play again";
    } else {
      resetBall();
      statusLabel.textContent = `${lives} lives remaining`;
    }
  };

  const update = () => {
    if (keys.has("ArrowLeft") && paddle.x > 8) paddle.x -= paddle.speed;
    if (keys.has("ArrowRight") && paddle.x + paddle.width < canvas.width - 8) paddle.x += paddle.speed;

    if (!running) return;

    ball.x += ball.dx;
    ball.y += ball.dy;
    if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) ball.dx *= -1;
    if (ball.y - ball.radius <= 0) ball.dy *= -1;
    if (ball.y - ball.radius > canvas.height) loseLife();

    if (ball.dy > 0 && ball.y + ball.radius >= paddle.y &&
        ball.x >= paddle.x && ball.x <= paddle.x + paddle.width &&
        ball.y - ball.radius <= paddle.y + paddle.height) {
      const hit = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      ball.dx = hit * 6.5;
      ball.dy = -Math.max(5.2, Math.abs(ball.dy));
      spawnParticles(ball.x, paddle.y, "#63ffb1");
    }

    bricks.forEach((brick) => {
      if (!brick.alive) return;
      if (ball.x + ball.radius > brick.x && ball.x - ball.radius < brick.x + brick.width &&
          ball.y + ball.radius > brick.y && ball.y - ball.radius < brick.y + brick.height) {
        brick.alive = false;
        ball.dy *= -1;
        score += 10;
        scoreLabel.textContent = String(score).padStart(4, "0");
        spawnParticles(ball.x, ball.y, brick.color);
        unlockAchievements();
      }
    });

    if (bricks.every((brick) => !brick.alive)) {
      createBricks();
      resetBall();
      paddle.width = Math.max(78, paddle.width - 4);
      statusLabel.textContent = "New wave!";
      score += 50;
      scoreLabel.textContent = String(score).padStart(4, "0");
      unlockAchievements();
    }

    particles.forEach((particle) => {
      particle.x += particle.dx;
      particle.y += particle.dy;
      particle.dx *= .98;
      particle.dy *= .98;
      particle.life -= 1;
    });
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
  };

  const draw = () => {
    ctx.fillStyle = "#080c0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(99,255,177,.055)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 38) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 38) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    bricks.forEach((brick) => {
      if (!brick.alive) return;
      ctx.save();
      ctx.shadowColor = brick.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.fillRect(brick.x + 4, brick.y + 3, brick.width - 8, 3);
      ctx.restore();
    });

    ctx.save();
    ctx.shadowColor = "#63ffb1";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#63ffb1";
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = "#eaff78";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#eaff78";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    particles.forEach((particle) => {
      ctx.globalAlpha = Math.min(1, particle.life / 20);
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, 3, 3);
    });
    ctx.globalAlpha = 1;

    if (!running) {
      ctx.fillStyle = "rgba(8,12,10,.76)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#edf9ed";
      ctx.textAlign = "center";
      ctx.font = "700 24px monospace";
      ctx.fillText(gameOver ? "GAME OVER" : "READY?", canvas.width / 2, canvas.height / 2);
      ctx.fillStyle = "#91a69b";
      ctx.font = "10px monospace";
      ctx.fillText(gameOver ? "Press Play again" : "Press Start game", canvas.width / 2, canvas.height / 2 + 28);
    }
  };

  const gameLoop = () => {
    update();
    draw();
    window.requestAnimationFrame(gameLoop);
  };

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      keys.add(event.key);
    }
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key));

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    paddle.x = Math.max(8, Math.min(canvas.width - paddle.width - 8, mouseX - paddle.width / 2));
  });

  startButton.addEventListener("click", startGame);
  createBricks();
  resetBall();
  updateProgress();
  livesLabel.textContent = "♥ ♥ ♥";
  gameLoop();
}
