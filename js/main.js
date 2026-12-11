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

const memoryGame = document.querySelector("[data-memory-game]");

if (memoryGame) {
  const grid = memoryGame.querySelector("[data-memory-grid]");
  const movesLabel = document.querySelector("[data-memory-moves]");
  const winPanel = memoryGame.querySelector("[data-memory-win]");
  const finalMoves = memoryGame.querySelector("[data-memory-final-moves]");
  const resetButton = memoryGame.querySelector("[data-memory-reset]");
  const achievements = [
    { key: "education", symbol: "✦" },
    { key: "skills", symbol: "⌘" },
    { key: "mentor", symbol: "♫" },
    { key: "robotics", symbol: "◆" },
    { key: "hobbies", symbol: "✿" }
  ];
  const achievementCount = memoryGame.querySelector("[data-memory-achievement-count]");
  const achievementProgress = memoryGame.querySelector("[data-memory-progress]");
  const achievementProgressBar = memoryGame.querySelector("[data-memory-progress-bar]");
  const achievementCards = Array.from(memoryGame.querySelectorAll("[data-achievement]"));
  let flippedCards = [];
  let moves = 0;
  let matchedPairs = 0;
  let locked = false;

  const shuffle = (items) => {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled;
  };

  const resetGame = () => {
    flippedCards = [];
    moves = 0;
    matchedPairs = 0;
    locked = false;
    movesLabel.textContent = "0";
    achievementCount.textContent = "0 / 5";
    achievementProgress.setAttribute("aria-valuenow", "0");
    achievementProgressBar.style.width = "0";
    achievementCards.forEach((card) => card.classList.remove("is-unlocked"));
    winPanel.hidden = true;
    grid.innerHTML = "";

    const cards = achievements.flatMap((achievement) => [
      { symbol: achievement.symbol, achievement: achievement.key },
      { symbol: achievement.symbol, achievement: achievement.key }
    ]);

    shuffle(cards).forEach((cardData, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.dataset.symbol = cardData.symbol;
      card.dataset.achievement = cardData.achievement;
      card.setAttribute("aria-label", `Hidden memory card ${index + 1}`);
      card.innerHTML = '<span class="memory-card-inner"><span class="memory-card-face memory-card-back"></span><span class="memory-card-face memory-card-front" aria-hidden="true"></span></span>';
      card.querySelector(".memory-card-front").textContent = cardData.symbol;
      grid.appendChild(card);
    });
  };

  const unlockAchievement = (achievementKey) => {
    const achievementCard = achievementCards.find((card) => card.dataset.achievement === achievementKey);
    if (!achievementCard || achievementCard.classList.contains("is-unlocked")) return;

    achievementCard.classList.add("is-unlocked");
    matchedPairs += 1;
    achievementCount.textContent = `${matchedPairs} / ${achievements.length}`;
    achievementProgress.setAttribute("aria-valuenow", String(matchedPairs));
    achievementProgressBar.style.width = `${(matchedPairs / achievements.length) * 100}%`;

    if (matchedPairs === achievements.length) finishGame();
  };

  const finishGame = () => {
    finalMoves.textContent = String(moves);
    winPanel.hidden = false;
  };

  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".memory-card");
    if (!card || locked || card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

    card.classList.add("is-flipped");
    card.setAttribute("aria-label", `Card showing ${card.dataset.symbol}`);
    flippedCards.push(card);

    if (flippedCards.length !== 2) return;

    moves += 1;
    movesLabel.textContent = String(moves);
    const [first, second] = flippedCards;

    if (first.dataset.symbol === second.dataset.symbol) {
      first.classList.add("is-matched");
      second.classList.add("is-matched");
      first.disabled = true;
      second.disabled = true;
      flippedCards = [];
      unlockAchievement(first.dataset.achievement);
      return;
    }

    locked = true;
    window.setTimeout(() => {
      first.classList.remove("is-flipped");
      second.classList.remove("is-flipped");
      first.setAttribute("aria-label", "Hidden memory card");
      second.setAttribute("aria-label", "Hidden memory card");
      flippedCards = [];
      locked = false;
    }, 750);
  });

  resetButton.addEventListener("click", resetGame);
  resetGame();
}
