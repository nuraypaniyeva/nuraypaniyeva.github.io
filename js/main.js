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

const campusExplorer = document.querySelector("[data-campus-explorer]");

if (campusExplorer) {
  const canvas = campusExplorer.querySelector("[data-campus-canvas]");
  const context = canvas.getContext("2d");
  const statusLabel = campusExplorer.querySelector("[data-campus-status]");
  const countLabel = campusExplorer.querySelector("[data-campus-count]");
  const progressCount = campusExplorer.querySelector("[data-campus-progress-count]");
  const progressBar = campusExplorer.querySelector("[data-campus-progress]");
  const progressFill = campusExplorer.querySelector("[data-campus-progress-bar]");
  const hint = campusExplorer.querySelector("[data-campus-hint]");
  const achievementCards = Array.from(campusExplorer.querySelectorAll("[data-campus-achievement]:not([data-campus-achievement='master'])"));
  const masterBadge = campusExplorer.querySelector("[data-campus-achievement='master']");
  const zoneCard = campusExplorer.querySelector("[data-zone-card]");
  const zoneTitle = campusExplorer.querySelector("[data-zone-title]");
  const zoneDetail = campusExplorer.querySelector("[data-zone-detail]");
  const zoneKicker = campusExplorer.querySelector("[data-zone-kicker]");
  const zoneClose = campusExplorer.querySelector("[data-zone-close]");
  const toast = campusExplorer.querySelector("[data-campus-toast]");
  const toastIcon = campusExplorer.querySelector("[data-campus-toast-icon]");
  const toastTitle = campusExplorer.querySelector("[data-campus-toast-title]");
  const directions = Array.from(campusExplorer.querySelectorAll("[data-direction]"));
  const interactButton = campusExplorer.querySelector("[data-campus-interact]");

  const zones = [
    { id: 0, name: "ADA University Hub", x: 110, y: 95, w: 170, h: 120, color: "#d3ef88", badge: "CS", detail: "Nuray Paniyeva is a Computer Science student at ADA University, building a foundation in programming, logic, hardware, and problem-solving." },
    { id: 1, name: "Hardware & Code Lab", x: 440, y: 78, w: 170, h: 120, color: "#f2a58d", badge: "LAB", detail: "Her technical toolkit includes HTML, CSS, JavaScript, MakeCode, digital logic, and hands-on breadboard and transistor circuit work." },
    { id: 2, name: "Team 17 Arena", x: 76, y: 280, w: 210, h: 112, color: "#86a8ca", badge: "EV3", detail: "Nuray mentored students through an Hour of Code session and contributed to Team 17's LEGO Mindstorms EV3 robotics project through teamwork, testing, and documentation." },
    { id: 3, name: "Creative Studio", x: 446, y: 282, w: 170, h: 112, color: "#d9b4df", badge: "ART", detail: "Drawing and listening to music are Nuray's favorite creative hobbies for recharging and finding fresh inspiration." }
  ];

  const avatar = { x: 360, y: 215, radius: 11, speed: 2.8, facing: "down" };
  const keys = new Set();
  let target = null;
  let unlocked = 0;
  const explored = new Set();
  let toastTimer;
  let pulse = 0;
  let lastNearbyId = null;

  const showToast = (icon, title) => {
    toastIcon.textContent = icon;
    toastTitle.textContent = title;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  };

  const updateProgress = () => {
    countLabel.textContent = `${unlocked} / 4`;
    progressCount.textContent = `${unlocked} / 4 unlocked`;
    progressBar.setAttribute("aria-valuenow", String(unlocked));
    progressFill.style.width = `${unlocked * 25}%`;
  };

  const openZone = (zone) => {
    zoneCard.hidden = false;
    zoneTitle.textContent = zone.name;
    zoneDetail.textContent = zone.detail;
    zoneKicker.textContent = `Zone ${zone.id + 1} discovered`;

    if (!explored.has(zone.id)) {
      explored.add(zone.id);
      achievementCards[zone.id].classList.add("is-unlocked");
      unlocked += 1;
      updateProgress();
      showToast(zone.badge, zone.name);
      statusLabel.textContent = `${unlocked} / 4 zones explored`;
      hint.textContent = `${unlocked} of 4 achievements unlocked · Explore the remaining zones`;
    }

    if (unlocked === 4) {
      masterBadge.classList.add("is-unlocked");
      window.setTimeout(() => showToast("+10", "+10 Gamified Resume Master"), 500);
    }
  };

  const getNearZone = () => zones.find((zone) =>
    avatar.x > zone.x - 28 && avatar.x < zone.x + zone.w + 28 &&
    avatar.y > zone.y - 28 && avatar.y < zone.y + zone.h + 28
  );

  const interact = () => {
    const zone = getNearZone();
    if (zone) openZone(zone);
  };

  const drawBuilding = (zone) => {
    const explored = achievementCards[zone.id].classList.contains("is-unlocked");
    context.save();
    context.shadowColor = explored ? "#d3ef88" : zone.color;
    context.shadowBlur = 12 + Math.sin(pulse) * 5;
    context.fillStyle = explored ? "#7d9a72" : zone.color;
    context.fillRect(zone.x, zone.y, zone.w, zone.h);
    context.shadowBlur = 0;
    context.fillStyle = "#f7f7f2";
    context.fillRect(zone.x + 12, zone.y + 12, zone.w - 24, zone.h - 24);
    context.fillStyle = explored ? "#355f4b" : "#5b665a";
    context.fillRect(zone.x + 20, zone.y + 20, zone.w - 40, 18);
    context.fillStyle = "#355f4b";
    context.fillRect(zone.x + zone.w / 2 - 18, zone.y + zone.h - 36, 36, 36);
    context.fillStyle = "#1d2722";
    context.font = "bold 11px monospace";
    context.textAlign = "center";
    context.fillText(zone.name, zone.x + zone.w / 2, zone.y + zone.h + 18);
    context.restore();
  };

  const drawMap = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#b7c79f";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "#d8d0b2";
    context.fillRect(330, 0, 60, 430);
    context.fillRect(0, 220, 720, 48);
    context.fillStyle = "#c0b78f";
    for (let x = 8; x < 720; x += 32) {
      context.fillRect(x, 238, 16, 3);
    }
    for (let y = 8; y < 430; y += 32) {
      context.fillRect(352, y, 3, 16);
    }

    zones.forEach(drawBuilding);

    context.fillStyle = "#355f4b";
    context.beginPath();
    context.arc(avatar.x, avatar.y + 4, avatar.radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f2a58d";
    context.beginPath();
    context.arc(avatar.x, avatar.y - 5, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1d2722";
    context.fillRect(avatar.x - 8, avatar.y - 12, 16, 4);
    context.fillStyle = "#f7f7f2";
    context.fillRect(avatar.x - 3, avatar.y - 7, 2, 2);
    context.fillRect(avatar.x + 3, avatar.y - 7, 2, 2);
  };

  const updateAvatar = () => {
    let dx = 0;
    let dy = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("w")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) dy += 1;

    if (target) {
      const tx = target.x;
      const ty = target.y;
      const distanceX = tx - avatar.x;
      const distanceY = ty - avatar.y;
      if (Math.abs(distanceX) < 5 && Math.abs(distanceY) < 5) {
        target = null;
        openZone(targetZone);
      } else {
        dx = Math.abs(distanceX) > 5 ? Math.sign(distanceX) : 0;
        dy = Math.abs(distanceY) > 5 ? Math.sign(distanceY) : 0;
      }
    }

    if (dx || dy) {
      avatar.x = Math.max(16, Math.min(canvas.width - 16, avatar.x + dx * avatar.speed));
      avatar.y = Math.max(16, Math.min(canvas.height - 16, avatar.y + dy * avatar.speed));
      if (dx < 0) avatar.facing = "left";
      if (dx > 0) avatar.facing = "right";
      if (dy < 0) avatar.facing = "up";
      if (dy > 0) avatar.facing = "down";
    }

    const nearZone = getNearZone();
    if (nearZone) {
      statusLabel.textContent = `Near ${nearZone.name}`;
      hint.textContent = "Press E or use Interact to explore this zone";
      if (lastNearbyId !== nearZone.id) {
        lastNearbyId = nearZone.id;
        openZone(nearZone);
      }
    } else {
      lastNearbyId = null;
      statusLabel.textContent = `${unlocked} / 4 zones explored`;
      hint.textContent = "Move with WASD or arrow keys · Click a building to walk there";
    }
  };

  let targetZone = null;
  const gameLoop = () => {
    pulse += 0.06;
    updateAvatar();
    drawMap();
    window.requestAnimationFrame(gameLoop);
  };

  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(event.key)) {
      event.preventDefault();
      keys.add(event.key);
    }
    if (event.key === "e" || event.key === "E") interact();
  });

  window.addEventListener("keyup", (event) => keys.delete(event.key));

  directions.forEach((button) => {
    const direction = button.dataset.direction;
    const keyMap = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
    const down = (event) => { event.preventDefault(); target = null; keys.add(keyMap[direction]); };
    const up = () => keys.delete(keyMap[direction]);
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointerleave", up);
  });

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const zone = zones.find((item) => x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h);
    if (!zone) return;
    targetZone = zone;
    target = { x: zone.x + zone.w / 2, y: Math.min(canvas.height - 20, zone.y + zone.h + 42) };
  });

  interactButton.addEventListener("click", interact);
  zoneClose.addEventListener("click", () => { zoneCard.hidden = true; });
  zoneCard.addEventListener("keydown", (event) => {
    if (event.key === "Escape") zoneCard.hidden = true;
  });

  updateProgress();
  gameLoop();
}
