
"use strict";

/* ==========================================
   VIRALMATE AI — CREATOR STUDIO
   Script + Voice + Emotion + Storyboard
   ========================================== */

const WORKER_URL =
  "https://ai-video-engine.contourproduction13.workers.dev";

let selectedFormat = "Shorts";
let projects = [];

const niche = document.getElementById("niche");
const customNiche = document.getElementById("customNiche");
const topic = document.getElementById("topic");
const generateBtn = document.getElementById("generateBtn");
const projectsArea = document.getElementById("projects");

const languages = [
  "English", "Hindi", "Nepali", "Bhutia", "Bengali",
  "Spanish", "French", "German", "Portuguese", "Italian",
  "Arabic", "Urdu", "Chinese", "Japanese", "Korean",
  "Russian", "Turkish", "Indonesian", "Thai", "Vietnamese",
  "Tamil", "Telugu", "Marathi", "Punjabi", "Gujarati",
  "Malayalam", "Kannada", "Odia", "Swahili", "Dutch",
  "Polish", "Other"
];

try {
  projects = JSON.parse(
    localStorage.getItem("aivideo_projects")
  ) || [];
} catch {
  projects = [];
}

function saveProjects() {
  localStorage.setItem(
    "aivideo_projects",
    JSON.stringify(projects)
  );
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

function updateStats() {
  const projectCount = document.getElementById("projectCount");
  const videoCount = document.getElementById("videoCount");

  if (projectCount) projectCount.textContent = projects.length;

  if (videoCount) {
    videoCount.textContent =
      projects.filter(p => p.script).length;
  }
}

function renderProjects() {
  if (!projectsArea) return;

  if (!projects.length) {
    projectsArea.innerHTML = `
      <div class="empty">
        <div class="empty-icon">▤</div>
        <p>No projects yet</p>
        <small>Your video projects will appear here.</small>
      </div>
    `;
    updateStats();
    return;
  }

  projectsArea.innerHTML = projects.map((project, index) => `
    <div class="project-item">
      <h3>${escapeHTML(project.topic)}</h3>
      <p>
        ${escapeHTML(project.niche)} ·
        ${escapeHTML(project.format)}
      </p>
      <p>Created: ${escapeHTML(project.date)}</p>
      <p>Status: ${escapeHTML(project.status || "Draft")}</p>

      <button onclick="viewProject(${index})">
        Open workspace
      </button>

      <button onclick="deleteProject(${index})">
        Delete
      </button>
    </div>
  `).join("");

  updateStats();
}

/* FORMAT SELECTION */

document.querySelectorAll(".format").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".format").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    selectedFormat = button.dataset.format;
  });
});

/* CREATE PROJECT */

if (generateBtn) {
  generateBtn.addEventListener("click", () => {
    const selectedNiche =
      customNiche?.value.trim() || niche?.value || "General";

    const selectedTopic = topic?.value.trim();

    if (!selectedTopic) {
      alert("Please enter a video topic first.");
      topic?.focus();
      return;
    }

    projects.unshift({
      id: Date.now(),
      niche: selectedNiche,
      topic: selectedTopic,
      format: selectedFormat,
      date: new Date().toLocaleDateString(),
      status: "Draft",
      language: "English",
      country: "",
      style: "Storytelling",
      productionMode: "both",
      videoDuration: "30 seconds",
      script: "",
      animationPlan: null,
      scenes: null
    });

    saveProjects();
    renderProjects();

    topic.value = "";
    if (customNiche) customNiche.value = "";

    alert("Project created! Open it to build your video.");
  });
}

/* WORKER CONNECTION */

