
"use strict";

/* ==========================================
   VIRALMATE AI 2.0
   POWERED BY DORA
   CREATOR MARKETPLACE & STUDIO
========================================== */

const STORAGE_KEY = "aivideo_projects";
const VERSION = "2.0";

let projects = [];
let currentPage = "home";

/* ==========================================
   STORAGE
========================================== */

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    projects = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(projects)) projects = [];
  } catch (error) {
    console.error("Project loading failed:", error);
    projects = [];
  }
}

function saveProjects() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    return true;
  } catch (error) {
    console.error("Project saving failed:", error);
    alert("Unable to save. Your phone storage may be full.");
    return false;
  }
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

/* ==========================================
   NAVIGATION
========================================== */

function navigateTo(page) {
  const target = document.getElementById("page-" + page);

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

  const title = document.getElementById("pageTitle");

  if (title) {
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

    title.textContent = names[page] || page;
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

/* ==========================================
   MOBILE SIDEBAR
========================================== */

function setupSidebar() {
  const menuButton = document.getElementById("menuButton");
  const sidebar = document.getElementById("sidebar");

  if (!menuButton || !sidebar) return;

  menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeSidebar();
    }
  });
}

function closeSidebar() {
  const sidebar = document.getElementById("sidebar");

  if (sidebar) sidebar.classList.remove("open");
}

/* ==========================================
   PROJECT MANAGEMENT
========================================== */

