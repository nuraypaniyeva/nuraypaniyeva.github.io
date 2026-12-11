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

const ticTacToe = document.querySelector("[data-tic-tac-toe]");

if (ticTacToe) {
  const cells = Array.from(ticTacToe.querySelectorAll("[data-cell]"));
  const board = ticTacToe.querySelector("[data-ttt-board]");
  const message = ticTacToe.querySelector("[data-ttt-message]");
  const resetButton = ticTacToe.querySelector("[data-ttt-reset]");
  const statusLabel = ticTacToe.querySelector("[data-ttt-status]");
  const countLabel = ticTacToe.querySelector("[data-ttt-count]");
  const progressCount = ticTacToe.querySelector("[data-ttt-progress-count]");
  const progressBar = ticTacToe.querySelector("[data-ttt-progress]");
  const progressFill = ticTacToe.querySelector("[data-ttt-progress-bar]");
  const achievements = Array.from(ticTacToe.querySelectorAll("[data-achievement]:not([data-achievement='master'])"));
  const masterBadge = ticTacToe.querySelector("[data-achievement='master']");
  const toast = ticTacToe.querySelector("[data-achievement-toast]");
  const toastIcon = ticTacToe.querySelector("[data-toast-icon]");
  const toastTitle = ticTacToe.querySelector("[data-toast-title]");
  const achievementNames = [
    "ADA University CS Student",
    "Hardware & Logic Gates Builder",
    "Hour of Code Mentor",
    "Robotics & Creative Soul"
  ];
  const wins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  let state = Array(9).fill("");
  let unlocked = 0;
  let roundLocked = false;
  let aiThinking = false;
  let toastTimer;

  const showToast = (title) => {
    toastTitle.textContent = title;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  };

  const getWinner = (testState) => {
    for (const line of wins) {
      const [a, b, c] = line;
      if (testState[a] && testState[a] === testState[b] && testState[a] === testState[c]) {
        return { mark: testState[a], line };
      }
    }
    return null;
  };

  const updateProgress = () => {
    countLabel.textContent = `${unlocked} / 4`;
    progressCount.textContent = `${unlocked} / 4 unlocked`;
    progressBar.setAttribute("aria-valuenow", String(unlocked));
    progressFill.style.width = `${unlocked * 25}%`;
  };

  const unlockNext = (result) => {
    if (unlocked >= 4) return;

    const achievement = achievements[unlocked];
    achievement.classList.add("is-unlocked");
    toastIcon.textContent = ["CS", "⚙", "♫", "EV3"][unlocked];
    unlocked += 1;
    updateProgress();
    showToast(achievementNames[unlocked - 1]);

    if (unlocked === 4) {
      masterBadge.classList.add("is-unlocked");
      window.setTimeout(() => {
        toastIcon.textContent = "+10";
        showToast("+10 Gamified Bonus");
      }, 500);
    }
  };

  const finishRound = (result) => {
    roundLocked = true;
    aiThinking = false;
    cells.forEach((cell) => { cell.disabled = true; });

    if (result && result.mark === "X") {
      message.textContent = "You win! Brilliant move.";
      statusLabel.textContent = "Round won";
      result.line.forEach((index) => cells[index].classList.add("is-win"));
    } else if (result && result.mark === "O") {
      message.textContent = "The computer wins. Ready for a rematch?";
      statusLabel.textContent = "AI wins";
      result.line.forEach((index) => cells[index].classList.add("is-win"));
    } else {
      message.textContent = "It's a draw. Nicely played.";
      statusLabel.textContent = "Draw";
    }

    unlockNext(result);
  };

  const minimax = (testState, maximizing) => {
    const winner = getWinner(testState);
    if (winner) return winner.mark === "O" ? 10 : -10;
    if (testState.every(Boolean)) return 0;

    if (maximizing) {
      let best = -Infinity;
      testState.forEach((value, index) => {
        if (!value) {
          testState[index] = "O";
          best = Math.max(best, minimax(testState, false));
          testState[index] = "";
        }
      });
      return best;
    }

    let best = Infinity;
    testState.forEach((value, index) => {
      if (!value) {
        testState[index] = "X";
        best = Math.min(best, minimax(testState, true));
        testState[index] = "";
      }
    });
    return best;
  };

  const aiMove = () => {
    aiThinking = true;
    statusLabel.textContent = "AI thinking";
    message.textContent = "Computer is thinking...";

    window.setTimeout(() => {
      let bestScore = -Infinity;
      let move = -1;
      state.forEach((value, index) => {
        if (!value) {
          state[index] = "O";
          const score = minimax(state, false);
          state[index] = "";
          if (score > bestScore) {
            bestScore = score;
            move = index;
          }
        }
      });

      if (move >= 0) {
        state[move] = "O";
        cells[move].textContent = "O";
        cells[move].classList.add("is-o");
        cells[move].setAttribute("aria-label", `Square ${move + 1}: O`);
      }

      aiThinking = false;
      const winner = getWinner(state);
      if (winner || state.every(Boolean)) {
        finishRound(winner);
      } else {
        statusLabel.textContent = "Your turn";
        message.textContent = "Your turn. Place an X.";
        cells.forEach((cell, index) => {
          cell.disabled = Boolean(state[index]);
        });
      }
    }, 420);
  };

  const resetRound = () => {
    state = Array(9).fill("");
    roundLocked = false;
    aiThinking = false;
    statusLabel.textContent = "Your turn";
    message.textContent = "You are X. Make your move.";
    cells.forEach((cell, index) => {
      cell.textContent = "";
      cell.disabled = false;
      cell.className = "ttt-cell";
      cell.setAttribute("aria-label", `Square ${index + 1}: empty`);
    });
  };

  cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {
      if (roundLocked || aiThinking || state[index]) return;
      state[index] = "X";
      cell.textContent = "X";
      cell.classList.add("is-x");
      cell.disabled = true;
      cell.setAttribute("aria-label", `Square ${index + 1}: X`);

      const winner = getWinner(state);
      if (winner || state.every(Boolean)) {
        finishRound(winner);
      } else {
        aiMove();
      }
    });
  });

  resetButton.addEventListener("click", resetRound);
  updateProgress();
}