async function callWorker(data) {
  const response = await fetch(WORKER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      "The AI server returned an unreadable response."
    );
  }

  const message = String(
    result.error ||
    result.message ||
    result.details ||
    ""
  );

  if (
    response.status === 429 ||
    /quota exceeded|RESOURCE_EXHAUSTED|free_tier_requests|rate limit/i.test(message)
  ) {
    const error = new Error(
      "The AI free quota has been reached. Your saved script is safe. Try again after the quota resets."
    );

    error.isQuota = true;
    throw error;
  }

  if (!response.ok || result.success === false || result.error) {
    throw new Error(
      message || "AI generation failed. Please try again."
    );
  }

  return result;
}

/* VISUAL STYLE */

function chooseVisualStyle(plan, project) {
  const content = (
    JSON.stringify(plan) + " " +
    project.topic + " " +
    project.niche
  ).toLowerCase();

  const cartoonWords = [
    "cartoon", "animation", "animated", "fiction",
    "fantasy", "comedy", "children", "kids",
    "character", "story", "fairy tale", "adventure"
  ];

  const realisticWords = [
    "documentary", "travel", "nature", "wildlife",
    "business", "history", "news", "technology",
    "science", "real life", "interview", "geography"
  ];

  let cartoon = 0;
  let realistic = 0;

  cartoonWords.forEach(word => {
    if (content.includes(word)) cartoon++;
  });

  realisticWords.forEach(word => {
    if (content.includes(word)) realistic++;
  });

  if (cartoon > realistic) return "Animated cartoon style";
  if (realistic > cartoon) return "Realistic cinematic style";

  return "Mixed visual style";
}

function fieldStyle() {
  return `
    width:100%;
    box-sizing:border-box;
    padding:13px;
    margin:8px 0 18px;
    background:#10121b;
    color:white;
    border:1px solid #45465b;
    border-radius:8px;
    font-size:15px;
  `;
}

/* PROJECT WORKSPACE */

function viewProject(index) {
  const project = projects[index];
  if (!project) return;

  document.getElementById("creatorWorkspace")?.remove();

  const workspace = document.createElement("div");
  workspace.id = "creatorWorkspace";

  workspace.style.cssText = `
    position:fixed;
    inset:0;
    z-index:9999;
    background:#10121b;
    color:white;
    overflow-y:auto;
    padding:22px 16px 50px;
    font-family:Arial,sans-serif;
  `;

  workspace.innerHTML = `
    <div style="max-width:750px;margin:auto;">

      <button id="closeWorkspace"
        style="padding:10px 15px;background:transparent;
        color:white;border:1px solid #45465b;border-radius:8px;">
        ← Back to projects
      </button>

      <p style="color:#a995ff;margin-top:25px;font-size:12px;">
        INTERNATIONAL CREATOR STUDIO
      </p>

      <h1 style="margin:8px 0;">
        ${escapeHTML(project.topic)}
      </h1>

      <p style="color:#aaa;">
        ${escapeHTML(project.niche)} ·
        ${escapeHTML(project.format)}
      </p>

      <div style="background:#191d2a;padding:18px;
        border-radius:14px;margin-top:25px;">

        <h2>Creator settings</h2>

        <label>Video language</label>
        <select id="projectLanguage" style="${fieldStyle()}">
          ${languages.map(language => `
            <option value="${escapeHTML(language)}"
              ${project.language === language ? "selected" : ""}>
              ${escapeHTML(language)}
            </option>
          `).join("")}
        </select>

        <label>Production mode</label>
        <select id="productionMode" style="${fieldStyle()}">
          <option value="both">Both modes — recommended</option>
          <option value="ai">AI-generated video clips</option>
          <option value="images">Images to video</option>
        </select>

        <label>Video duration</label>
        <select id="videoDuration" style="${fieldStyle()}">
          ${[
            "30 seconds", "60 seconds", "3 minutes",
            "5 minutes", "10 minutes", "15 minutes",
            "20 minutes"
          ].map(duration => `
            <option value="${duration}"
              ${project.videoDuration === duration ? "selected" : ""}>
              ${duration}
            </option>
          `).join("")}
        </select>

        <label>Target country or audience</label>
        <input id="projectCountry"
          value="${escapeHTML(project.country || "")}"
          placeholder="Nepal, Brazil, worldwide"
          style="${fieldStyle()}">

        <label>Writing style</label>
        <select id="projectStyle" style="${fieldStyle()}">
          ${[
            "Storytelling", "Documentary", "Educational",
            "Entertainment", "Professional", "Motivational",
            "Comedy", "News reporting", "Cinematic"
          ].map(style => `
            <option value="${style}"
              ${project.style === style ? "selected" : ""}>
              ${style}
            </option>
          `).join("")}
        </select>

        <button id="generateScript"
          style="width:100%;padding:15px;margin-top:20px;
          background:#9c82ff;color:#111;border:0;
          border-radius:9px;font-weight:bold;">
          ✦ Build complete video plan
        </button>
      </div>

      <div id="scriptOutput"
        style="background:#191d2a;padding:18px;
        border-radius:14px;margin-top:22px;line-height:1.7;">
        <h2>Your video workspace</h2>
        <p style="color:#aaa;">
          Generate your script to open the Voice & Emotion Studio.
        </p>
      </div>

    </div>
  `;

  document.body.appendChild(workspace);

  document.getElementById("closeWorkspace").onclick = () => {
    workspace.remove();
    renderProjects();
  };

  document.getElementById("generateScript").onclick =
    () => generateScript(project, workspace);
}