function createProject(topic, options = {}) {
  const project = {
    id: Date.now().toString(),
    topic: topic,
    niche: options.niche || "General",
    format: options.format || "Shorts",
    date: new Date().toISOString(),
    status: "Draft",
    language: options.language || "English",
    country: options.country || "",
    style: options.style || "2D Cartoon",
    productionMode: options.productionMode || "ai",
    videoDuration: options.videoDuration || "30s",
    script: "",
    animationPlan: null,
    scenes: []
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
  const project = projects.find(item => String(item.id) === String(id));

  if (!project) return;

  if (!confirm("Delete this project permanently from this device?")) {
    return;
  }

  projects = projects.filter(
    item => String(item.id) !== String(id)
  );

  saveProjects();
  renderProjects();
  renderRecentProjects();
  renderLibrary();
}

function openProject(id) {
  const project = projects.find(
    item => String(item.id) === String(id)
  );

  if (!project) return;

  const container = document.getElementById("studioWorkspace");

  navigateTo("studios");

  if (!container) return;

  container.innerHTML = `
    <div class="settings-card">
      <span class="eyebrow">YOUR PROJECT</span>
      <h2 style="margin:12px 0">
        ${escapeHTML(project.topic)}
      </h2>

      <p>Format: ${escapeHTML(project.format)}</p>
      <p>Style: ${escapeHTML(project.style)}</p>
      <p>Language: ${escapeHTML(project.language)}</p>
      <p>Status: ${escapeHTML(project.status)}</p>

      <div style="margin-top:20px">
        <button class="secondary-button" id="closeProjectView">
          Close project
        </button>
      </div>
    </div>
  `;

  document.getElementById("closeProjectView")
    .addEventListener("click", () => {
      container.innerHTML = "";
    });
}

function projectCard(project) {
  return `
    <div class="project-card">
      <div>
        <h3>${escapeHTML(project.topic || "Untitled project")}</h3>
        <p style="color:#9299ad;font-size:10px;margin-top:7px">
          ${escapeHTML(project.format || "Video")}
          · ${escapeHTML(project.style || "Not selected")}
          · ${escapeHTML(project.status || "Draft")}
        </p>
      </div>

      <div style="display:flex;gap:7px;flex-wrap:wrap">
        <button
          class="secondary-button"
          data-open-project="${escapeHTML(project.id)}">
          Open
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
  const container = document.getElementById("allProjects");

  if (!container) return;

  if (!projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No projects yet.</h3>
        <p>Start a new creative project with DORA.</p>
        <button class="primary-button" data-page="dora">
          Create a project
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = projects
    .map(projectCard)
    .join("");
}

function renderRecentProjects() {
  const container = document.getElementById("projectsContainer");

  if (!container) return;

  if (!projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div>▤</div>
        <h3>Your creative journey starts here.</h3>
        <p>Your projects will appear here when you create them.</p>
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
    const openButton = event.target.closest("[data-open-project]");

    if (openButton) {
      openProject(openButton.dataset.openProject);
      return;
    }

    const deleteButton = event.target.closest("[data-delete-project]");

    if (deleteButton) {
      deleteProject(deleteButton.dataset.deleteProject);
    }
  });
}


/* ==========================================
   DORA CREATOR ADVISOR 1.0
   MEMORY + PRODUCTION PLANNER
========================================== */

const DORA_MEMORY_KEY = "viralmate_dora_memory";

let doraSession = {
  topic: "",
  format: "YouTube Shorts",
  duration: "30 seconds",
  style: "2D Cartoon",
  audience: "General audience",
  lastPlan: null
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
  const conversation = document.getElementById("doraConversation");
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

function doraDetectSettings(message) {
  const text = message.toLowerCase();

  const duration = text.match(
    /\b(15|30|45|60|90)\s*(?:seconds|second|secs|sec|s)\b/
  );

  if (duration) {
    doraSession.duration = duration[1] + " seconds";
  }

  if (text.includes("long-form") || text.includes("long video")) {
    doraSession.format = "YouTube Long-form";
  } else if (text.includes("short")) {
    doraSession.format = "YouTube Shorts";
  }

  if (text.includes("anime")) {
    doraSession.style = "Anime";
  } else if (text.includes("3d cartoon")) {
    doraSession.style = "3D Cartoon";
  } else if (text.includes("realistic") || text.includes("cinematic")) {
    doraSession.style = "Realistic Cinematic";
  } else if (text.includes("motion graphics")) {
    doraSession.style = "Motion Graphics";
  } else if (text.includes("2d") || text.includes("cartoon")) {
    doraSession.style = "2D Cartoon";
  }

  saveDoraMemory();
}

function doraIsFollowUp(message) {
  const text = message.toLowerCase().trim();

  const followUps = [
    "yes",
    "yes please",
    "sure",
    "generate",
    "generate it",
    "create it",
    "make it",
    "go ahead",
    "do it",
    "continue",
    "proceed",
    "make it shorter",
    "make it longer",
    "change the style",
    "use this",
    "that sounds good"
  ];

  return followUps.some(item => text.includes(item));
}

function doraBuildProductionPlan(topic) {
  const lower = topic.toLowerCase();

  const isRobot = lower.includes("robot");
  const isEarth = lower.includes("earth");
  const isAnimal = /animal|dog|cat|lion|bird/.test(lower);

  const hero = isRobot ? "A curious little robot" :
    isAnimal ? "A curious animal" : "Our main character";

  const location = isEarth ? "the beautiful planet Earth" :
    "a mysterious new world";

  const scenes = [
    {
      time: "0–5 seconds",
      title: "The Hook",
      visual: hero + " discovers something unexpected.",
      narration: "What if everything you knew was about to change?"
    },
    {
      time: "5–12 seconds",
      title: "The Discovery",
      visual: hero + " explores " + location + ".",
      narration: "A whole new world was waiting to be discovered."
    },
    {
      time: "12–22 seconds",
      title: "The Adventure",
      visual: "The character encounters something fascinating and reacts with excitement.",
      narration: "Every little discovery revealed something extraordinary."
    },
    {
      time: "22–30 seconds",
      title: "The Ending",
      visual: "A beautiful final shot showing the character looking toward the horizon.",
      narration: "And that was only the beginning."
    }
  ];

  const script = scenes.map(scene =>
    scene.time + " — " + scene.title + "\n" +
    "Visual: " + scene.visual + "\n" +
    "Narration: " + scene.narration
  ).join("\n\n");

  return {
    title: isRobot && isEarth
      ? "A Little Robot Discovers Earth"
      : topic.slice(0, 65),
    topic,
    format: doraSession.format,
    duration: doraSession.duration,
    style: doraSession.style,
    audience: doraSession.audience,
    characters: [hero],
    scenes,
    script,
    music: "Original uplifting cinematic background music",
    status: "Plan ready for review"
  };
}

function doraGenerateProject() {
  const plan = doraBuildProductionPlan(doraSession.topic);

  const project = createProject(plan.title, {
    format: plan.format,
    style: plan.style,
    videoDuration: plan.duration
  });

  if (!project) {
    addDoraMessage("I couldn't save this project. Please check your device storage.");
    return;
  }

  project.status = "Plan ready for review";
  project.script = plan.script;
  project.animationPlan = plan;
  project.scenes = plan.scenes;

  saveProjects();

  doraSession.lastPlan = project.id;
  saveDoraMemory();

  let response = "YOUR PRODUCTION PLAN IS READY!\n\n";
  response += "PROJECT: " + plan.title + "\n";
  response += "FORMAT: " + plan.format + "\n";
  response += "DURATION: " + plan.duration + "\n";
  response += "STYLE: " + plan.style + "\n";
  response += "CHARACTER: " + plan.characters[0] + "\n\n";

  response += "SCENE BREAKDOWN:\n\n";

  plan.scenes.forEach((scene, index) => {
    response += (index + 1) + ". " + scene.title +
      " (" + scene.time + ")\n";
    response += scene.visual + "\n";
    response += "Narration: " + scene.narration + "\n\n";
  });

  response += "MUSIC: " + plan.music + "\n\n";
  response += "I've saved this as a project draft. Review it before production. No video has been generated yet.";

  addDoraMessage(response);
}

function handleDoraSubmit(message) {
  const cleanMessage = message.trim();
  if (!cleanMessage) return;

  addDoraMessage(cleanMessage, "YOU");

  const followUp = doraIsFollowUp(cleanMessage);

  if (!followUp || !doraSession.topic) {
    doraSession.topic = cleanMessage;
  }

  doraDetectSettings(cleanMessage);
  saveDoraMemory();

  const text = cleanMessage.toLowerCase();

  const wantsGeneration =
    /generate|create|make|build|produce|plan/.test(text);

  if (wantsGeneration && doraSession.topic) {
    doraGenerateProject();
    return;
  }

  if (!doraSession.topic) {
    addDoraMessage("Tell me what video you want to create, and I'll help plan it.");
    return;
  }

  addDoraMessage(
    "I'm following your project: " + doraSession.topic +
    "\n\nYour current direction is " + doraSession.style +
    ", " + doraSession.duration + ", " + doraSession.format +
    ". You can ask me to generate a production plan whenever you're ready."
  );
}

function setupDora() {
  loadDoraMemory();

  const form = document.getElementById("doraForm");
  const input = document.getElementById("doraInput");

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


/* ==========================================
   MARKETPLACE
========================================== */

const marketplaceCategories = {
  characters: {
    title: "Characters & Avatars",
    description: "Discover the creative character ecosystem.",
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
    description: "Choose the visual language of your videos.",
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
    description: "Explore narration, dialogue and sound.",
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
    description: "Explore different production formats.",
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

  const container = document.getElementById("marketplaceResults");

  if (!container) return;

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <span class="eyebrow">MARKETPLACE COLLECTION</span>
        <h2>${escapeHTML(data.title)}</h2>
      </div>
    </div>

    <p style="color:#9299ad;font-size:11px;margin-bottom:18px">
      ${escapeHTML(data.description)}
    </p>

    <div class="studio-grid">
      ${data.items.map(item => `
        <div class="studio-card">
          <div class="studio-icon">✧</div>
          <h3>${escapeHTML(item)}</h3>
          <p>Explore this creative category.</p>
          <span class="card-status">Collection preview</span>
        </div>
      `).join("")}
    </div>

    <p style="font-size:10px;color:#9299ad;margin-top:17px">
      Marketplace assets and purchases will be activated when their services are connected.
    </p>
  `;

  container.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ==========================================
   CREATIVE STUDIOS
========================================== */

const studioData = {
  video: {
    title: "Video Studio",
    description: "Plan and organise your video production.",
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
    description: "Design characters, movements and animated scenes.",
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
    description: "Develop visual concepts and production assets.",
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
    description: "Develop reusable character identities.",
    tools: [
      "Character identity",
      "Character appearance",
      "Clothing and accessories",
      "Expression design",
      "Character library"
    ]
  },

  voice: {
    title: "Voice Studio",
    description: "Plan dialogue and audio production.",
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
    description: "Organise the final video production.",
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

  const container = document.getElementById("studioWorkspace");

  if (!container) return;

  container.innerHTML = `
    <div class="settings-card">
      <span class="eyebrow">CREATIVE WORKSPACE</span>
      <h2 style="font-size:24px;margin:12px 0">
        ${escapeHTML(data.title)}
      </h2>

      <p>${escapeHTML(data.description)}</p>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(135px,1fr));
        gap:10px;
        margin-top:23px;
      ">
        ${data.tools.map(tool => `
          <div style="
            background:#222638;
            border:1px solid #34394c;
            border-radius:10px;
            padding:15px;
          ">
            <span style="color:#a992ff;font-size:17px">✧</span>
            <p style="font-size:11px;margin-top:9px;color:#f4f5fa">
              ${escapeHTML(tool)}
            </p>
          </div>
        `).join("")}
      </div>

      <p style="margin-top:22px;font-size:10px;color:#9299ad">
        This is the studio interface preview. Production engines and advanced editing tools will be connected in later development.
      </p>

      <button class="secondary-button" id="closeStudio" style="margin-top:18px">
        Close workspace
      </button>
    </div>
  `;

  container.scrollIntoView({ behavior: "smooth", block: "start" });

  document.getElementById("closeStudio")
    .addEventListener("click", () => {
      container.innerHTML = "";
    });
}

/* ==========================================
   ANIMATION SHOWCASE
========================================== */

function openAnimationStyle(style) {
  const container = document.getElementById("animationGallery");

  if (!container) return;

  const oldDetails = document.getElementById("styleDetails");

  if (oldDetails) oldDetails.remove();

  const details = document.createElement("div");

  details.id = "styleDetails";
  details.className = "settings-card";

  details.innerHTML = `
    <span class="eyebrow">SELECTED VISUAL STYLE</span>

    <h2 style="font-size:24px;margin:12px 0">
      ${escapeHTML(style)}
    </h2>

    <p>
      Explore this visual direction for your next production.
    </p>

    <p style="margin-top:15px;color:#9299ad;font-size:11px;line-height:1.7">
      Production settings, character consistency, scene complexity and compatible generation engines will be configured as this style's pipeline is developed.
    </p>

    <button class="primary-button" id="startStyleProject" style="margin-top:18px">
      Start a project with this style
    </button>
  `;

  container.after(details);

  document.getElementById("startStyleProject")
    .addEventListener("click", () => {
      navigateTo("dora");

      const input = document.getElementById("doraInput");

      if (input) {
        input.value = "I want to create a video using " + style + " animation.";
        input.focus();
      }
    });

  details.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ==========================================
   ASSET LIBRARY
========================================== */

function renderLibrary() {
  const container = document.getElementById("assetLibrary");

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

/* ==========================================
   KEYBOARD AND INTERFACE
========================================== */

function setupKeyboard() {
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeSidebar();
    }
  });
}

/* ==========================================
   INITIALISATION
========================================== */

function initialiseViralMate() {
  loadProjects();

  setupNavigation();
  setupSidebar();
  setupProjectActions();
  setupDora();
  setupKeyboard();

  renderProjects();
  renderRecentProjects();
  renderLibrary();

  console.log(
    "VIRALMATE AI " + VERSION + " initialized."
  );
  console.log("VIRALMATE AI " + VERSION + " initialized.");
console.log("DORA frontend preview ready.");
}

document.addEventListener("DOMContentLoaded", initialiseViralMate);
