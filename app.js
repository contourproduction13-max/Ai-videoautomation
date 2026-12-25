
(() => {
"use strict";

/* VIRALMATE AI — STUDIO SYSTEM 2.1
   Local planning mode. AI generation and payments are not connected yet.
*/

const PROJECTS_KEY = "aivideo_projects";
const DORA_KEY = "viralmate_dora_memory";

const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

const uid = () => Date.now().toString(36) +
  Math.random().toString(36).slice(2, 7);

const styles = [
  "2D Cartoon", "3D Cartoon", "Anime", "Realistic Cinematic",
  "Motion Graphics", "Stop Motion", "2.5D Animation",
  "Whiteboard", "Pixel Art"
];

const studios = [
  ["video","Video Studio","Text-to-video and image-to-video","▶"],
  ["animation","Animation Studio","2D, 3D, anime and scene planning","✦"],
  ["image","Image Studio","Artwork and image concepts","▧"],
  ["character","Avatar Studio","Avatars and fictional characters","♙"],
  ["model","Digital Model Studio","Fashion and commercial models","◇"],
  ["product","Product Ad Creator","Product showcases and campaigns","▣"],
  ["song","Song-to-Video Studio","Music videos and lyric videos","♫"],
  ["podcast","Podcast-to-Clips Studio","Short clips from podcasts","◉"],
  ["voice","Voice & Dubbing Studio","Narration and multilingual voices","◖"],
  ["editor","Editing Studio","Scenes, captions and transitions","▤"]
];

const collections = {
  avatar: [
    ["Realistic","Realistic avatars","avatar-presenter.webp"],
    ["2D Cartoon","Cartoon avatars","avatar-business-host.webp"],
    ["3D Cartoon","3D avatars","avatar-podcast-host.webp"],
    ["Anime","Anime avatars","avatar-presenter.webp"],
    ["Fantasy","Fantasy avatars","avatar-podcast-host.webp"],
    ["Presenter","Presenter avatars","avatar-presenter.webp"],
    ["Podcast","Podcast hosts","avatar-podcast-host.webp"],
    ["Business","Business hosts","avatar-business-host.webp"]
  ],
  model: [
    ["Fashion","Fashion models","model-editorial.webp"],
    ["Commercial","Commercial models","model-commercial.webp"],
    ["Editorial","Editorial models","model-editorial.webp"],
    ["Lifestyle","Lifestyle models","model-lifestyle.webp"],
    ["Luxury","Luxury models","model-editorial.webp"],
    ["Fitness","Fitness models","model-lifestyle.webp"],
    ["Beauty","Beauty models","model-commercial.webp"],
    ["Influencer","Influencer models","model-lifestyle.webp"],
    ["Product","Product models","model-commercial.webp"]
  ],
  character: [
    ["2D Cartoon","2D characters","avatar-business-host.webp"],
    ["3D","3D characters","avatar-podcast-host.webp"],
    ["Anime","Anime characters","avatar-presenter.webp"],
    ["Fantasy","Fantasy characters","avatar-podcast-host.webp"],
    ["Kids","Kids story characters","avatar-business-host.webp"],
    ["Animals","Animal characters","avatar-presenter.webp"],
    ["Robots","Robot characters","avatar-podcast-host.webp"]
  ]
};

const images = {
  video:"https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80",
  animation:"https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=900&q=80",
  image:"https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=80",
  character:"avatar-presenter.webp",
  model:"model-editorial.webp",
  product:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
  song:"https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80",
  podcast:"https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80",
  voice:"https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
  editor:"https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80"
};

let projects = [];
let activeStudio = "video";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function saveProjects() {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    alert("Storage is full. Please export a backup.");
  }
}

function saveDora(data) {
  try {
    localStorage.setItem(DORA_KEY, JSON.stringify(data));
  } catch {}
}

function notify(message) {
  const toast = $("toast");
  if (!toast) {
    console.log(message);
    return;
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* NAVIGATION */

function navigate(page) {
  const target = $("page-" + page);
  if (!target) {
    notify("Page not found.");
    return;
  }

  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p === target);
  });

  document.querySelectorAll("[data-page]").forEach(b => {
    b.classList.toggle(
      "active",
      b.classList.contains("nav-item") &&
      b.dataset.page === page
    );
  });

  const titles = {
    home:"Home",
    dora:"DORA Intelligence",
    studios:"Creative Studios",
    marketplace:"Marketplace",
    projects:"My Projects",
    library:"Asset Library",
    showcase:"Style Showcase",
    subscription:"Plans & Credits",
    settings:"Settings"
  };

  if ($("pageTitle")) {
    $("pageTitle").textContent = titles[page] || "Home";
  }

  $("sidebar")?.classList.remove("open");
  window.scrollTo({top:0, behavior:"smooth"});
}