/* SCRIPT GENERATION */

async function generateScript(project, workspace) {
  const button = workspace.querySelector("#generateScript");
  const output = workspace.querySelector("#scriptOutput");

  const language = workspace.querySelector("#projectLanguage").value;
  const country = workspace.querySelector("#projectCountry").value.trim();
  const style = workspace.querySelector("#projectStyle").value;
  const productionMode = workspace.querySelector("#productionMode").value;
  const videoDuration = workspace.querySelector("#videoDuration").value;

  button.disabled = true;
  button.textContent = "Creating your AI script...";

  output.textContent = "Creating your video plan...";

  try {
    const result = await callWorker({
      topic: project.topic,
      niche: project.niche,
      format: project.format,
      language,
      country,
      style,
      duration: videoDuration,
      productionMode
    });

    const generated = result.result || result;

    const scriptText =
      generated.script ||
      generated.story ||
      result.script ||
      "";

    project.language = language;
    project.country = country;
    project.style = style;
    project.productionMode = productionMode;
    project.videoDuration = videoDuration;
    project.script = scriptText;
    project.animationPlan = generated;
    project.visualStyle = chooseVisualStyle(generated, project);
    project.status = "Script created";

    saveProjects();

    showScriptStage(project, output);

  } catch (error) {
    output.innerHTML = `
      <h3>Generation failed</h3>
      <p id="generationError"></p>
    `;

    output.querySelector("#generationError").textContent =
      error.message;

  } finally {
    button.disabled = false;
    button.textContent = "✦ Build complete video plan";
  }
}

/* SCRIPT + VOICE STUDIO */

