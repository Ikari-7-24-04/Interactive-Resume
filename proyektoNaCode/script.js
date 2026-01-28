const config = {
  cols: 12,
  rows: 7,
  tileSize: 64,
  playerStart: { x: 2, y: 3 },

  sections: [
    {
      id: "about",
      type: "Section",
      collectible: true,
      x: 0, y: 1, w: 3, h: 2,
      title: "About Me",
      content: `<p>Hi — I'm <strong>Loi John Conol</strong>. I build web apps and playful UI experiences.</p>`,
      side: `<div>Location: Manila<br/>Focus: Frontend Dev</div>`
    },
    {
      id: "skills",
      type: "Section",
      collectible: true,
      x: 5, y:0, w: 4, h: 3,
      title: "Skills",
      content: `<ul><li>JavaScript / HTML / CSS</li><li>MySQL</li><li>C#</li><li>Python</li></ul>`,
      side: `<div>Top skills: C# · HTML · CSS</div>`
    },
    {
      id: "experience",
      type: "Section",
      collectible: true,
      x: 0, y: 4, w: 5, h: 2,
      title: "Experience",
      content: `<ol><li>Data encoder — 2023–2023</li><li>IT Intern — July, 2025 – November, 2025</li>
                    <li> Customer Expert I January 2026 - Present </li>
      
                </ol>`,
      side: `<div>Years: 5+</div>`
    },
    {
      id: "education",
      type: "Section",
      collectible: true,
      x: 10, y: 0, w: 2, h: 2,
      title: "Education",
      content: `
        <ul>
          <li><strong>College - Bachelor of Science in Computer Engineering</strong><br/>
              Polytechnic University of the Philippines (2023–Present)</li>
          <li><strong>Senior High School – ITMAWD</strong><br/>
              STI College Las Piñas</li>
        </ul>
      `,
      side: `
        <div>
          Level: College<br/>
          Status: Ongoing
        </div>
      `
    },

    {
      id: "projects",
      type: "Section",
      collectible: true,
      x: 8, y: 3, w: 3, h: 3,
      title: "Projects",
      content: `<ol><li>Interactive Resume</li><li>RPG game Clawesome</li><li>PUTOGRAPHY mobile app</li><li>Custom System Unit</li></ol>`,
      side: `<div>Featured: RPG Resume</div>`
    }
  ],

  npcs: [
    { id: "Passion", x: 4, y: 3, text: "I prefer software over hardware." },
    { id: "Know", x: 7, y: 5, text: "Favorite language is C#" }
  ],

  badges: [
    { id: "js", x: 6, y: 4, label: "JS" },
    { id: "ux", x: 2, y: 5, label: "UX" }
  ]
};



const collectedNodes = JSON.parse(
  localStorage.getItem("rpg_resume_nodes") || "[]"
);

const savedBadges = JSON.parse(
  localStorage.getItem("rpg_resume_badges") || "[]"
);



const mapEl = document.getElementById("map");

for (let r = 0; r < config.rows; r++) {
  for (let c = 0; c < config.cols; c++) {
    const t = document.createElement("div");
    t.className = "tile";
    mapEl.appendChild(t);
  }
}



config.sections.forEach(sec => {
  const room = document.createElement("div");

  const isCollected = collectedNodes.find(n => n.id === sec.id);
  room.className = "room" + (isCollected ? " collected" : "");

  room.style.gridColumn = `${sec.x + 1} / span ${sec.w}`;
  room.style.gridRow = `${sec.y + 1} / span ${sec.h}`;
  room.innerHTML = `<h4>${sec.title}</h4><small>Walk here</small>`;
  room.dataset.sectionId = sec.id;

  mapEl.appendChild(room);
});



const viewport = document.getElementById("viewport");

function gridToPx(x, y) {
  return {
    left: x * config.tileSize + config.tileSize / 2,
    top: y * config.tileSize + config.tileSize / 2
  };
}

function screenToGrid(px, py) {
  return {
    x: Math.floor(px / config.tileSize),
    y: Math.floor(py / config.tileSize)
  };
}
//Stop walking into collected stuff
function isBlocked(x, y) {
  const g = screenToGrid(x, y);

  const room = config.sections.find(sec =>
    g.x >= sec.x && g.x < sec.x + sec.w &&
    g.y >= sec.y && g.y < sec.y + sec.h
  );

  if (!room) return false;

  return collectedNodes.some(n => n.id === room.id);
}



config.npcs.forEach(n => {
  const el = document.createElement("div");
  el.className = "npc";

  const pos = gridToPx(n.x, n.y);
  el.style.left = pos.left + "px";
  el.style.top = pos.top + "px";
  el.textContent = "💬";

  el.addEventListener("click", () => {
    openModal("NPC", `<p>${n.text}</p>`, `<div>NPC: ${n.id}</div>`);
  });

  viewport.appendChild(el);
});


/* -------------------------
   Badges
------------------------- */
const badgeListEl = document.getElementById("badgeList");