window.viralNavigate = navigate;

/* PROJECT STORAGE */

function normaliseProject(p) {
  return {
    ...p,
    id:p.id || uid(),
    topic:p.topic || p.title || "Untitled project",
    format:p.format || "YouTube Shorts",
    duration:p.duration || "30 seconds",
    style:p.style || "2D Cartoon",
    status:p.status || "Local planning draft",
    scenes:Array.isArray(p.scenes) ? p.scenes : [],
    script:p.script || "",
    studio:p.studio || "video"
  };
}

function createProject(topic, options = {}) {
  const project = normaliseProject({
    id:uid(),
    topic,
    format:options.format,
    duration:options.duration,
    style:options.style,
    script:options.script,
    scenes:options.scenes,
    studio:options.studio,
    status:"Local planning draft"
  });

  projects.push(project);
  saveProjects();
  renderProjects();
  return project;
}

function projectCard(p) {
  return `
    <article class="project-card">
      <h3>${esc(p.topic)}</h3>
      <p>${esc(p.format)} · ${esc(p.duration)}</p>
      <div class="project-meta">${esc(p.style)} · ${esc(p.status)}</div>
      <div class="project-actions">
        <button class="small-btn primary-small"
          data-open-project="${esc(p.id)}">Open</button>
        <button class="small-btn"
          data-export-project="${esc(p.id)}">Export</button>
        <button class="small-btn"
          data-delete-project="${esc(p.id)}">Delete</button>
      </div>
    </article>`;
}

function renderProjects() {
  const empty = `
    <div class="empty-state">
      <h3>Your creative journey starts here.</h3>
      <p>Create your first project with DORA.</p>
      <button class="btn primary" data-page="dora">Create project</button>
    </div>`;

  if ($("recentProjects")) {
    $("recentProjects").innerHTML = projects.length
      ? projects.slice(-3).reverse().map(projectCard).join("")
      : empty;
  }

  if ($("allProjects")) {
    $("allProjects").innerHTML = projects.length
      ? projects.slice().reverse().map(projectCard).join("")
      : empty;
  }

  if ($("projectCount")) {
    $("projectCount").textContent = projects.length + " saved projects";
  }

  if ($("assetLibrary")) {
    $("assetLibrary").innerHTML = projects.length
      ? projects.slice().reverse().map(p =>
          `<article class="asset-card">
            <b>${esc(p.topic)}</b>
            <p>${esc(p.style)}</p>
            <button class="small-btn primary-small"
              data-open-project="${esc(p.id)}">Open project</button>
          </article>`
        ).join("")
      : `<div class="empty-state">
          <h3>Your library is ready.</h3>
          <p>Saved projects will appear here.</p>
        </div>`;
  }
}

/* STUDIO MARKETPLACE */

function renderStudios() {
  const makeCard = s => `
    <button class="studio-card" type="button" data-studio="${s[0]}">
      <div class="studio-thumb">
        <img src="${images[s[0]]}" alt="${esc(s[1])}"
          loading="lazy" onerror="this.style.display='none'">
        <span>${s[3]}</span>
      </div>
      <div class="studio-card-copy">
        <h3>${esc(s[1])}</h3>
        <p>${esc(s[2])}</p>
        <span class="card-foot">EXPLORE & OPEN →</span>
      </div>
    </button>`;

  if ($("homeStudios")) {
    $("homeStudios").innerHTML =
      studios.slice(0,6).map(makeCard).join("");
  }

  if ($("allStudios")) {
    $("allStudios").innerHTML = studios.map(makeCard).join("");
  }
}

function renderMarketplace() {
  if (!$("marketplaceGrid")) return;

  const items = [
    ["avatar","Avatar Collections"],
    ["model","Digital Model Collections"],
    ["character","Character Collections"],
    ["animation","Animation Styles"],
    ["voice","Voices & Audio"],
    ["template","Production Templates"]
  ];

  $("marketplaceGrid").innerHTML = items.map(x => `
    <button class="market-card" data-market-group="${x[0]}">
      <div class="market-visual">✧</div>
      <h3>${x[1]}</h3>
      <p>Browse categories and visual references.</p>
      <span class="card-foot">EXPLORE COLLECTION →</span>
    </button>
  `).join("");
}

/* CATEGORY GALLERIES */