function showScriptStage(project, output) {
  output.innerHTML = `
    <h2>YOUR AI VIDEO PLAN</h2>

    <p style="color:#62d9df;">
      Visual style: ${escapeHTML(project.visualStyle)}
    </p>

    <pre id="planText" style="
      white-space:pre-wrap;
      overflow-wrap:anywhere;
      font-family:Arial,sans-serif;
      line-height:1.7;
      color:white;"></pre>

    <div style="margin-top:25px;padding:17px;
      border:1px solid #45465b;border-radius:12px;">

      <h2>🎙 Voice & Emotion Studio</h2>

      <p style="color:#aaa;font-size:13px;">
        Preview narration using voices available on your device.
        This is a local voice preview, not a downloadable studio soundtrack.
      </p>

      <label>Narration text</label>
      <textarea id="audioText" rows="6"
        style="${fieldStyle()}resize:vertical;"></textarea>

      <label>Voice</label>
      <select id="audioVoice" style="${fieldStyle()}"></select>

      <label>Emotion</label>
      <select id="audioEmotion" style="${fieldStyle()}">
        <option value="neutral">Natural</option>
        <option value="angry">Angry</option>
        <option value="funny">Funny</option>
        <option value="sad">Sad</option>
        <option value="fearful">Fearful</option>
        <option value="excited">Excited</option>
        <option value="romantic">Romantic</option>
        <option value="professional">Professional</option>
        <option value="calm">Calm</option>
      </select>

      <label>Emotion intensity</label>
      <input id="audioIntensity" type="range"
        min="1" max="10" value="5"
        style="width:100%;">

      <label>Speaking speed</label>
      <input id="audioSpeed" type="range"
        min="0.6" max="1.5" step="0.1" value="1"
        style="width:100%;">

      <label>Voice pitch</label>
      <input id="audioPitch" type="range"
        min="0.5" max="1.8" step="0.1" value="1"
        style="width:100%;">

      <button id="previewAudio"
        style="width:100%;padding:13px;margin-top:15px;
        background:#9c82ff;border:0;border-radius:8px;
        color:#111;font-weight:bold;">
        ▶ Preview voice
      </button>

      <button id="stopAudio"
        style="width:100%;padding:13px;margin-top:8px;
        background:#292f40;border:0;border-radius:8px;color:white;">
        ■ Stop voice
      </button>

      <p id="audioStatus" style="color:#aaa;margin-top:12px;">
        Loading available device voices...
      </p>
    </div>

    <button id="continueScenes"
      style="width:100%;padding:15px;margin-top:20px;
      background:#62d6a5;color:#111;border:0;
      border-radius:9px;font-weight:bold;">
      Continue to visual production →
    </button>

    <div id="sceneStatus" style="margin-top:22px;color:#aaa;"></div>
    <div id="sceneOutput"></div>

    <button id="copyDraft"
      style="width:100%;padding:13px;margin-top:20px;
      background:#292f40;color:white;border:0;border-radius:8px;">
      Copy complete video plan
    </button>
  `;

  output.querySelector("#planText").textContent =
    JSON.stringify(project.animationPlan, null, 2);

  const audioText = output.querySelector("#audioText");
  audioText.value =
    project.script ||
    project.animationPlan.script ||
    project.topic;

  setupVoiceStudio(output);

  output.querySelector("#continueScenes").onclick =
    () => generateScenes(project, output);

  output.querySelector("#copyDraft").onclick = async () => {
    const completePlan = {
      videoPlan: project.animationPlan,
      visualStyle: project.visualStyle,
      visualScenes: project.scenes || null
    };

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(completePlan, null, 2)
      );
      alert("Complete video plan copied!");
    } catch {
      alert("Clipboard unavailable. Please copy manually.");
    }
  };

  if (project.scenes) {
    renderStoryboard(project, output);
  }
}

/* DEVICE VOICE ENGINE */

