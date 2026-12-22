
"use strict";

/* ==========================================
   VIRALMATE AI — CREATOR STUDIO
   Workspace + Script + Voice + Video Export
   ========================================== */

const WORKER_URL = "https://ai-video-engine.contourproduction13.workers.dev";
const STORAGE_KEY = "aivideo_projects";

let selectedFormat = "Shorts";
let projects = [];

const $ = (selector, root = document) => root.querySelector(selector);

const niche = $("#niche");
const customNiche = $("#customNiche");
const topic = $("#topic");
const generateBtn = $("#generateBtn");
const projectsArea = $("#projects");

const languages = [
  "English", "Hindi", "Nepali", "Bhutia", "Bengali",
  "Spanish", "French", "German", "Portuguese", "Italian",
  "Arabic", "Urdu", "Chinese", "Japanese", "Korean",
  "Russian", "Turkish", "Indonesian", "Thai", "Vietnamese",
  "Tamil", "Telugu", "Marathi", "Punjabi", "Gujarati",
  "Malayalam", "Kannada", "Odia", "Swahili", "Dutch",
  "Polish", "Other"
];

/* ==========================================
   PROJECT STORAGE
   ========================================== */

try {
  const stored = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  projects = Array.isArray(stored) ? stored : [];
} catch {
  projects = [];
}

function saveProjects() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(projects)
    );
  } catch {
    alert("Browser storage is full. Remove an old project before saving more.");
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

function updateStats() {
  const pc = $("#projectCount");
  const vc = $("#videoCount");

  if (pc) pc.textContent = projects.length;

  if (vc) {
    vc.textContent = projects.filter(p => p.script).length;
  }
}

function renderProjects() {
  if (!projectsArea) return;

  if (!projects.length) {
    projectsArea.innerHTML = `
      <div class="empty">
        <div class="empty-icon">▤</div>
        <p>No projects yet</p>
        <small>Your generated video plans will appear here.</small>
      </div>
    `;
  } else {
    projectsArea.innerHTML = projects.map((project, index) => `
      <div class="project-item">
        <h3>${escapeHTML(project.topic || "Untitled project")}</h3>

        <p>
          ${escapeHTML(project.niche || "General")} ·
          ${escapeHTML(project.format || "Shorts")}
        </p>

        <p>Created: ${escapeHTML(project.date || "")}</p>
        <p>Status: ${escapeHTML(project.status || "Draft")}</p>

        <button type="button" data-open="${index}">
          Open workspace
        </button>

        <button type="button" data-delete="${index}">
          Delete
        </button>
      </div>
    `).join("");
  }

  updateStats();
}

/* ==========================================
   FORMAT SELECTION
   ========================================== */

$(".format-options")?.addEventListener("click", event => {
  const button = event.target.closest(".format");

  if (!button) return;

  document.querySelectorAll(".format").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  selectedFormat = button.dataset.format || "Shorts";
});

/* ==========================================
   PROJECT BUTTONS
   ========================================== */

projectsArea?.addEventListener("click", event => {
  const open = event.target.closest("[data-open]");
  const del = event.target.closest("[data-delete]");

  if (open) viewProject(Number(open.dataset.open));

  if (del) deleteProject(Number(del.dataset.delete));
});

/* ==========================================
   CREATE PROJECT
   ========================================== */

generateBtn?.addEventListener("click", () => {
  const selectedNiche =
    customNiche?.value.trim() ||
    niche?.value ||
    "General";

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

  if (customNiche) {
    customNiche.value = "";
  }

  viewProject(0);
});

/* ==========================================
   AI WORKER CONNECTION
   ========================================== */

async function callWorker(data) {
  let response;

  try {
    response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });
  } catch {
    throw new Error(
      "Could not connect to the AI server. Check your internet connection."
    );
  }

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
    throw new Error(
      "The AI free quota has been reached. Your saved work is safe. Try again after the quota resets."
    );
  }

  if (
    !response.ok ||
    result.success === false ||
    result.error
  ) {
    throw new Error(
      message || "AI generation failed. Please try again."
    );
  }

  return result;
}

/* ==========================================
   AUTOMATIC VISUAL STYLE
   ========================================== */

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

  const cartoon = cartoonWords.filter(
    word => content.includes(word)
  ).length;

  const realistic = realisticWords.filter(
    word => content.includes(word)
  ).length;

  if (cartoon > realistic) {
    return "Animated cartoon style";
  }

  if (realistic > cartoon) {
    return "Realistic cinematic style";
  }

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