function galleryHTML(key) {
  const items = collections[key] || [];

  return `
    <section class="sample-gallery">
      <div class="gallery-heading">
        <div>
          <span class="eyebrow">BROWSE BY CATEGORY</span>
          <h3>${key === "avatar" ? "Avatar Collections" :
               key === "model" ? "Digital Model Collections" :
               "Character Collections"}</h3>
          <p>Select a category to explore available references.</p>
        </div>
        <span class="gallery-count">${items.length} categories</span>
      </div>

      <div class="sample-grid">
        ${items.map((x,i) => `
          <button class="sample-card"
            data-gallery="${key}" data-index="${i}">
            <img src="${x[2]}" alt="${esc(x[1])}" loading="lazy"
              onerror="this.style.display='none'">
            <span class="sample-overlay">
              <b>${esc(x[1])}</b>
              <small>${esc(x[0])}</small>
            </span>
            <span class="sample-select">OPEN CATEGORY</span>
          </button>
        `).join("")}
      </div>
      <div id="categoryDetail"></div>
    </section>`;
}

function showCategory(key, index) {
  const item = collections[key]?.[index];
  if (!item) return;

  if ($("categoryDetail")) {
    $("categoryDetail").innerHTML = `
      <div class="settings-card">
        <h3>${esc(item[1])}</h3>
        <img src="${item[2]}" alt="${esc(item[1])}"
          style="width:100%;max-width:260px;border-radius:14px"
          onerror="this.style.display='none'">
        <p>Reference preview only. Not a generated asset.</p>
        <button class="btn primary"
          data-use-category="${key}:${index}">Use this direction</button>
        <button class="btn secondary"
          data-create-own="${key}">Create my own</button>
      </div>`;
  }
}

/* STUDIO FORMS */