function setupVoiceStudio(container) {
  const engine = window.speechSynthesis;

  const voiceSelect = container.querySelector("#audioVoice");
  const textInput = container.querySelector("#audioText");
  const emotion = container.querySelector("#audioEmotion");
  const intensity = container.querySelector("#audioIntensity");
  const speed = container.querySelector("#audioSpeed");
  const pitch = container.querySelector("#audioPitch");
  const status = container.querySelector("#audioStatus");

  if (!engine) {
    status.textContent = "Speech synthesis is unavailable on this device.";
    return;
  }

  function loadVoices() {
    const voices = engine.getVoices();

    voiceSelect.innerHTML = "";

    if (!voices.length) {
      status.textContent = "Waiting for device voices...";
      return;
    }

    voices.forEach((voice, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `${voice.name} (${voice.lang})`;
      voiceSelect.appendChild(option);
    });

    status.textContent = `${voices.length} device voices available.`;
  }

  loadVoices();
  engine.onvoiceschanged = loadVoices;

  container.querySelector("#previewAudio").onclick = () => {
    const text = textInput.value.trim();

    if (!text) {
      status.textContent = "Enter narration first.";
      return;
    }

    const voices = engine.getVoices();

    engine.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const selectedVoice = voices[Number(voiceSelect.value)];

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    }

    const level = Number(intensity.value) / 10;
    const selectedEmotion = emotion.value;

    const emotionSettings = {
      neutral: [1, 1],
      angry: [1.12, 1.15],
      funny: [1.12, 1.25],
      sad: [0.82, 0.85],
      fearful: [1.1, 1.2],
      excited: [1.2, 1.3],
      romantic: [0.88, 0.9],
      professional: [0.96, 0.95],
      calm: [0.85, 0.9]
    };

    const settings = emotionSettings[selectedEmotion] || [1, 1];

    utterance.rate =
      Math.min(1.5, Math.max(0.6,
        Number(speed.value) * (1 + (settings[0] - 1) * level)
      ));

    utterance.pitch =
      Math.min(2, Math.max(0.5,
        Number(pitch.value) * (1 + (settings[1] - 1) * level)
      ));

    utterance.onstart = () => {
      status.textContent = "Playing voice preview...";
    };

    utterance.onend = () => {
      status.textContent = "Voice preview completed.";
    };

    utterance.onerror = event => {
      status.textContent = "Voice error: " + event.error;
    };

    engine.speak(utterance);
  };

  container.querySelector("#stopAudio").onclick = () => {
    engine.cancel();
    status.textContent = "Voice stopped.";
  };
}

/* SCENE GENERATION — SEPARATE RETRY */

async function generateScenes(project, output) {
  const status = output.querySelector("#sceneStatus");
  const sceneOutput = output.querySelector("#sceneOutput");
  const continueButton = output.querySelector("#continueScenes");

  continueButton.disabled = true;
  continueButton.textContent = "Creating visual scenes...";

  status.textContent = "Preparing your visual scenes...";
  status.style.color = "#aaa";
  sceneOutput.innerHTML = "";

  try {
    const result = await callWorker({
      task: "generate_scenes",
      animationPlan: project.animationPlan,
      language: project.language,
      format: project.format,
      duration: project.videoDuration,
      visualStyle: project.visualStyle,
      productionMode: project.productionMode
    });

    project.scenes = result.result || result;
    project.status = "Script and visual scenes created";

    saveProjects();

    status.textContent = "Visual scenes are ready!";
    status.style.color = "#62d6a5";

    renderStoryboard(project, output);

  } catch (error) {
    status.textContent =
      "Scene generation failed: " + error.message;

    status.style.color = "#ffadad";

    const retry = document.createElement("button");

    retry.textContent = "↻ Retry visual scenes";

    retry.style.cssText = `
      width:100%;
      padding:15px;
      margin-top:15px;
      background:#62d6a5;
      color:#111;
      border:0;
      border-radius:9px;
      font-weight:bold;
    `;

    sceneOutput
     
    sceneOutput.appendChild(retry);

    retry.onclick = () => generateScenes(project, output);

  } finally {
    continueButton.disabled = false;
    continueButton.textContent = "Continue to visual production →";
  }
}

/* HYBRID SCENE STYLE */

function getSceneStyle(scene, project) {
  const text = JSON.stringify(scene || {}).toLowerCase();

  const cartoonWords = [
    "cartoon", "funny", "comedy", "character",
    "animation", "fantasy", "story", "robot"
  ];

  const realisticWords = [
    "documentary", "realistic", "nature", "space",
    "city", "history", "science", "landscape"
  ];

  const cartoonScore = cartoonWords.filter(w => text.includes(w)).length;
  const realisticScore = realisticWords.filter(w => text.includes(w)).length;

  if (cartoonScore > realisticScore) return "cartoon";
  if (realisticScore > cartoonScore) return "realistic";

  return project.visualStyle === "Animated cartoon style"
    ? "cartoon"
    : project.visualStyle === "Realistic cinematic style"
      ? "realistic"
      : "mixed";
}

