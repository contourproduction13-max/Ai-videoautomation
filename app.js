
"use strict";

/* =====================================================
   VIRALMATE AI 2.1
   POWERED BY DORA
   CREATOR STUDIO — PRODUCTION WORKSPACE
===================================================== */

const VERSION = "2.1";
const STORAGE_KEY = "aivideo_projects";
const DORA_MEMORY_KEY = "viralmate_dora_memory";

const WORKER_URL =
  "https://ai-video-engine.contourproduction13.workers.dev";

let projects = [];
let currentPage = "home";
let activeProjectId = null;
let workerStatus = "checking";

/* =====================================================
   HELPERS
===================================================== */

function $(id) {
  return document.getElementById(id);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function makeId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

function saveProjects() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    return true;
  } catch (error) {
    console.error("Save failed:", error);
    alert("Unable to save. Your phone storage may be full.");
    return false;
  }
}

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    projects = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(projects)) projects = [];

    projects.forEach(project => {
      if (!project.id) project.id = makeId();
      if (!Array.isArray(project.scenes)) project.scenes = [];
      if (!project.production) {
        project.production = {
          stage: "script",
          completed: []
        };
      }
    });
  } catch (error) {
    console.error("Project loading failed:", error);
    projects = [];
  }
}

function getProject(id) {
  return projects.find(
    item => String(item.id) === String(id)
  );
}

function updateProject(id, changes) {
  const project = getProject(id);
  if (!project) return false;

  Object.assign(project, changes);
  project.updatedAt = new Date().toISOString();

  return saveProjects();
}

function notify(message) {
  let box = $("vmToast");

  if (!box) {
    box = document.createElement("div");
    box.id = "vmToast";

    box.style.cssText = `
      position:fixed;
      bottom:22px;
      left:50%;
      transform:translateX(-50%);
      z-index:99999;
      background:#292d40;
      color:white;
      border:1px solid #49435f;
      border-radius:12px;
      padding:13px 18px;
      max-width:90%;
      font-size:12px;
      box-shadow:0 8px 30px #0008;
    `;

    document.body.appendChild(box);
  }

  box.textContent = message;
  box.style.display = "block";

  clearTimeout(box._timer);

  box._timer = setTimeout(() => {
    box.style.display = "none";
  }, 3500);
}

/* =====================================================
   NAVIGATION
===================================================== */

function navigateTo(page) {
  const target = $("page-" + page);
  if (!target) return;

  currentPage = page;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const names = {
    home: "Home",
    marketplace: "Marketplace",
    dora: "DORA Intelligence",
    studios: "Creative Studios",
    projects: "My Projects",
    library: "Asset Library",
    showcase: "Animation Showcase",
    subscription: "Plans & Credits",
    settings: "Settings"
  };

  if ($("pageTitle")) {
    $("pageTitle").textContent = names[page] || page;
  }

  closeSidebar();

  if (page === "projects") renderProjects();
  if (page === "home") renderRecentProjects();
  if (page === "library") renderLibrary();
}

function setupNavigation() {
  document.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
      navigateTo(pageButton.dataset.page);
      return;
    }

    const studioButton = event.target.closest("[data-studio]");

    if (studioButton) {
      openStudio(studioButton.dataset.studio);
      return;
    }

    const categoryButton = event.target.closest("[data-category]");

    if (categoryButton) {
      openMarketplaceCategory(categoryButton.dataset.category);
      return;
    }

    const styleButton = event.target.closest("[data-style]");

    if (styleButton) {
      openAnimationStyle(styleButton.dataset.style);
    }
  });
}

function setupSidebar() {
  const menu = $("menuButton");
  const sidebar = $("sidebar");

  if (!menu || !sidebar) return;

  menu.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !menu.contains(event.target)
    ) {
      closeSidebar();
    }
  });
}

function closeSidebar() {
  if ($("sidebar")) {
    $("sidebar").classList.remove("open");
  }
}

/* =====================================================
   PROJECT MANAGEMENT
===================================================== */

