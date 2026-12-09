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
  const badgeCount = document.querySelector("[data-badge-count]");
  const badgeProgress = document.querySelector("[data-badge-progress]");
  const progressBar = document.querySelector('[role="progressbar"][aria-label="Resume sections explored"]');
  const badgeMessage = document.querySelector("[data-badge-message]");
  const bonusUnlocked = document.querySelector("[data-bonus-unlocked]");
  const visitedTabs = new Set();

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

    visitedTabs.add(selectedTab);
    const visitedCount = visitedTabs.size;
    badgeCount.textContent = `${visitedCount} / ${tabs.length} badges`;
    badgeProgress.style.width = `${(visitedCount / tabs.length) * 100}%`;
    progressBar.setAttribute("aria-valuenow", String(visitedCount));

    if (visitedCount === tabs.length) {
      badgeMessage.textContent = "All four sections explored. Bonus unlocked!";
      bonusUnlocked.hidden = false;
    } else {
      const remaining = tabs.length - visitedCount;
      badgeMessage.textContent = `${remaining} more ${remaining === 1 ? "section" : "sections"} to unlock +10 bonus points.`;
    }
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