config.badges.forEach(b => {
  if (savedBadges.find(x => x.id === b.id)) return;

  const el = document.createElement("div");
  el.className = "badge-item";

  const pos = gridToPx(b.x, b.y);
  el.style.left = pos.left + "px";
  el.style.top = pos.top + "px";
  el.textContent = b.label;

  el.addEventListener("click", () => {
    collectBadge(b.id, b.label);
    el.remove();
  });

  viewport.appendChild(el);
});

function renderBadges() {
  badgeListEl.innerHTML = "";
  savedBadges.forEach(b => {
    const el = document.createElement("div");
    el.className = "badge";
    el.textContent = b.label;
    badgeListEl.appendChild(el);
  });
}
renderBadges();

function collectBadge(id, label) {
  if (savedBadges.find(b => b.id === id)) return;

  savedBadges.push({ id, label });
  localStorage.setItem("rpg_resume_badges", JSON.stringify(savedBadges));
  renderBadges();

  openModal(
    "Badge Collected!",
    `<p>You picked up the <strong>${label}</strong> badge!</p>`,
    `<div>Badge: ${label}</div>`
  );
}


/* -------------------------
   Player Movement
------------------------- */
const player = document.getElementById("player");

let pos = gridToPx(config.playerStart.x, config.playerStart.y);
let keys = {};
let isModalOpen = false;
let lastTs = null;

player.style.left = pos.left + "px";
player.style.top = pos.top + "px";

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(e.key.toLowerCase()))
    e.preventDefault();
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

const speed = 160;

function gameLoop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(50, ts - lastTs) / 1000;
  lastTs = ts;

  let dx = 0, dy = 0;
  if (keys["arrowup"] || keys["w"]) dy -= 1;
  if (keys["arrowdown"] || keys["s"]) dy += 1;
  if (keys["arrowleft"] || keys["a"]) dx -= 1;
  if (keys["arrowright"] || keys["d"]) dx += 1;

  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }

  const nextLeft = pos.left + dx * speed * dt;
  const nextTop  = pos.top  + dy * speed * dt;

  // Block movement into collected rooms
  if (!isBlocked(nextLeft, pos.top)) {
  pos.left = nextLeft;
  }

  if (!isBlocked(pos.left, nextTop)) {
  pos.top = nextTop;
  }


  const pad = config.tileSize / 2;
  pos.left = Math.max(pad, Math.min(viewport.clientWidth - pad, pos.left));
  pos.top = Math.max(pad, Math.min(viewport.clientHeight - pad, pos.top));

  player.style.left = pos.left + "px";
  player.style.top = pos.top + "px";

  detectRoomOverlap();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);


/* -------------------------
   Room Detection + Collect
------------------------- */
function detectRoomOverlap() {
  const g = screenToGrid(pos.left, pos.top);

  const room = config.sections.find(sec =>
    g.x >= sec.x && g.x < sec.x + sec.w &&
    g.y >= sec.y && g.y < sec.y + sec.h
  );

  if (room && !isModalOpen) {

    if (
      room.collectible &&
      !collectedNodes.find(n => n.id === room.id)
    ) {
      collectedNodes.push({
        id: room.id,
        title: room.title,
        type: room.type,
        content: room.content,
        side: room.side
      });

      localStorage.setItem(
        "rpg_resume_nodes",
        JSON.stringify(collectedNodes)
      );

      document
        .querySelector(`[data-section-id="${room.id}"]`)
        ?.classList.add("collected");
    }

    openModal(room.title, room.content, room.side);
  }
}


const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const modalSide = document.getElementById("modalSide");
const modalTitle = document.getElementById("modalTitle");

document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

function openModal(title, html, sideHtml) {
  isModalOpen = true;
  modal.classList.add("open");
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalSide.innerHTML = sideHtml;
}

function closeModal() {
  isModalOpen = false;
  modal.classList.remove("open");
}


/* -------------------------
   FullRes Button
------------------------- */
document.getElementById("fullResBtn")
  .addEventListener("click", openFullRes);

document.getElementById("resetBtn")
  .addEventListener("click", resetProgress);

function resetProgress(){
  const confirmReset = confirm(
    "This will reset all collected rooms and badges.\nAre you sure?"
  );

  if (!confirmReset) return;

  localStorage.removeItem("rpg_resume_nodes");
  localStorage.removeItem("rpg_resume_badges");

  location.reload();
}


function openFullRes() {

  if (collectedNodes.length === 0) {
    openModal(
      "Full Resume",
      "<p>You haven’t discovered anything yet.</p>",
      "<div>Explore the map</div>"
    );
    return;
  }

  const html = collectedNodes.map(n => `
  <section style="margin-bottom:16px">
    <h3>${n.title}</h3>
    <div>${n.content}</div>
  </section>
`).join("");


  openModal(
    "Full Resume",
    html,
    `<div>Discovered: ${collectedNodes.length}</div>`
  );
}