function createProject(topic, options = {}) {
  const project = {
    id: makeId(),
    topic: topic || "Untitled project",
    niche: options.niche || "General",
    format: options.format || "YouTube Shorts",
    language: options.language || "English",
    country: options.country || "",
    style: options.style || "2D Cartoon",
    videoDuration: options.duration || "30 seconds",
    status: "Draft",
    date: new Date().toISOString(),
    updatedAt: new Date().toISOString(),

    script: "",
    scenes: [],
    characters: [],
    referenceImage: null,

    production: {
      stage: "script",
      completed: []
    },

    notes: ""
  };

  projects.unshift(project);

  if (!saveProjects()) {
    projects.shift();
    return null;
  }

  renderProjects();
  renderRecentProjects();

  return project;
}

function deleteProject(id) {
  const project = getProject(id);
  if (!project) return;

  if (!confirm("Delete this project from this device?")) return;

  projects = projects.filter(
    item => String(item.id) !== String(id)
  );

  if (String(activeProjectId) === String(id)) {
    activeProjectId = null;
  }

  saveProjects();

  renderProjects();
  renderRecentProjects();
  renderLibrary();

  notify("Project deleted.");
}

function projectCard(project) {
  return `
    <div class="project-card">
      <div>
        <h3>${escapeHTML(project.topic)}</h3>

        <p style="
          color:#9299ad;
          font-size:10px;
          margin-top:7px
        ">
          ${escapeHTML(project.format)}
          · ${escapeHTML(project.style)}
          · ${escapeHTML(project.status)}
        </p>
      </div>

      <div style="display:flex;gap:7px;flex-wrap:wrap">
        <button
          class="secondary-button"
          data-open-project="${escapeHTML(project.id)}">
          Open workspace
        </button>

        <button
          class="secondary-button"
          data-delete-project="${escapeHTML(project.id)}">
          Delete
        </button>
      </div>
    </div>
  `;
}