/* READ GENERATED SCENES */

function getSceneList(data) {
  if (Array.isArray(data)) return data;

  const candidates = [
    data?.scenes,
    data?.animationPlan?.scenes,
    data?.result?.scenes,
    data?.visualScenes,
    data?.storyboard
  ];

  return candidates.find(Array.isArray) || [];
}

/* STORYBOARD RENDERER */

function renderStoryboard(project, output) {
  const container = output.querySelector("#sceneOutput");
  if (!container) return;

  const scenes = getSceneList(project.scenes);

  if (!scenes.length) {
    container.innerHTML = `
      <p style="color:#ffadad;padding:12px;">
        Scenes were generated, but the server response did not contain
        a recognizable scene list. Your script is safe.
      </p>`;
    return;
  }

  container.innerHTML = `
    <div style="margin-top:25px;">
      <h2>🎬 Hybrid Video Studio</h2>
      <p style="color:#aaa;margin:8px 0 16px;">
        ${scenes.length} scenes · Automatic visual selection
      </p>

      <div id="sceneCards"></div>

      <canvas id="videoCanvas"
        width="720" height="1280"
        style="width:100%;max-width:360px;display:block;
        margin:20px auto;background:#10121b;border-radius:12px;">
      </canvas>

      <button id="previewVideo"
        style="width:100%;padding:14px;background:#9c82ff;
        color:#111;border:0;border-radius:9px;font-weight:bold;">
        ▶ Preview animated video
      </button>

      <button id="exportVideo"
        style="width:100%;padding:14px;margin-top:10px;
        background:#62d6a5;color:#111;border:0;
        border-radius:9px;font-weight:bold;">
        ↓ Export silent video
      </button>

      <p id="videoStatus" style="color:#aaa;margin-top:12px;"></p>
    </div>
  `;

  const cards = container.querySelector("#sceneCards");

  scenes.forEach((scene, index) => {
    const description =
      scene.description ||
      scene.visual ||
      scene.prompt ||
      scene.action ||
      scene.text ||
      "Visual scene";

    const style = getSceneStyle(scene, project);

    const card = document.createElement("div");
    card.style.cssText = `
      padding:14px;margin:10px 0;
      background:#191d2a;border:1px solid #45465b;
      border-radius:10px;
    `;

    const heading = document.createElement("strong");
    heading.textContent = `Scene ${index + 1} · ${style}`;

    const detail = document.createElement("p");
    detail.textContent = description;
    detail.style.cssText = "color:#ccc;margin-top:8px;";

    card.append(heading, detail);
    cards.appendChild(card);
  });

  setupVideoPreview(container, scenes, project);
}

/* CANVAS VIDEO PREVIEW AND EXPORT */

