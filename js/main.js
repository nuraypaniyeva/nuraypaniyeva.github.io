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

const gamifiedResume = document.querySelector("[data-gamified-resume]");

if (gamifiedResume) {
  const quests = Array.from(gamifiedResume.querySelectorAll("[data-quest]"));
  const badges = Array.from(gamifiedResume.querySelectorAll("[data-badge]"));
  const levelLabel = gamifiedResume.querySelector("[data-resume-level]");
  const xpLabel = gamifiedResume.querySelector("[data-resume-xp]");
  const progressCount = gamifiedResume.querySelector("[data-resume-progress-count]");
  const progressBar = gamifiedResume.querySelector("[data-resume-progress]");
  const progressFill = gamifiedResume.querySelector("[data-resume-progress-bar]");
  const toast = gamifiedResume.querySelector("[data-achievement-toast]");
  const toastIcon = gamifiedResume.querySelector("[data-toast-icon]");
  const toastTitle = gamifiedResume.querySelector("[data-toast-title]");
  const badgeNames = {
    education: ["CS", "ADA University Explorer"],
    skills: ["</>", "Code Builder"],
    teamwork: ["EV3", "Teamwork Achiever"],
    creative: ["♪✦", "Creative Spirit"]
  };
  let xp = 0;
  let completed = 0;
  let toastTimer;

  const showToast = (icon, title) => {
    toastIcon.textContent = icon;
    toastTitle.textContent = title;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  };

  quests.forEach((quest) => {
    quest.addEventListener("click", () => {
      const isComplete = quest.classList.contains("is-complete");
      const detail = quest.querySelector(".quest-detail");
      const willExpand = quest.getAttribute("aria-expanded") !== "true";

      quests.forEach((otherQuest) => {
        if (otherQuest !== quest) {
          otherQuest.setAttribute("aria-expanded", "false");
          otherQuest.querySelector(".quest-detail").hidden = true;
        }
      });

      quest.setAttribute("aria-expanded", String(willExpand));
      detail.hidden = !willExpand;

      if (!isComplete) {
        quest.classList.add("is-complete");
        completed += 1;
        xp = completed * 25;
        const level = Math.min(completed + 1, 4);
        const badgeKey = quest.dataset.quest;
        const badge = badges.find((item) => item.dataset.badge === badgeKey);

        levelLabel.textContent = `Level ${level}`;
        xpLabel.textContent = `${xp} / 100 XP`;
        progressCount.textContent = `${completed} / 4 quests`;
        progressBar.setAttribute("aria-valuenow", String(xp));
        progressFill.style.width = `${xp}%`;
        if (badge) badge.classList.add("is-unlocked");

        showToast(...badgeNames[badgeKey]);

        if (completed === 4) {
          const masterBadge = badges.find((item) => item.dataset.badge === "master");
          masterBadge.classList.add("is-unlocked");
          window.setTimeout(() => showToast("+10", "+10 Gamified Resume Master"), 350);
        }
      }
    });
  });
}