function renderProjects() {
  const container = $("allProjects");
  if (!container) return;

  if (!projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No projects yet.</h3>
        <p>Start your first creation with DORA.</p>
        <button class="primary-button" data-page="dora">
          Create a project
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = projects.map(projectCard).join("");
}

function renderRecentProjects() {
  const container = $("projectsContainer");
  if (!container) return;

  if (!projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your creative journey starts here.</h3>
        <p>Your projects will appear here.</p>
        <button class="secondary-button" data-page="dora">
          Create your first project
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = projects
    .slice(0, 4)
    .map(projectCard)
    .join("");
}

function setupProjectActions() {
  document.addEventListener("click", event => {
    const open = event.target.closest("[data-open-project]");

    if (open) {
      openProject(open.dataset.openProject);
      return;
    }

    const remove = event.target.closest("[data-delete-project]");

    if (remove) {
      deleteProject(remove.dataset.deleteProject);
    }
  });
}

/* =====================================================
   PRODUCTION WORKSPACE
===================================================== */

const productionStages = [
  {
    id: "script",
    title: "Script",
    description: "Develop and edit your story."
  },
  {
    id: "characters",
    title: "Characters",
    description: "Plan your recurring characters."
  },
  {
    id: "scenes",
    title: "Scenes",
    description: "Organise the visual sequence."
  },
  {
    id: "voice",
    title: "Voice",
    description: "Preview narration and dialogue."
  },
  {
    id: "export",
    title: "Export",
    description: "Prepare your production files."
  }
];

function openProject(id) {
  const project = getProject(id);
  if (!project) return;

  activeProjectId = project.id;

  navigateTo("studios");
  renderWorkspace();
}

function renderWorkspace() {
  const project = getProject(activeProjectId);
  const container = $("studioWorkspace");

  if (!project || !container) return;

  const stage = project.production?.stage || "script";

  container.innerHTML = `
    <div class="settings-card" style="margin-top:22px">

      <span class="eyebrow">YOUR PRODUCTION WORKSPACE</span>

      <h2 style="font-size:23px;margin:12px 0">
        ${escapeHTML(project.topic)}
      </h2>

      <p style="color:#9299ad;font-size:11px">
        ${escapeHTML(project.format)}
        · ${escapeHTML(project.videoDuration)}
        · ${escapeHTML(project.language)}
        · ${escapeHTML(project.style)}
      </p>

      <div style="
        display:flex;
        gap:7px;
        overflow-x:auto;
        padding:18px 0;
      ">
        ${productionStages.map(item => `
          <button
            class="secondary-button"
            data-production-stage="${item.id}"
            style="
              flex-shrink:0;
              border-color:${stage === item.id ? "#9c82ff" : "#34394c"};
              color:${stage === item.id ? "#c6b5ff" : "#f4f5fa"};
            ">
            ${escapeHTML(item.title)}
          </button>
        `).join("")}
      </div>

      <div id="productionStageContent"></div>

      <button
        class="secondary-button"
        id="closeProductionWorkspace"
        style="margin-top:20px">
        Close workspace
      </button>

    </div>
  `;

  renderProductionStage(stage);
}

function renderProductionStage(stage) {
  const project = getProject(activeProjectId);
  const container = $("productionStageContent");

  if (!project || !container) return;

  project.production.stage = stage;
  saveProjects();

  if (stage === "script") {
    container.innerHTML = `
      <h3>Script Studio</h3>

      <p style="font-size:11px;color:#9299ad;margin:8px 0 14px">
        Your script is editable and saved on this device.
      </p>

      <textarea
        id="projectScript"
        style="
          width:100%;
          min-height:260px;
          background:#10121b;
          color:#f4f5fa;
          border:1px solid #34394c;
          border-radius:10px;
          padding:13px;
          font:13px/1.7 Arial;
          resize:vertical;
        "
        placeholder="Write or paste your script here...">${escapeHTML(project.script)}</textarea>

      <button class="primary-button" id="saveProjectScript"
        style="margin-top:12px">
        Save script
      </button>

      <p style="font-size:10px;color:#9299ad;margin-top:12px">
        AI script generation will be connected after the Worker generation API is verified.
      </p>
    `;
  }

  if (stage === "characters") {
    const characters = project.characters || [];

    container.innerHTML = `
      <h3>Character Studio</h3>

      <p style="font-size:11px;color:#9299ad;margin:8px 0 15px">
        Define the characters you want to keep consistent across scenes.
      </p>

      <div id="characterList">
        ${characters.length ? characters.map((character, index) => `
          <div style="
            padding:12px;
            background:#10121b;
            border:1px solid #34394c;
            border-radius:9px;
            margin-bottom:9px;
          ">
            <strong>${escapeHTML(character.name)}</strong>
            <p style="font-size:11px;margin-top:5px;color:#9299ad">
              ${escapeHTML(character.description)}
            </p>
            <button class="secondary-button"
              data-remove-character="${index}"
              style="margin-top:8px">
              Remove
            </button>
          </div>
        `).join("") : `
          <p style="color:#9299ad;font-size:12px">
            No characters added yet.
          </p>
        `}
      </div>

      <input id="characterName"
        placeholder="Character name"
        style="width:100%;margin-top:14px">

      <textarea id="characterDescription"
        placeholder="Appearance, clothing, colours and personality..."
        style="width:100%;margin-top:9px;min-height:85px"></textarea>

      <button class="primary-button" id="addCharacter"
        style="margin-top:10px">
        Add character
      </button>

      <p style="font-size:10px;color:#9299ad;margin-top:12px">
        Character descriptions are saved. Reference-image generation and visual consistency engines are not yet connected.
      </p>
    `;
  }

  if (stage === "scenes") {
    const scenes = project.scenes || [];

    container.innerHTML = `
      <h3>Scene Planner</h3>

      <p style="font-size:11px;color:#9299ad;margin:8px 0 15px">
        Arrange the scenes of your video.
      </p>

      <div id="sceneList">
        ${scenes.length ? scenes.map((scene, index) => `
          <div style="
            padding:13px;
            background:#10121b;
            border:1px solid #34394c;
            border-radius:9px;
            margin-bottom:10px;
          ">
            <strong>Scene ${index + 1}: ${escapeHTML(scene.title || "Untitled")}</strong>
            <p style="font-size:11px;color:#9299ad;margin-top:7px">
              ${escapeHTML(scene.visual || "")}
            </p>
            <p style="font-size:11px;margin-top:7px">
              Narration: ${escapeHTML(scene.narration || "")}
            </p>
            <button class="secondary-button"
              data-remove-scene="${index}"
              style="margin-top:9px">
              Remove scene
            </button>
          </div>
        `).join("") : `
          <p style="font-size:12px;color:#9299ad">
            No scenes added yet.
          </p>
        `}
      </div>

      <input id="sceneTitle"
        placeholder="Scene title"
        style="width:100%;margin-top:12px">

      <textarea id="sceneVisual"
        placeholder="Describe what viewers should see..."
        style="width:100%;margin-top:9px;min-height:75px"></textarea>

      <textarea id="sceneNarration"
        placeholder="Narration or dialogue..."
        style="width:100%;margin-top:9px;min-height:65px"></textarea>

      <button class="primary-button" id="addScene"
        style="margin-top:10px">
        Add scene
      </button>

      <p style="font-size:10px;color:#9299ad;margin-top:12px">
        This planner saves scene descriptions. It does not yet render animated video.
      </p>
    `;
  }

  if (stage === "voice") {
    container.innerHTML = `
      <h3>Voice Studio</h3>

      <p style="font-size:11px;color:#9299ad;margin:8px 0 14px">
        Preview narration using voices available in your browser.
      </p>

      <textarea id="voiceText"
        style="
          width:100%;
          min-height:130px;
          background:#10121b;
          color:white;
          border:1px solid #34394c;
          border-radius:9px;
          padding:12px;
        "
        placeholder="Narration text...">${escapeHTML(project.script || "")}</textarea>

      <label style="display:block;margin-top:14px;font-size:11px">
        Emotion
      </label>

      <select id="voiceEmotion" style="width:100%;margin-top:7px">
        <option value="neutral">Neutral</option>
        <option value="excited">Excited</option>
        <option value="calm">Calm</option>
        <option value="sad">Sad</option>
        <option value="angry">Angry</option>
        <option value="funny">Funny</option>
        <option value="professional">Professional</option>
      </select>

      <label style="display:block;margin-top:14px;font-size:11px">
        Speaking speed
      </label>

      <input id="voiceSpeed" type="range"
        min="0.6" max="1.5" step="0.1" value="1"
        style="width:100%;margin-top:8px">

      <button class="primary-button" id="previewVoice"
        style="margin-top:16px">
        Play voice preview
      </button>

      <button class="secondary-button" id="stopVoice"
        style="margin:16px 0 0 8px">
        Stop
      </button>

      <p style="font-size:10px;color:#9299ad;margin-top:14px">
        This uses local browser speech synthesis. It is a preview, not a downloadable professional voice track.
      </p>
    `;
  }

  if (stage === "export") {
    container.innerHTML = `
      <h3>Production Export</h3>

      <p style="font-size:11px;color:#9299ad;margin:9px 0 15px">
        Save your project materials while the video rendering pipeline is being connected.
      </p>

      <div style="
        background:#10121b;
        border:1px solid #34394c;
        border-radius:10px;
        padding:14px;
      ">
        <p>Script: ${project.script ? "Available" : "Not added"}</p>
        <p style="margin-top:8px">
          Characters: ${(project.characters || []).length}
        </p>
        <p style="margin-top:8px">
          Scenes: ${(project.scenes || []).length}
        </p>
      </div>

      <button class="primary-button" id="exportProjectScript"
        style="margin-top:15px">
        Export script as TXT
      </button>

      <button class="secondary-button" id="exportProjectJSON"
        style="margin:15px 0 0 7px">
        Export project backup
      </button>

      <p style="font-size:10px;color:#9299ad;margin-top:14px">
        Final MP4 rendering is not available in this stage. We will add it after connecting a verified rendering engine.
      </p>
    `;
  }
}

/* =====================================================
   WORKSPACE ACTIONS
===================================================== */

function setupWorkspaceActions() {
  document.addEventListener("click", event => {
    const stageButton = event.target.closest("[data-production-stage]");

    if (stageButton) {
      renderProductionStage(stageButton.dataset.productionStage);
      return;
    }

    if (event.target.closest("#closeProductionWorkspace")) {
      activeProjectId = null;

      if ($("studioWorkspace")) {
        $("studioWorkspace").innerHTML = "";
      }

      return;
    }

    if (event.target.closest("#saveProjectScript")) {
      const project = getProject(activeProjectId);
      if (!project) return;

      project.script = $("projectScript")?.value || "";
      project.status = "Script saved";

      saveProjects();
      renderProductionStage("script");
      notify("Script saved.");
      return;
    }

    if (event.target.closest("#addCharacter")) {
      const project = getProject(activeProjectId);
      if (!project) return;

      const name = $("characterName")?.value.trim();
      const description = $("characterDescription")?.value.trim();

      if (!name) {
        notify("Enter a character name first.");
        return;
      }

      project.characters.push({ name, description });
      saveProjects();
      renderProductionStage("characters");
      notify("Character saved.");
      return;
    }

    const removeCharacter = event.target.closest("[data-remove-character]");

    if (removeCharacter) {
      const project = getProject(activeProjectId);
      if (!project) return;

      project.characters.splice(
        Number(removeCharacter.dataset.removeCharacter), 1
      );

      saveProjects();
      renderProductionStage("characters");
      return;
    }

    if (event.target.closest("#addScene")) {
      const project = getProject(activeProjectId);
      if (!project) return;

      const title = $("sceneTitle")?.value.trim();
      const visual = $("sceneVisual")?.value.trim();
      const narration = $("sceneNarration")?.value.trim();

      if (!title && !visual && !narration) {
        notify("Add some scene details first.");
        return;
      }

      project.scenes.push({
        title: title || "Untitled scene",
        visual,
        narration
      });

      saveProjects();
      renderProductionStage("scenes");
      notify("Scene saved.");
      return;
    }

    const removeScene = event.target.closest("[data-remove-scene]");

    if (removeScene) {
      const project = getProject(activeProjectId);
      if (!project) return;

      project.scenes.splice(
        Number(removeScene.dataset.removeScene), 1
      );

      saveProjects();
      renderProductionStage("scenes");
      return;
    }

    if (event.target.closest("#previewVoice")) {
      previewVoice();
      return;
    }

    if (event.target.closest("#stopVoice")) {
      if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
      }
      return;
    }

    if (event.target.closest("#exportProjectScript")) {
      const project = getProject(activeProjectId);
      if (!project) return;

      downloadFile(
        project.script || "No script added.",
        safeFilename(project.topic) + ".txt",
        "text/plain"
      );
      return;
    }

    if (event.target.closest("#exportProjectJSON")) {
      const project = getProject(activeProjectId);
      if (!project) return;

      downloadFile(
        JSON.stringify(project, null, 2),
        safeFilename(project.topic) + "-backup.json",
        "application/json"
      );
    }
  });
}

function previewVoice() {
  if (!("speechSynthesis" in window)) {
    notify("Speech preview is not supported in this browser.");
    return;
  }

  const text = $("voiceText")?.value.trim();

  if (!text) {
    notify("Enter narration first.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Number($("voiceSpeed")?.value || 1);

  const emotion = $("voiceEmotion")?.value || "neutral";

  const settings = {
    neutral: [1, 1],
    excited: [1.2, 1.12],
    calm: [0.85, 0.9],
    sad: [0.85, 0.85],
    angry: [1.15, 1.15],
    funny: [1.15, 1.2],
    professional: [0.95, 1]
  };

  const selected = settings[emotion] || settings.neutral;

  utterance.rate *= selected[0];
  utterance.pitch = selected[1];

  speechSynthesis.speak(utterance);
}

function safeFilename(value) {
  return String(value || "viralmate-project")
    .replace(/[^a-z0-9-_]/gi, "-")
    .slice(0, 60);
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* =====================================================
   DORA MEMORY AND CONVERSATION
===================================================== */

let doraSession = {
  topic: "",
  format: "YouTube Shorts",
  duration: "30 seconds",
  style: "2D Cartoon",
  audience: "General audience"
};

function loadDoraMemory() {
  try {
    const saved = localStorage.getItem(DORA_MEMORY_KEY);

    if (saved) {
      doraSession = {
        ...doraSession,
        ...JSON.parse(saved)
      };
    }
  } catch (error) {
    console.warn("DORA memory unavailable:", error);
  }
}

function saveDoraMemory() {
  try {
    localStorage.setItem(
      DORA_MEMORY_KEY,
      JSON.stringify(doraSession)
    );
  } catch (error) {
    console.warn("DORA memory could not be saved.");
  }
}

function addDoraMessage(message, sender = "DORA") {
  const conversation = $("doraConversation");
  if (!conversation) return;

  const element = document.createElement("div");
  element.className = "dora-message";

  const heading = document.createElement("strong");
  heading.textContent = sender;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  element.appendChild(heading);
  element.appendChild(paragraph);

  conversation.appendChild(element);
  conversation.scrollTop = conversation.scrollHeight;
}

function detectDoraSettings(message) {
  const text = message.toLowerCase();

  const duration = text.match(
    /\b(15|30|45|60|90|120)\s*(?:seconds|second|secs|sec|s)\b/
  );

  if (duration) {
    doraSession.duration = duration[1] + " seconds";
  }

  if (/long-form|long video|long form/.test(text)) {
    doraSession.format = "YouTube Long-form";
  } else if (/shorts|short video/.test(text)) {
    doraSession.format = "YouTube Shorts";
  }

  if (text.includes("anime")) {
    doraSession.style = "Anime";
  } else if (text.includes("3d cartoon")) {
    doraSession.style = "3D Cartoon";
  } else if (/realistic|cinematic/.test(text)) {
    doraSession.style = "Realistic Cinematic";
  } else if (text.includes("motion graphics")) {
    doraSession.style = "Motion Graphics";
  } else if (/2d|cartoon/.test(text)) {
    doraSession.style = "2D Cartoon";
  }

  saveDoraMemory();
}

function buildLocalDraft(topic) {
  const duration = doraSession.duration;
  const isShort = doraSession.format === "YouTube Shorts";

  const sceneCount = isShort ? 4 : 6;

  const scenes = [];

  for (let i = 0; i < sceneCount; i++) {
    scenes.push({
      title: [
        "The Hook",
        "The Discovery",
        "The Development",
        "The Turning Point",
        "The Big Reveal",
        "The Ending"
      ][i] || "Scene " + (i + 1),

      visual:
        "Create a " + doraSession.style +
        " visual scene about: " + topic +
        ". Maintain consistent characters and setting.",

      narration:
        i === 0
          ? "Have you ever wondered about " + topic + "?"
          : "Let's discover what happens next."
    });
  }

  const script = scenes.map((scene, index) => {
    return "SCENE " + (index + 1) + ": " + scene.title +
      "\nVisual: " + scene.visual +
      "\nNarration: " + scene.narration;
  }).join("\n\n");

  return {
    title: topic.slice(0, 65),
    format: doraSession.format,
    duration,
    style: doraSession.style,
    scenes,
    script
  };
}

function createDoraProject(topic) {
  const plan = buildLocalDraft(topic);

  const project = createProject(plan.title, {
    format: plan.format,
    duration: plan.duration,
    style: plan.style,
    language: "English"
  });

  if (!project) {
    addDoraMessage("I couldn't save the project. Please check your device storage.");
    return;
  }

  project.script = plan.script;
  project.scenes = plan.scenes;
  project.status = "Local planning draft";

  saveProjects();

  addDoraMessage(
    "I've created your project draft!\n\n" +
    "PROJECT: " + plan.title +
    "\nFORMAT: " + plan.format +
    "\nDURATION: " + plan.duration +
    "\nSTYLE: " + plan.style +
    "\nSCENES: " + plan.scenes.length +
    "\n\nThis is an editable local draft, not an AI-generated script. " +
    "Open your project workspace to develop it further."
  );

  const openButton = document.createElement("button");
  openButton.className = "primary-button";
  openButton.textContent = "Open production workspace →";

  openButton.addEventListener("click", () => {
    openProject(project.id);
  });

  const conversation = $("doraConversation");

  if (conversation) {
    conversation.appendChild(openButton);
    conversation.scrollTop = conversation.scrollHeight;
  }

  doraSession.topic = topic;
  saveDoraMemory();
}

function handleDoraSubmit(message) {
  const clean = message.trim();
  if (!clean) return;

  addDoraMessage(clean, "YOU");

  detectDoraSettings(clean);

  const lower = clean.toLowerCase();

  const wantsGeneration =
    /\b(create|generate|make|build|produce|plan)\b/.test(lower);

  if (wantsGeneration) {
    createDoraProject(clean);
    return;
  }

  if (/help|what can you do|features/.test(lower)) {
    addDoraMessage(
      "I can help you organise a video idea, choose a format and style, " +
      "and create an editable project draft. Real AI generation will be " +
      "connected after the engine API is verified."
    );
    return;
  }

  doraSession.topic = clean;
  saveDoraMemory();

  addDoraMessage(
    "I'm following your idea: " + clean +
    "\n\nCurrent direction: " +
    doraSession.style + ", " +
    doraSession.duration + ", " +
    doraSession.format +
    ". Tell me to create a project when you're ready."
  );
}

function setupDora() {
  loadDoraMemory();

  const form = $("doraForm");
  const input = $("doraInput");

  if (!form || !input) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    const message = input.value.trim();
    if (!message) return;

    handleDoraSubmit(message);
    input.value = "";
  });

  document.querySelectorAll(".prompt-button").forEach(button => {
    button.addEventListener("click", () => {
      handleDoraSubmit(button.textContent.trim());
    });
  });
}

/* =====================================================
   WORKER CONNECTION CHECK
===================================================== */

async function checkWorkerConnection() {
  workerStatus = "checking";

  if ($("creditBalance")) {
    $("creditBalance").textContent = "Checking engine...";
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(WORKER_URL, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    if (data.success && data.status === "online") {
      workerStatus = "online";

      if ($("creditBalance")) {
        $("creditBalance").textContent = "Engine Online";
      }

      console.log("VIRALMATE Worker:", data);

      return true;
    }

    throw new Error("Unexpected engine response.");

  } catch (error) {
    workerStatus = "offline";

    if ($("creditBalance")) {
      $("creditBalance").textContent = "Engine unavailable";
    }

    console.warn("Worker connection check:", error.message);

    return false;

  } finally {
    clearTimeout(timeout);
  }
}

/* =====================================================
   MARKETPLACE
===================================================== */

const marketplaceCategories = {
  characters: {
    title: "Characters & Avatars",
    items: [
      "2D Cartoon Characters",
      "3D Characters",
      "Realistic Avatars",
      "Custom Character Design",
      "Talking Avatars",
      "Character Consistency"
    ]
  },

  animation: {
    title: "Animation Styles",
    items: [
      "2D Cartoon",
      "3D Cartoon",
      "Anime",
      "Realistic Cinematic",
      "Motion Graphics",
      "Stop Motion",
      "2.5D Animation",
      "Whiteboard",
      "Pixel Art"
    ]
  },

  voices: {
    title: "Voices & Audio",
    items: [
      "Narration",
      "Character Dialogue",
      "Emotional Voice",
      "Sound Effects",
      "Background Music",
      "Multilingual Audio"
    ]
  },

  templates: {
    title: "Video Templates",
    items: [
      "YouTube Shorts",
      "Long-form Videos",
      "Storytelling",
      "Educational Videos",
      "Documentary",
      "Product Videos",
      "Social Media Content"
    ]
  }
};

function openMarketplaceCategory(category) {
  const data = marketplaceCategories[category];
  if (!data) return;

  navigateTo("marketplace");

  const container = $("marketplaceResults");
  if (!container) return;

  container.innerHTML = `
    <div class="settings-card">
      <span class="eyebrow">MARKETPLACE COLLECTION</span>
      <h2>${escapeHTML(data.title)}</h2>

      <div class="studio-grid" style="margin-top:18px">
        ${data.items.map(item => `
          <div class="studio-card">
            <div class="studio-icon">✧</div>
            <h3>${escapeHTML(item)}</h3>
            <p>Creative collection preview.</p>
          </div>
        `).join("")}
      </div>

      <p style="font-size:10px;color:#9299ad;margin-top:15px">
        Marketplace services and purchases are not yet connected.
      </p>
    </div>
  `;
}

/* =====================================================
   CREATIVE STUDIOS
===================================================== */

const studioData = {
  video: {
    title: "Video Studio",
    description: "Organise your video production.",
    tools: [
      "Text-to-video",
      "Image-to-video",
      "Video-to-video",
      "Short-form production",
      "Long-form production"
    ]
  },

  animation: {
    title: "Animation Studio",
    description: "Plan characters and animated scenes.",
    tools: [
      "2D Cartoon",
      "3D Cartoon",
      "Character animation",
      "Scene movement",
      "Animation consistency"
    ]
  },

  image: {
    title: "Image Studio",
    description: "Develop visual concepts.",
    tools: [
      "Text-to-image",
      "Image variations",
      "Reference images",
      "Background creation",
      "Scene artwork"
    ]
  },

  character: {
    title: "Character Studio",
    description: "Create reusable character identities.",
    tools: [
      "Character identity",
      "Appearance",
      "Clothing",
      "Expressions",
      "Character library"
    ]
  },

  voice: {
    title: "Voice Studio",
    description: "Develop narration and dialogue.",
    tools: [
      "Narration",
      "Character dialogue",
      "Emotion direction",
      "Voice selection",
      "Audio mixing"
    ]
  },

  editor: {
    title: "Editing Studio",
    description: "Prepare your final video.",
    tools: [
      "Timeline editing",
      "Scene arrangement",
      "Subtitles",
      "Transitions",
      "Export settings"
    ]
  }
};

function openStudio(studio) {
  const data = studioData[studio];
  if (!data) return;

  navigateTo("studios");

  const container = $("studioWorkspace");
  if (!container) return;

  container.innerHTML = `
    <div class="settings-card" style="margin-top:20px">
      <span class="eyebrow">CREATIVE STUDIO</span>

      <h2 style="margin:12px 0">
        ${escapeHTML(data.title)}
      </h2>

      <p>${escapeHTML(data.description)}</p>

      <div class="studio-grid" style="margin-top:20px">
        ${data.tools.map(tool => `
          <div class="studio-card">
            <div class="studio-icon">✧</div>
            <h3>${escapeHTML(tool)}</h3>
          </div>
        `).join("")}
      </div>

      <p style="font-size:10px;color:#9299ad;margin-top:18px">
        Select a saved project to use the production workspace.
        Advanced generation engines are not yet connected.
      </p>

      <button class="primary-button" id="openProjectList"
        style="margin-top:15px">
        Open my projects
      </button>

      <button class="secondary-button" id="closeStudio"
        style="margin:15px 0 0 8px">
        Close
      </button>
    </div>
  `;

  $("openProjectList").addEventListener("click", () => {
    navigateTo("projects");
  });

  $("closeStudio").addEventListener("click", () => {
    container.innerHTML = "";
  });
}

/* =====================================================
   ANIMATION SHOWCASE
===================================================== */

function openAnimationStyle(style) {
  const container = $("animationGallery");
  if (!container) return;

  let details = $("styleDetails");

  if (details) details.remove();

  details = document.createElement("div");
  details.id = "styleDetails";
  details.className = "settings-card";

  const title = document.createElement("h2");
  title.textContent = style;

  const description = document.createElement("p");
  description.textContent =
    "Use this visual direction when planning your next project.";

  const button = document.createElement("button");
  button.className = "primary-button";
  button.textContent = "Start project with this style";

  button.addEventListener("click", () => {
    doraSession.style = style;
    saveDoraMemory();

    navigateTo("dora");

    if ($("doraInput")) {
      $("doraInput").value =
        "Create a video using " + style + " animation.";
      $("doraInput").focus();
    }
  });

  details.appendChild(title);
  details.appendChild(description);
  details.appendChild(button);

  container.after(details);
  details.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* =====================================================
   ASSET LIBRARY
===================================================== */

function renderLibrary() {
  const container = $("assetLibrary");
  if (!container) return;

  const total = projects.length;

  container.innerHTML = `
    <div class="empty-state">
      <div>◇</div>
      <h3>Your creative library</h3>
      <p>
        ${total} saved project${total === 1 ? "" : "s"} on this device.
      </p>
      <button class="secondary-button" data-page="projects">
        View projects
      </button>
    </div>
  `;
}

/* =====================================================
   KEYBOARD
===================================================== */

function setupKeyboard() {
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeSidebar();

      if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
      }
    }
  });
}

/* =====================================================
   INITIALISATION
===================================================== */

function initialiseViralMate() {
  loadProjects();

  setupNavigation();
  setupSidebar();
  setupProjectActions();
  setupWorkspaceActions();
  setupDora();
  setupKeyboard();

  renderProjects();
  renderRecentProjects();
  renderLibrary();

  checkWorkerConnection();

  console.log("VIRALMATE AI " + VERSION + " initialized.");
  console.log("DORA production workspace ready.");
}

document.addEventListener(
  "DOMContentLoaded",
  initialiseViralMate
);
