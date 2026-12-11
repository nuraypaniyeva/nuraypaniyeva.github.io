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

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    });
  });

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
}

const campusExplorer = document.querySelector("[data-campus-explorer]");

if (campusExplorer) {
  const canvas = campusExplorer.querySelector("[data-campus-canvas]");
  const ctx = canvas.getContext("2d");
  const countLabel = campusExplorer.querySelector("[data-campus-count]");
  const statusLabel = campusExplorer.querySelector("[data-campus-status]");
  const progressCount = campusExplorer.querySelector("[data-campus-progress-count]");
  const progressBar = campusExplorer.querySelector("[data-campus-progress]");
  const progressFill = campusExplorer.querySelector("[data-campus-progress-bar]");
  const hint = campusExplorer.querySelector("[data-campus-hint]");
  const cards = Array.from(campusExplorer.querySelectorAll("[data-campus-achievement]:not([data-campus-achievement='master'])"));
  const master = campusExplorer.querySelector("[data-campus-achievement='master']");
  const zoneCard = campusExplorer.querySelector("[data-zone-card]");
  const zoneTitle = campusExplorer.querySelector("[data-zone-title]");
  const zoneDetail = campusExplorer.querySelector("[data-zone-detail]");
  const zoneClose = campusExplorer.querySelector("[data-zone-close]");
  const toast = campusExplorer.querySelector("[data-campus-toast]");
  const toastTitle = campusExplorer.querySelector("[data-campus-toast-title]");

  const zones = [
    { id: 0, name: "ADA University Hub", x: 76, y: 74, w: 178, h: 112, color: "#d3ef88", badge: "CS", detail: "Nuray Paniyeva is a Computer Science student at ADA University, building a foundation in programming, logic, hardware, and problem-solving." },
    { id: 1, name: "Hardware & Code Lab", x: 466, y: 74, w: 178, h: 112, color: "#f2a58d", badge: "LAB", detail: "Technical skills: HTML, CSS, JavaScript, MakeCode, and Logic Gates, supported by hands-on circuit and hardware experience." },
    { id: 2, name: "Team 17 Arena", x: 76, y: 284, w: 178, h: 112, color: "#86a8ca", badge: "EV3", detail: "Experience: SITE 1101 Team 17, including an Hour of Code mentorship and LEGO Mindstorms EV3 robotics teamwork." },
    { id: 3, name: "Creative Studio", x: 466, y: 284, w: 178, h: 112, color: "#d9b4df", badge: "ART", detail: "Creative side: drawing and listening to music keep Nuray inspired and balanced." }
  ];

  const avatar = { x: 360, y: 215, radius: 12, speed: 3 };
  const keys = new Set();
  const explored = new Set();
  let target = null;
  let targetZone = null;
  let pulse = 0;
  let toastTimer;
  let lastNearby = null;

  const showToast = (title) => {
    toastTitle.textContent = title;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3000);
  };

  const updateProgress = () => {
    const unlocked = explored.size;
    countLabel.textContent = `${unlocked} / 4`;
    statusLabel.textContent = unlocked === 4 ? "+10 bonus unlocked" : "Keep exploring";
    progressCount.textContent = `${unlocked} / 4 unlocked`;
    progressBar.setAttribute("aria-valuenow", String(unlocked));
    progressFill.style.width = `${unlocked * 25}%`;
  };

  const openZone = (zone) => {
    zoneTitle.textContent = zone.name;
    zoneDetail.textContent = zone.detail;
    zoneCard.hidden = false;
    if (!explored.has(zone.id)) {
      explored.add(zone.id);
      cards[zone.id].classList.add("is-unlocked");
      showToast(`${zone.badge} Achievement Unlocked`);
      updateProgress();
      if (explored.size === 4) {
        master.classList.add("is-unlocked");
        window.setTimeout(() => showToast("+10 Gamified Resume Master"), 450);
      }
    }
  };

  const getNearZone = () => zones.find((zone) =>
    avatar.x >= zone.x - 24 && avatar.x <= zone.x + zone.w + 24 &&
    avatar.y >= zone.y - 24 && avatar.y <= zone.y + zone.h + 24
  );

  const drawTree = (x, y) => {
    ctx.fillStyle = "#c4b38a";
    ctx.fillRect(x - 3, y + 8, 6, 16);
    ctx.fillStyle = "#819767";
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9aaf78";
    ctx.beginPath();
    ctx.arc(x - 5, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawBuilding = (zone) => {
    const unlocked = explored.has(zone.id);
    ctx.save();
    ctx.shadowColor = unlocked ? "#355f4b" : zone.color;
    ctx.shadowBlur = unlocked ? 8 : 10 + Math.sin(pulse) * 4;
    ctx.fillStyle = unlocked ? "#355f4b" : zone.color;
    ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f7f7f2";
    ctx.fillRect(zone.x + 12, zone.y + 12, zone.w - 24, zone.h - 24);
    ctx.fillStyle = unlocked ? "#355f4b" : "#7b8877";
    ctx.fillRect(zone.x + 20, zone.y + 20, zone.w - 40, 16);
    ctx.fillStyle = "#355f4b";
    ctx.fillRect(zone.x + zone.w / 2 - 18, zone.y + zone.h - 38, 36, 38);
    ctx.fillStyle = "#1d2722";
    ctx.font = "700 11px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(zone.name, zone.x + zone.w / 2, zone.y + zone.h + 18);
    ctx.restore();
  };

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#dfe5cf";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ece7d6";
    ctx.fillRect(340, 0, 46, canvas.height);
    ctx.fillRect(0, 205, canvas.width, 46);
    ctx.fillStyle = "rgba(53,95,75,.12)";
    for (let x = 350; x < 386; x += 12) {
      for (let y = 6; y < canvas.height; y += 24) ctx.fillRect(x, y, 3, 8);
    }
    drawTree(36, 45); drawTree(304, 52); drawTree(410, 45); drawTree(690, 58);
    drawTree(36, 240); drawTree(304, 390); drawTree(418, 390); drawTree(688, 232);
    zones.forEach(drawBuilding);

    ctx.fillStyle = "#355f4b";
    ctx.beginPath();
    ctx.arc(avatar.x, avatar.y + 5, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2a58d";
    ctx.beginPath();
    ctx.arc(avatar.x, avatar.y - 5, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1d2722";
    ctx.fillRect(avatar.x - 8, avatar.y - 13, 16, 4);
  };

  const update = () => {
    let dx = 0;
    let dy = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("w")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) dy += 1;

    if (target) {
      const distanceX = target.x - avatar.x;
      const distanceY = target.y - avatar.y;
      if (Math.abs(distanceX) < 5 && Math.abs(distanceY) < 5) {
        target = null;
        openZone(targetZone);
      } else {
        dx = Math.abs(distanceX) > 5 ? Math.sign(distanceX) : 0;
        dy = Math.abs(distanceY) > 5 ? Math.sign(distanceY) : 0;
      }
    }

    avatar.x = Math.max(14, Math.min(canvas.width - 14, avatar.x + dx * avatar.speed));
    avatar.y = Math.max(14, Math.min(canvas.height - 14, avatar.y + dy * avatar.speed));

    const near = getNearZone();
    if (near) {
      statusLabel.textContent = `Near ${near.name}`;
      hint.textContent = "Press E or use the Interact button";
      if (lastNearby !== near.id) {
        lastNearby = near.id;
        openZone(near);
      }
    } else {
      lastNearby = null;
      statusLabel.textContent = `${explored.size} / 4 zones explored`;
      hint.textContent = "WASD / arrows · Click a building to walk there";
    }
  };

  const loop = () => {
    pulse += .06;
    update();
    draw();
    window.requestAnimationFrame(loop);
  };

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "w", "a", "s", "d", "W", "A", "S", "D"].includes(event.key)) {
      event.preventDefault();
      keys.add(event.key);
    }
    if (event.key.toLowerCase() === "e") {
      const near = getNearZone();
      if (near) openZone(near);
    }
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key));

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const zone = zones.find((item) => x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h);
    if (!zone) return;
    targetZone = zone;
    target = { x: zone.x + zone.w / 2, y: Math.min(canvas.height - 20, zone.y + zone.h + 38) };
  });

  campusExplorer.querySelector("[data-campus-interact]").addEventListener("click", () => {
    const near = getNearZone();
    if (near) openZone(near);
  });
  campusExplorer.querySelectorAll("[data-campus-direction]").forEach((button) => {
    const keyMap = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
    const key = keyMap[button.dataset.campusDirection];
    const press = (event) => { event.preventDefault(); target = null; keys.add(key); };
    const release = () => keys.delete(key);
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
  });
  zoneClose.addEventListener("click", () => { zoneCard.hidden = true; });

  updateProgress();
  loop();
}