/* ==========================================
   PROJECT WORKSPACE
   IMPORTANT: ONLY ONE viewProject FUNCTION
   ========================================== */

function viewProject(index) {
  const project = projects[index];

  if (!project) return;

  $("#creatorWorkspace")?.remove();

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
    <div style="max-width:750px;margin:auto">

      <button id="closeWorkspace"
        type="button"
        style="padding:10px 15px;background:transparent;
        color:white;border:1px solid #45465b;border-radius:8px">
        ← Back to projects
      </button>

      <p style="color:#a995ff;margin-top:25px;font-size:12px">
        INTERNATIONAL CREATOR STUDIO
      </p>

      <h1 style="margin:8px 0">
        ${escapeHTML(project.topic)}
      </h1>

      <p style="color:#aaa">
        ${escapeHTML(project.niche)} ·
        ${escapeHTML(project.format)}
      </p>

      <div style="background:#191d2a;padding:18px;
        border-radius:14px;margin-top:25px">

        <h2>Creator settings</h2>

        <label for="projectLanguage">Video language</label>

        <select id="projectLanguage" style="${fieldStyle()}">
          ${languages.map(language => `
            <option value="${escapeHTML(language)}"
              ${project.language === language ? "selected" : ""}>
              ${escapeHTML(language)}
            </option>
          `).join("")}
        </select>

        <label for="productionMode">Production mode</label>

        <select id="productionMode" style="${fieldStyle()}">
          <option value="both">Both modes — recommended</option>
          <option value="ai">AI-generated video clips</option>
          <option value="images">Images to video</option>
        </select>

        <label for="videoDuration">Video duration</label>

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

        <label for="projectCountry">Target country or audience</label>

        <input id="projectCountry"
          value="${escapeHTML(project.country || "")}"
          placeholder="Nepal, Brazil, worldwide"
          style="${fieldStyle()}">

        <label for="projectStyle">Writing style</label>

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
          type="button"
          style="width:100%;padding:15px;margin-top:10px;
          background:#9c82ff;color:#111;border:0;
          border-radius:9px;font-weight:bold">
          ✦ Build complete video plan
        </button>

      </div>

      <div id="scriptOutput"
        style="background:#191d2a;padding:18px;
        border-radius:14px;margin-top:22px;line-height:1.7">

        <h2>Your video workspace</h2>

        <p style="color:#aaa">
          Generate your script to open the Voice & Emotion Studio.
        </p>

      </div>

    </div>
  `;

  document.body.appendChild(workspace);

  $("#closeWorkspace", workspace).onclick = () => {
    workspace.remove();
    renderProjects();
  };

  $("#generateScript", workspace).onclick = () => {
    generateScript(project, workspace);
  };

  if (project.script && project.animationPlan) {
    showScriptStage(project, $("#scriptOutput", workspace));
  }
}

/* ==========================================
   SCRIPT GENERATION
   ========================================== */

async function generateScript(project, workspace) {
  const button = $("#generateScript", workspace);
  const output = $("#scriptOutput", workspace);

  const language = $("#projectLanguage", workspace).value;
  const country = $("#projectCountry", workspace).value.trim();
  const style = $("#projectStyle", workspace).value;
  const productionMode = $("#productionMode", workspace).value;
  const videoDuration = $("#videoDuration", workspace).value;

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
    updateStats();

    showScriptStage(project, output);

  } catch (error) {
    output.innerHTML = `
      <h3>Generation failed</h3>
      <p id="generationError"></p>
    `;

    $("#generationError", output).textContent = error.message;

    const retry = document.createElement("button");
    retry.textContent = "↻ Try again";

    retry.style.cssText = `
      width:100%;
      padding:13px;
      margin-top:14px;
      background:#9c82ff;
      border:0;
      border-radius:8px;
      font-weight:bold;
    `;

    retry.onclick = () => generateScript(project, workspace);

    output.appendChild(retry);

  } finally {
    button.disabled = false;
    button.textContent = "✦ Build complete video plan";
  }
}

/* ==========================================
   SCRIPT + VOICE STUDIO
   ========================================== */

function showScriptStage(project, output) {
  output.innerHTML = `
    <h2>YOUR AI VIDEO PLAN</h2>

    <p style="color:#62d9df">
      Visual style: ${escapeHTML(project.visualStyle || "Mixed visual style")}
    </p>

    <details style="margin-top:12px">
      <summary style="cursor:pointer">View complete AI plan</summary>
      <pre id="planText" style="
        white-space:pre-wrap;
        overflow-wrap:anywhere;
        font-family:Arial,sans-serif;
        line-height:1.6;
        color:white"></pre>
    </details>

    <div style="margin-top:22px;padding:17px;
      border:1px solid #45465b;border-radius:12px">

      <h2>🎙 Voice & Emotion Studio</h2>

      <p style="color:#aaa;font-size:13px">
        Preview narration using voices available on your device.
        Upload an audio file to include narration in the exported video.
        Device voice preview alone cannot be added to the video file.
      </p>

      <label for="audioText">Narration text</label>

      <textarea id="audioText" rows="6"
        style="${fieldStyle()}resize:vertical"></textarea>

      <label for="audioVoice">Voice</label>
      <select id="audioVoice" style="${fieldStyle()}"></select>

      <label for="audioEmotion">Emotion</label>

      <select id="audioEmotion" style="${fieldStyle()}">
        ${[
          "neutral", "angry", "funny", "sad", "fearful",
          "excited", "romantic", "professional", "calm"
        ].map(emotion => `
          <option value="${emotion}">
            ${emotion[0].toUpperCase() + emotion.slice(1)}
          </option>
        `).join("")}
      </select>

      <label for="audioIntensity">Emotion intensity</label>
      <input id="audioIntensity" type="range"
        min="1" max="10" value="5" style="width:100%">

      <label for="audioSpeed">Speaking speed</label>
      <input id="audioSpeed" type="range"
        min="0.6" max="1.5" step="0.1" value="1"
        style="width:100%">

      <label for="audioPitch">Voice pitch</label>
      <input id="audioPitch" type="range"
        min="0.5" max="1.8" step="0.1" value="1"
        style="width:100%">

      <button id="previewAudio"
        type="button"
        style="width:100%;padding:13px;margin-top:15px;
        background:#9c82ff;border:0;border-radius:8px;
        color:#111;font-weight:bold">
        ▶ Preview voice
      </button>

      <button id="stopAudio"
        type="button"
        style="width:100%;padding:13px;margin-top:8px;
        background:#292f40;border:0;border-radius:8px;color:white">
        ■ Stop voice
      </button>

      <label for="narrationFile"
        style="display:block;margin-top:18px">
        Narration audio file (optional)
      </label>

      <input id="narrationFile"
        type="file"
        accept="audio/*"
        style="${fieldStyle()}">

      <p id="audioFileStatus"
        style="color:#aaa;font-size:13px">
        No narration file selected.
      </p>

      <p id="audioStatus"
        style="color:#aaa;margin-top:10px">
        Loading available device voices...
      </p>

    </div>

    <button id="continueScenes"
      type="button"
      style="width:100%;padding:15px;margin-top:20px;
      background:#62d6a5;color:#111;border:0;
      border-radius:9px;font-weight:bold">
      Continue to visual production →
    </button>

    <div id="sceneStatus" style="margin-top:22px;color:#aaa"></div>

    <div id="sceneOutput"></div>

    <button id="copyDraft"
      type="button"
      style="width:100%;padding:13px;margin-top:20px;
      background:#292f40;color:white;border:0;border-radius:8px">
      Copy complete video plan
    </button>
  `;

  $("#planText", output).textContent =
    JSON.stringify(project.animationPlan, null, 2);

  $("#audioText", output).value =
    project.script ||
    project.animationPlan?.script ||
    project.topic;

  setupVoiceStudio(output);

  $("#narrationFile", output).addEventListener("change", event => {
    const file = event.target.files?.[0];

    $("#audioFileStatus", output).textContent = file
      ? `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`
      : "No narration file selected.";
  });

  $("#continueScenes", output).onclick = () => {
    generateScenes(project, output);
  };

  $("#copyDraft", output).onclick = async () => {
    const plan = {
      videoPlan: project.animationPlan,
      visualStyle: project.visualStyle,
      visualScenes: project.scenes || null
    };

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(plan, null, 2)
      );

      alert("Complete video plan copied!");

    } catch {
      alert("Clipboard unavailable on this browser.");
    }
  };

  if (project.scenes) {
    renderStoryboard(project, output);
  }
}

/* ==========================================
   DEVICE VOICE ENGINE
   ========================================== */

function setupVoiceStudio(container) {
  const engine = window.speechSynthesis;

  const voiceSelect = $("#audioVoice", container);
  const textInput = $("#audioText", container);
  const status = $("#audioStatus", container);

  if (!engine) {
    status.textContent =
      "Speech synthesis is unavailable on this device.";
    return;
  }

  function loadVoices() {
    const voices = engine.getVoices();

    voiceSelect.innerHTML = "";

    voices.forEach((voice, index) => {
      const option = document.createElement("option");

      option.value = index;
      option.textContent = `${voice.name} (${voice.lang})`;

      voiceSelect.appendChild(option);
    });

    status.textContent = voices.length
      ? `${voices.length} device voices available. Preview only.`
      : "Waiting for device voices...";
  }

  loadVoices();

  engine.addEventListener?.("voiceschanged", loadVoices);

  $("#previewAudio", container).onclick = () => {
    const text = textInput.value.trim();

    if (!text) {
      status.textContent = "Enter narration first.";
      return;
    }

    const voices = engine.getVoices();

    engine.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const voice = voices[Number(voiceSelect.value)];

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    const emotion = $("#audioEmotion", container).value;

    const intensity =
      Number($("#audioIntensity", container).value) / 10;

    
const speed = Number($("#audioSpeed", container).value);
    const pitch = Number($("#audioPitch", container).value);

    utterance.rate = speed;
    utterance.pitch = pitch;

    if (emotion === "excited" || emotion === "funny") {
      utterance.rate = Math.min(1.5, speed + intensity * 0.15);
    } else if (emotion === "calm" || emotion === "sad") {
      utterance.rate = Math.max(0.6, speed - intensity * 0.12);
    }

    utterance.onstart = () => {
      status.textContent = "Voice preview playing...";
    };
    utterance.onend = () => {
      status.textContent = "Voice preview finished.";
    };
    utterance.onerror = () => {
      status.textContent = "Voice preview failed.";
    };

    engine.speak(utterance);
  };

  $("#stopAudio", container).onclick = () => {
    engine.cancel();
    status.textContent = "Voice stopped.";
  };
}

/* ==========================================
   VISUAL SCENE GENERATION
   ========================================== */

async function generateScenes(project, output) {
  const button = $("#continueScenes", output);
  const status = $("#sceneStatus", output);
  const sceneOutput = $("#sceneOutput", output);

  if (button.disabled) return;

  button.disabled = true;
  button.textContent = "Generating scenes...";
  status.textContent = "Preparing visual scenes...";

  try {
    const result = await callWorker({
      task: "generate_scenes",
      animationPlan: project.animationPlan,
      language: project.language || "English",
      format: project.format,
      duration: project.videoDuration || "30 seconds",
      visualStyle: project.visualStyle || "Mixed visual style",
      productionMode: project.productionMode || "both"
    });

    const data = result.result || result;

    project.scenes =
      data.scenes ||
      data.storyboard ||
      data;

    project.status = "Scenes generated";

    saveProjects();
    updateStats();
    renderStoryboard(project, output);

    status.textContent = "Your visual scenes are ready.";

  } catch (error) {
    status.textContent = error.message;

  } finally {
    button.disabled = false;
    button.textContent = "↻ Retry / Generate visual scenes";
  }
}

/* ==========================================
   STORYBOARD DISPLAY
   ========================================== */

function renderStoryboard(project, output) {
  const host = $("#sceneOutput", output);
  if (!host) return;

  let scenes = project.scenes;

  if (!Array.isArray(scenes)) {
    scenes = scenes?.scenes ||
             scenes?.storyboard ||
             [];
  }

  if (!scenes.length) {
    host.innerHTML =
      "<p>No scene descriptions were returned. Try generating scenes again.</p>";
    return;
  }

  host.innerHTML = `
    <h2 style="margin:20px 0">YOUR STORYBOARD</h2>
    ${scenes.map((scene, index) => `
      <div style="
        background:#191d2a;
        border:1px solid #292f40;
        padding:16px;
        border-radius:12px;
        margin:12px 0;
      ">
        <h3>Scene ${index + 1}</h3>
        <p style="margin-top:8px;line-height:1.6">
          ${escapeHTML(
            scene.description ||
            scene.visual ||
            scene.prompt ||
            scene.narration ||
            JSON.stringify(scene)
          )}
        </p>
      </div>
    `).join("")}
  `;
}

</script>
   