function studioFields(key) {
  const common = `
    <div class="field full">
      <label>Creative direction and notes</label>
      <textarea id="studioNotes"
        placeholder="Describe your idea, mood, audience and scenes..."></textarea>
    </div>`;

  if (key === "animation") {
    return `
      <div class="field">
        <label>Animation style</label>
        <select id="animationType">
          ${styles.map(s => `<option>${s}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Number of characters</label>
        <input id="characterCount" type="number" min="1" max="20" value="2">
      </div>
      <div class="field">
        <label>Number of scenes</label>
        <input id="sceneCount" type="number" min="1" max="50" value="4">
      </div>
      <div class="field full">
        <label>Scene descriptions</label>
        <textarea id="sceneDescriptions"
          placeholder="Scene 1: ...&#10;Scene 2: ..."></textarea>
      </div>
      <div class="field full">
        <label>Reference image</label>
        <input type="file" accept="image/*">
      </div>${common}`;
  }

  if (key === "character" || key === "model") {
    return `
      <div class="field full">
        <label>Reference image</label>
        <input type="file" accept="image/*">
        <small>Use fictional identities by default. Real-person likenesses require permission.</small>
      </div>
      <div class="field">
        <label>Identity type</label>
        <select>
          <option>Fictional AI character or model</option>
          <option>My own likeness — I authorize use</option>
          <option>Another person — permission obtained</option>
        </select>
      </div>
      <div class="field">
        <label>Character consistency</label>
        <select>
          <option>High — same identity across scenes</option>
          <option>Standard</option>
          <option>Experimental</option>
        </select>
      </div>${common}`;
  }

  if (key === "song") {
    return `
      <div class="field full">
        <label>Licensed music file</label>
        <input type="file" accept="audio/*">
        <small>Only use music you own or are licensed to use.</small>
      </div>
      <div class="field">
        <label>Output type</label>
        <select>
          <option>Cinematic music video</option>
          <option>Lyric video</option>
          <option>Audio-reactive visualizer</option>
          <option>Short promotional clips</option>
        </select>
      </div>${common}`;
  }

  if (key === "product") {
    return `
      <div class="field full">
        <label>Product reference image</label>
        <input type="file" accept="image/*">
      </div>
      <div class="field">
        <label>Product setting</label>
        <select>
          <option>Clean luxury studio</option>
          <option>Home and lifestyle</option>
          <option>Restaurant or cafe</option>
          <option>Outdoor setting</option>
        </select>
      </div>${common}`;
  }

  if (key === "podcast") {
    return `
      <div class="field">
        <label>Podcast format</label>
        <select>
          <option>Solo host</option>
          <option>Two-person interview</option>
          <option>Panel discussion</option>
          <option>Podcast clips for Shorts</option>
        </select>
      </div>
      <div class="field full">
        <label>Audio or video source</label>
        <input type="file" accept="audio/*,video/*">
      </div>${common}`;
  }

  if (key === "voice") {
    return `
      <div class="field full">
        <label>Narration or dialogue</label>
        <textarea id="voiceSample"></textarea>
      </div>
      <div class="field">
        <label>Voice delivery</label>
        <select>
          <option>Natural</option>
          <option>Excited</option>
          <option>Calm</option>
          <option>Sad</option>
          <option>Professional</option>
          <option>Funny</option>
          <option>Dramatic</option>
        </select>
      </div>
      <div class="field">
        <label>Language</label>
        <select>
          <option>English</option>
          <option>Hindi</option>
          <option>Nepali</option>
          <option>Bengali</option>
        </select>
      </div>${common}`;
  }

  if (key === "image") {
    return `
      <div class="field">
        <label>Image direction</label>
        <select>
          <option>Photorealistic</option>
          <option>Illustration</option>
          <option>Product image</option>
          <option>Poster or thumbnail</option>
          <option>Concept art</option>
        </select>
      </div>
      <div class="field full">
        <label>Reference image</label>
        <input type="file" accept="image/*">
      </div>${common}`;
  }

  if (key === "editor") {
    return `
      <div class="field">
        <label>Editing format</label>
        <select>
          <option>Vertical 9:16</option>
          <option>Landscape 16:9</option>
          <option>Square 1:1</option>
        </select>
      </div>
      <div class="field">
        <label>Captions</label>
        <select>
          <option>Auto captions planned</option>
          <option>No captions</option>
          <option>Burn-in captions planned</option>
        </select>
      </div>${common}`;
  }

  return `
    <div class="field">
      <label>Production type</label>
      <select>
        <option>Text-to-video</option>
        <option>Image-to-video</option>
        <option>Social media video</option>
        <option>Story video</option>
      </select>
    </div>
    <div class="field">
      <label>Duration</label>
      <select id="duration">
        <option>15 seconds</option>
        <option selected>30 seconds</option>
        <option>60 seconds</option>
        <option>90 seconds</option>
      </select>
    </div>${common}`;
}

function openStudio(key) {
  const studio = studios.find(s => s[0] === key);
  if (!studio) return;

  activeStudio = key;
  navigate("studios");

  const box = $("studioWorkspace");
  if (!box) return;

  const galleryKey = key === "character" ? "avatar" :
                     key === "model" ? "model" : null;

  box.innerHTML = `
    <section class="studio-workspace settings-card">
      <div class="gallery-heading">
        <div>
          <span class="eyebrow">STUDIO WORKSPACE</span>
          <h2>${esc(studio[1])}</h2>
          <p>${esc(studio[2])}</p>
        </div>
        <button class="btn secondary" data-back-studios>← All studios</button>
      </div>

      ${galleryKey ? galleryHTML(galleryKey) : ""}

      <form id="studioForm" class="studio-form">
        <div class="field full">
          <label>Project title or idea</label>
          <input id="studioTopic" required
            placeholder="What would you like to create?">
        </div>

        <div class="field">
          <label>Format</label>
          <select id="studioFormat">
            <option>YouTube Shorts</option>
            <option>YouTube Long-form</option>
            <option>Instagram Reel</option>
            <option>TikTok</option>
            <option>Advertisement</option>
            <option>Story / short film</option>
          </select>
        </div>

        <div class="field">
          <label>Visual style</label>
          <select id="studioStyle">
            ${styles.map(s => `<option>${s}</option>`).join("")}
          </select>
        </div>

        ${studioFields(key)}

        <div class="field full">
          <div class="notice">
            <b>Preview mode</b>
            <span>Production briefs are saved locally. AI generation and server uploads are not connected yet.</span>
          </div>
        </div>

        <div class="field full">
          <button class="btn primary" type="submit">
            Save production brief →
          </button>
        </div>
      </form>
    </section>`;
}

window.openStudio = openStudio;

/* OPEN AND EDIT SAVED PROJECTS */

function openProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;

  navigate("studios");

  $("studioWorkspace").innerHTML = `
    <section class="settings-card">
      <button class="btn secondary" data-back-studios>← All studios</button>
      <span class="eyebrow">SAVED LOCAL PROJECT</span>
      <h2>${esc(p.topic)}</h2>
      <p>${esc(p.format)} · ${esc(p.duration)} · ${esc(p.style)}</p>

      <label>Script and production notes</label>
      <textarea id="editProjectScript" rows="12">${esc(p.script)}</textarea>

      <button class="btn prima