function setupVideoPreview(container, scenes, project) {
  const canvas = container.querySelector("#videoCanvas");
  const ctx = canvas.getContext("2d");
  const status = container.querySelector("#videoStatus");

  let running = false;
  let frame = 0;
  let animationId = null;
  let startTime = 0;

  const durationSeconds =
    parseInt(project.videoDuration, 10) || 30;

  const sceneDuration = Math.max(
    2,
    durationSeconds / scenes.length
  );

  function drawScene(timestamp) {
    if (!running) return;

    if (!startTime) startTime = timestamp;

    const elapsed = (timestamp - startTime) / 1000;
    const sceneIndex = Math.min(
      scenes.length - 1,
      Math.floor(elapsed / sceneDuration)
    );

    const scene = scenes[sceneIndex] || {};
    const style = getSceneStyle(scene, project);

    const description =
      scene.description ||
      scene.visual ||
      scene.prompt ||
      scene.action ||
      scene.text ||
      project.topic;

    const progress = (elapsed % sceneDuration) / sceneDuration;

    ctx.clearRect(0, 0, 720, 1280);

    const gradient = ctx.createLinearGradient(0, 0, 720, 1280);

    if (style === "cartoon") {
      gradient.addColorStop(0, "#5c3b9e");
      gradient.addColorStop(1, "#172a50");
    } else if (style === "realistic") {
      gradient.addColorStop(0, "#173a4c");
      gradient.addColorStop(1, "#10121b");
    } else {
      gradient.addColorStop(0, "#314b70");
      gradient.addColorStop(1, "#512e70");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 720, 1280);

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc(
      360,
      470,
      180 + Math.sin(progress * Math.PI * 2) * 12,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (style === "cartoon" || style === "mixed") {
      const bounce = Math.sin(progress * Math.PI * 2) * 15;

      ctx.fillStyle = "#ffcf75";
      ctx.beginPath();
      ctx.arc(360, 480 + bounce, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(330, 465 + bounce, 9, 0, Math.PI * 2);
      ctx.arc(390, 465 + bounce, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#222";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(360, 495 + bounce, 30, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.font = "bold 110px Arial";
      ctx.textAlign = "center";
      ctx.fillText("✦", 360, 520);
    }

    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 35px Arial";
    ctx.fillText(
      `SCENE ${sceneIndex + 1} / ${scenes.length}`,
      360,
      160
    );

    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(35, 880, 650, 250);

    ctx.fillStyle = "#fff";
    ctx.font = "27px Arial";

    const words = String(description).split(/\s+/);
    let line = "";
    let y = 950;

    words.forEach(word => {
      const test = line + word + " ";

      if (ctx.measureText(test).width > 590 && line) {
        ctx.fillText(line, 360, y);
        line = word + " ";
        y += 42;
      } else {
        line = test;
      }
    });

    if (line && y < 1100) ctx.fillText(line, 360, y);

    if (elapsed >= durationSeconds) {
      running = false;
      status.textContent = "Preview completed.";
      return;
    }

    animationId = requestAnimationFrame(drawScene);
  }

  function startPreview() {
    if (animationId) cancelAnimationFrame(animationId);

    running = true;
    startTime = 0;
    status.textContent = "Playing animated storyboard preview...";

    animationId = requestAnimationFrame(drawScene);
  }

  container.querySelector("#previewVideo").onclick = startPreview;

  container.querySelector("#exportVideo").onclick = () => {
    if (!canvas.captureStream || !window.MediaRecorder) {
      status.textContent = "Video export is not supported on this browser.";
      return;
    }

    if (running) {
      running = false;
      cancelAnimationFrame(animationId);
    }

    startPreview();

    const stream = canvas.captureStream(24);

    const mimeType = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ].find(type => MediaRecorder.isTypeSupported(type));

    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : {}
    );

    const chunks = [];

    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());

      const blob = new Blob(chunks, {
        type: recorder.mimeType || "video/webm"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "viralmate-video.webm";
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 30000);

      status.textContent =
        "Video exported. This version contains animation and subtitles, but no narration audio.";
    };

    recorder.start();

    setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, (durationSeconds + 1) * 1000);

    status.textContent = "Exporting video...";
  };
}

/* PROJECT ACTIONS */

function viewProject(index) {
  const project = projects[index];
  if (!project) return;

  const existing = document.getElementById("creatorWorkspace");

  if (existing) existing.remove();

  const workspace = document.createElement("div");
  workspace.id = "creatorWorkspace";
  document.body.appendChild(workspace);

  workspace.textContent = "Please reopen this project from the project list.";
}

function deleteProject(index) {
  if (!confirm("Delete this project?")) return;

  projects.splice(index, 1);
  saveProjects();
  renderProjects();
}

renderProjects();

