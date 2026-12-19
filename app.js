alert("VIRALMATE JavaScript loaded!");
let selectedFormat = "Shorts";

const niche = document.getElementById("niche");
const customNiche = document.getElementById("customNiche");
const topic = document.getElementById("topic");
const generateBtn = document.getElementById("generateBtn");
const projectsArea = document.getElementById("projects");

const WORKER_URL =
  "https://ai-video-engine.contourproduction13.workers.dev";

let projects = [];

try {
  projects = JSON.parse(localStorage.getItem("aivideo_projects")) || [];
} catch (error) {
  projects = [];
}

const languages = [
  "English", "Hindi", "Nepali", "Bhutia", "Bengali",
  "Spanish", "French", "German", "Portuguese", "Italian",
  "Arabic", "Urdu", "Chinese", "Japanese", "Korean",
  "Russian", "Turkish", "Indonesian", "Thai", "Vietnamese",
  "Tamil", "Telugu", "Marathi", "Punjabi", "Gujarati",
  "Malayalam", "Kannada", "Odia", "Swahili", "Dutch",
  "Polish", "Other"
];

function saveProjects() {
  localStorage.setItem("aivideo_projects", JSON.stringify(projects));
}

function updateStats() {
  document.getElementById("projectCount").textContent = projects.length;
  document.getElementById("videoCount").textContent = projects.length;
}

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderProjects() {
  if (!projects.length) {
    projectsArea.innerHTML = `
      <div class="empty">
        <div class="empty-icon">▤</div>
        <p>No projects yet</p>
        <small>Your video projects will appear here.</small>
      </div>`;
    updateStats();
    return;
  }

  projectsArea.innerHTML = projects.map((project, index) => `
    <div class="project-item">
      <h3>${escapeHTML(project.topic)}</h3>
      <p>${escapeHTML(project.niche)} · ${escapeHTML(project.format)}</p>
      <p>Created: ${escapeHTML(project.date)}</p>
      <button onclick="viewProject(${index})"
        style="margin-top:12px;padding:9px 14px;border:0;
        border-radius:7px;background:#9c82ff;color:#111;">
        Open workspace
      </button>
      <button onclick="deleteProject(${index})"
        style="margin-top:12px;margin-left:6px;padding:9px 14px;
        border:1px solid #45465b;border-radius:7px;
        background:transparent;color:white;">
        Delete
      </button>
    </div>
  `).join("");

  updateStats();
}

document.querySelectorAll(".format").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".format").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    selectedFormat = button.dataset.format;
  });
});

generateBtn.addEventListener("click", () => {
  alert("Generate button is connected!");
  const selectedNiche = customNiche.value.trim() || niche.value;
  const selectedTopic = topic.value.trim();

  if (!selectedTopic) {
    alert("Please enter a video topic first.");
    topic.focus();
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
    script: ""
  });

  saveProjects();
  renderProjects();

  topic.value = "";
  customNiche.value = "";

  alert("Project created! Open it to build your video.");
});

// Automatically select visual style based on the script.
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

  let cartoonScore = 0;
  let realisticScore = 0;

  cartoonWords.forEach(word => {
    if (content.includes(word)) cartoonScore++;
  });

  realisticWords.forEach(word => {
    if (content.includes(word)) realisticScore++;
  });

  if (cartoonScore > realisticScore) {
    return "Animated cartoon style";
  }

  if (realisticScore > cartoonScore) {
    return "Realistic cinematic style";
  }

  return "Mixed visual style — choose scene by scene";
}

function fieldStyle() {
  return `
    width:100%;box-sizing:border-box;padding:13px;
    margin:8px 0 18px;background:#10121b;color:white;
    border:1px solid #45465b;border-radius:8px;
    font-size:15px;
  `;
}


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
  } catch (error) {
    throw new Error("The AI server returned an unreadable response. Please try again.");
  }

  const errorMessage = String(
    result.error ||
    result.message ||
    result.details ||
    ""
  );

  const isQuotaError =
    response.status === 429 ||
    /quota exceeded|RESOURCE_EXHAUSTED|free_tier_requests|rate limit/i.test(errorMessage);

  if (isQuotaError) {
    const quotaError = new Error(
      "Google's free daily AI quota has been reached. Your saved script is safe. Please try again after the quota resets."
    );

    quotaError.isQuota = true;
    throw quotaError;
  }

  if (!response.ok || !result.success) {
    throw new Error(
      errorMessage || "AI generation failed. Please try again."
    );
  }

  return result;
    }

function viewProject(index) {
  const project = projects[index];

  const oldWorkspace = document.getElementById("creatorWorkspace");
  if (oldWorkspace) oldWorkspace.remove();

  const workspace = document.createElement("div");
  workspace.id = "creatorWorkspace";

  workspace.style.cssText = `
    position:fixed;inset:0;z-index:9999;
    background:#10121b;color:white;overflow-y:auto;
    padding:22px 16px 50px;font-family:Arial,sans-serif;
  `;

  workspace.innerHTML = `
    <div style="max-width:750px;margin:auto;">

      <button id="closeWorkspace"
        style="padding:10px 15px;border:1px solid #45465b;
        background:transparent;color:white;border-radius:8px;">
        ← Back to projects
      </button>

      <p style="color:#a995ff;margin-top:25px;font-size:12px;">
        INTERNATIONAL CREATOR STUDIO
      </p>

      <h1 style="margin:8px 0;">${escapeHTML(project.topic)}</h1>

      <p style="color:#aaa;">
        ${escapeHTML(project.niche)} · ${escapeHTML(project.format)}
      </p>

      <div style="background:#1b1d2a;padding:18px;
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

        <label>Video production mode</label>
        <select id="productionMode" style="${fieldStyle()}">
          <option value="both">Both modes — recommended</option>
          <option value="ai">AI-generated video clips</option>
          <option value="images">Images to video</option>
        </select>

        <label>Video duration</label>
        <select id="videoDuration" style="${fieldStyle()}">
          <option value="30 seconds">30 seconds</option>
          <option value="60 seconds">60 seconds</option>
          <option value="3 minutes">3 minutes</option>
          <option value="5 minutes">5 minutes</option>
          <option value="10 minutes">10 minutes</option>
          <option value="15 minutes">15 minutes</option>
          <option value="20 minutes">20 minutes</option>
        </select>

        <label>Target country or audience</label>
        <input id="projectCountry"
          value="${escapeHTML(project.country || "")}"
          placeholder="Example: Nepal, Brazil, worldwide"
          style="${fieldStyle()}">

        <label>Writing style</label>
        <select id="projectStyle" style="${fieldStyle()}">
          ${[
            "Storytelling", "Documentary", "Educational",
            "Entertainment", "Professional", "Motivational",
            "Comedy", "News reporting", "Cinematic"
          ].map(style => `
            <option value="${escapeHTML(style)}"
              ${project.style === style ? "selected" : ""}>
              ${escapeHTML(style)}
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
        style="background:#1b1d2a;padding:18px;
        border-radius:14px;margin-top:22px;line-height:1.7;">
        <h2>Your video workspace</h2>
        <p style="color:#aaa;">
          Your AI will create the script and visual scenes automatically.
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
    async () => {
      const button = document.getElementById("generateScript");
      const output = document.getElementById("scriptOutput");

      const language =
        document.getElementById("projectLanguage").value;

      const country =
        document.getElementById("projectCountry").value.trim();

      const style =
        document.getElementById("projectStyle").value;

      const productionMode =
        document.getElementById("productionMode").value;

      const videoDuration =
        document.getElementById("videoDuration").value;

      button.disabled = true;
      button.textContent = "Creating script and visual scenes...";

      output.textContent =
        "Step 1 of 2: Creating your AI video script...";

      try {
        // STEP 1: Generate the video plan.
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

        // Automatically choose the visual style.
        const visualStyle = chooseVisualStyle(generated, project);

        project.visualStyle = visualStyle;
        project.status = "Script created — creating visual scenes";

        saveProjects();

        output.innerHTML = `
          <h2>YOUR AI VIDEO PLAN</h2>
          <p style="color:#62d9df;">
            <strong>Automatic visual style:</strong>
            ${escapeHTML(visualStyle)}
          </p>

          <pre id="planText" style="
            white-space:pre-wrap;overflow-wrap:anywhere;
            font-family:Arial,sans-serif;line-height:1.7;
            color:white;"></pre>

          <h2 id="sceneHeading" style="margin-top:28px;">
            VISUAL SCENES
          </h2>

          <p id="sceneStatus" style="color:#aaa;">
            Step 2 of 2: Preparing your visual scenes...
          </p>

          <div id="sceneOutput"></div>

          <button id="copyDraft"
            style="padding:12px 16px;margin-top:18px;
            background:#9c82ff;border:0;border-radius:8px;
            color:#111;font-weight:bold;">
            Copy complete video plan
          </button>
        `;

        document.getElementById("planText").textContent =
          JSON.stringify(generated, null, 2);

        // STEP 2: Generate scenes automatically.
        const sceneStatus =
          document.getElementById("sceneStatus");

        const sceneOutput =
          document.getElementById("sceneOutput");

        try {
          const sceneResult = await callWorker({
            task: "generate_scenes",
            animationPlan: project.animationPlan,
            language: project.language,
            format: project.format,
            duration: project.videoDuration,
            visualStyle: project.visualStyle,
            productionMode: project.productionMode
          });

          project.scenes =
            sceneResult.result || sceneResult;

          project.status = "Script and visual scenes created";
          saveProjects();

          sceneStatus.textContent =
            "Your visual scenes are ready!";

          sceneStatus.style.color = "#62d6a5";

          sceneOutput.innerHTML = `
            <pre style="
              white-space:pre-wrap;overflow-wrap:anywhere;
              font-family:Arial,sans-serif;line-height:1.7;
              color:white;"></pre>
          `;

          sceneOutput.querySelector("pre").textContent =
            JSON.stringify(project.scenes, null, 2);
          
// VIRALMATE AI — STORYBOARD AND VIDEO PREVIEW ENGINE

const sceneData = project.scenes;
const sceneList = Array.isArray(sceneData.scenes)
  ? sceneData.scenes
  : [];

const storyboard = document.createElement("div");

storyboard.style.cssText = `
  margin-top:25px;
  display:grid;
  gap:14px;
`;

storyboard.innerHTML = `
  <h2>🎬 Your visual storyboard</h2>
  <p style="color:#aaa;">
    ${sceneList.length} scenes · ${escapeHTML(project.visualStyle || "AI visual style")}
  </p>

  <div id="storyCards"></div>

  <h2 style="margin-top:25px;">Video preview</h2>

  <canvas id="videoCanvas"
    width="720" height="1280"
    style="width:100%;border-radius:12px;
    background:#171a28;display:block;">
  </canvas>

  <p id="videoStatus" style="color:#aaa;">
    Ready to preview your video.
  </p>

  <button id="previewVideo"
    style="width:100%;padding:14px;margin-top:10px;
    background:#9c82ff;color:#111;border:0;
    border-radius:9px;font-weight:bold;">
    ▶ Preview animated video
  </button>

  <button id="exportVideo"
    style="width:100%;padding:14px;margin-top:10px;
    background:#62d6a5;color:#111;border:0;
    border-radius:9px;font-weight:bold;">
    ↓ Export silent video (WebM)
  </button>
`;

sceneOutput.appendChild(storyboard);

const cards = storyboard.querySelector("#storyCards");

if (!sceneList.length) {
  cards.textContent = "No scene list was found in the AI response.";
} else {
  cards.innerHTML = sceneList.map((scene, index) => `
    <div style="
      padding:15px;margin:12px 0;
      border:1px solid #45465b;
      border-radius:12px;
      background:linear-gradient(135deg,#28233d,#172b3b);
    ">
      <div style="color:#62d9df;font-weight:bold;">
        SCENE ${index + 1}
        · ${Number(scene.duration_seconds) || 5} seconds
      </div>

      <h3>${escapeHTML(
        scene.visual_description ||
        scene.visualDescription ||
        scene.background ||
        "Visual scene"
      )}</h3>

      <p style="color:#c5c5d2;">
        <strong>Movement:</strong>
        ${escapeHTML(scene.movement || scene.character_movement || "")}
      </p>

      <p style="color:#aaa;">
        <strong>Camera:</strong>
        ${escapeHTML(scene.camera || "")}
      </p>

      <p style="color:#aaa;">
        <strong>Narration:</strong>
        ${escapeHTML(scene.narration || "")}
      </p>
    </div>
  `).join("");
}

const canvas = storyboard.querySelector("#videoCanvas");
const ctx = canvas.getContext("2d");
const status = storyboard.querySelector("#videoStatus");
const previewButton = storyboard.querySelector("#previewVideo");
const exportButton = storyboard.querySelector("#exportVideo");

let animationFrame = null;

const durations = sceneList.map(scene =>
  Math.max(2, Number(scene.duration_seconds) || 5)
);

const totalDuration = durations.reduce((a, b) => a + b, 0);

function wrapCanvasText(text, x, y, maxWidth, lineHeight) {
  const words = String(text || "").split(/\s+/);
  let line = "";

  for (const word of words) {
    const test = line ? line + " " + word : word;

    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }

  if (line) ctx.fillText(line, x, y);
}

function drawVideoFrame(elapsed) {
  let sceneIndex = 0;
  let sceneStart = 0;

  for (let i = 0; i < durations.length; i++) {
    if (elapsed < sceneStart + durations[i]) {
      sceneIndex = i;
      break;
    }
    sceneStart += durations[i];
  }

  const scene = sceneList[sceneIndex];
  if (!scene) return;

  const localTime = elapsed - sceneStart;
  const motion = Math.sin(localTime * 2.5);
  const bob = Math.sin(localTime * 3) * 9;

  const description =
    scene.visual_description ||
    scene.visualDescription ||
    scene.background ||
    "A beautiful animated world";

  const movement =
    scene.movement ||
    scene.character_movement ||
    "";

  const narration = scene.narration || "";

  const words = (description + " " + movement).toLowerCase();

  const palettes = [
    ["#182b55", "#8b5bb5"],
    ["#164d69", "#53a6a0"],
    ["#633b73", "#d47b82"],
    ["#173d57", "#6b8db5"],
    ["#653f38", "#d39b68"]
  ];

  const palette = palettes[sceneIndex % palettes.length];

  const gradient = ctx.createLinearGradient(0, 0, 720, 1280);
  gradient.addColorStop(0, palette[0]);
  gradient.addColorStop(1, palette[1]);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 720, 1280);

  // Sun or moon
  ctx.beginPath();
  ctx.arc(570, 260, 76, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,238,180,0.85)";
  ctx.fill();

  // Floating clouds
  for (let i = 0; i < 4; i++) {
    const x = ((i * 220 + elapsed * 12) % 950) - 100;
    const y = 180 + i * 90;

    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.arc(x, y, 35, 0, Math.PI * 2);
    ctx.arc(x + 35, y - 15, 45, 0, Math.PI * 2);
    ctx.arc(x + 75, y, 35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills
  ctx.fillStyle = "rgba(15,35,65,0.55)";
  ctx.beginPath();
  ctx.moveTo(0, 690);
  ctx.quadraticCurveTo(180, 480, 360, 690);
  ctx.quadraticCurveTo(550, 470, 720, 690);
  ctx.lineTo(720, 1050);
  ctx.lineTo(0, 1050);
  ctx.fill();

  // Ground
  ctx.fillStyle = "#172d3b";
  ctx.fillRect(0, 930, 720, 350);

  // Small scenery objects
  if (
    words.includes("city") ||
    words.includes("building") ||
    words.includes("street") ||
    words.includes("town")
  ) {
    for (let i = 0; i < 6; i++) {
      const x = i * 125;

      ctx.fillStyle = "#263b59";
      ctx.fillRect(x, 640 + (i % 3) * 65, 100, 300);

      ctx.fillStyle = "#f8d58b";

      for (let j = 0; j < 4; j++) {
        ctx.fillRect(x + 18, 675 + j * 55 + (i % 3) * 65, 18, 25);
        ctx.fillRect(x + 58, 675 + j * 55 + (i % 3) * 65, 18, 25);
      }
    }
  }

  if (
    words.includes("forest") ||
    words.includes("tree") ||
    words.includes("nature")
  ) {
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 150;

      ctx.fillStyle = "#49362d";
      ctx.fillRect(x, 720, 25, 230);

      ctx.fillStyle = "#23775a";
      ctx.beginPath();
      ctx.arc(x + 12, 700, 75, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cartoon character
  const characterX = 360 + motion * 13;
  const characterY = 810 + bob;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(characterX, 1025, 115, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = "#25243d";
  ctx.lineWidth = 30;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(characterX - 35, characterY + 100);
  ctx.lineTo(characterX - 45 + motion * 8, 1010);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(characterX + 35, characterY + 100);
  ctx.lineTo(characterX + 45 - motion * 8, 1010);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = "#f4e5d2";
  ctx.beginPath();
  ctx.ellipse(characterX - 55, 1015, 35, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(characterX + 55, 1015, 35, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.strokeStyle = "#f2b58e";
  ctx.lineWidth = 27;

  ctx.beginPath();
  ctx.moveTo(characterX - 65, characterY + 5);
  ctx.lineTo(characterX - 110, characterY + 100 + motion * 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(characterX + 65, characterY + 5);
  ctx.lineTo(characterX + 110, characterY + 100 - motion * 12);
  ctx.stroke();

  // Body
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath();
  ctx.ellipse(
    characterX,
    characterY + 45,
    83,
    110,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Neck
  ctx.fillStyle = "#f2b58e";
  ctx.fillRect(characterX - 23, characterY - 85, 46, 45);

  // Head
  ctx.fillStyle = "#f2b58e";
  ctx.beginPath();
  ctx.arc(characterX, characterY - 125, 75, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#30243a";
  ctx.beginPath();
  ctx.arc(characterX, characterY - 155, 72, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(characterX - 42, characterY - 174, 35, 32, -0.4, 0, Math.PI * 2);
  ctx.ellipse(characterX + 35, characterY - 175, 35, 32, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#29243b";

  ctx.beginPath();
  ctx.arc(characterX - 26, characterY - 125, 7, 0, Math.PI * 2);
  ctx.arc(characterX + 26, characterY - 125, 7, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = "#8a3946";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(characterX, characterY - 110, 20, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Scene-specific floating symbols
  const symbol = words.includes("money") || words.includes("business")
    ? "$"
    : words.includes("heart") || words.includes("love")
    ? "♥"
    : words.includes("space") || words.includes("planet")
    ? "✦"
    : words.includes("food") || words.includes("eat")
    ? "★"
    : "✧";

  ctx.font = "bold 65px Arial";
  ctx.fillStyle = "#fff2a8";
  ctx.textAlign = "center";
  ctx.fillText(symbol, 160, 570 + Math.sin(elapsed * 3) * 15);
  ctx.fillText(symbol, 560, 690 + Math.cos(elapsed * 2) * 15);

  // Brand
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(25, 35, 300, 65);

  ctx.font = "bold 30px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.fillText("VIRALMATE AI", 45, 78);

  // Scene label
  ctx.textAlign = "center";
  ctx.font = "bold 27px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(
    "SCENE " + (sceneIndex + 1),
    360,
    175
  );

  // Subtitle panel
  ctx.fillStyle = "rgba(0,0,0,0.78)";
  ctx.fillRect(25, 1080, 670, 155);

  ctx.font = "bold 28px Arial";
  ctx.fillStyle = "#ffffff";

  wrapCanvasText(
    narration || description,
    360,
    1130,
    600,
    37
  );

  // Progress bar
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(25, 1250, 670, 9);

  ctx.fillStyle = "#65e6dc";
  ctx.fillRect(
    25,
    1250,
    670 * Math.min(1, elapsed / totalDuration),
    9
  );
                                        }
    


function runPreview(recording) {
  if (!sceneList.length) {
    alert("No visual scenes are available.");
    return;
  }

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  let recorder = null;
  let chunks = [];

  if (recording) {
    if (!window.MediaRecorder || !canvas.captureStream) {
      alert("Video recording is not supported by this browser.");
      return;
    }

    const stream = canvas.captureStream(30);

    let mimeType = "video/webm";

    if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
      mimeType = "video/webm;codecs=vp9";
    } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
      mimeType = "video/webm;codecs=vp8";
    }

    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch (error) {
      alert("Your browser could not start video recording.");
      return;
    }

    recorder.ondataavailable = event => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "viralmate-video.webm";
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 10000);

      status.textContent = "Video export finished.";
      exportButton.disabled = false;
    };

    recorder.start();
  }

  const startTime = performance.now();

  previewButton.disabled = true;
  exportButton.disabled = true;

  status.textContent = recording
    ? "Recording your video..."
    : "Playing video preview...";

  function frame(now) {
    const elapsed = (now - startTime) / 1000;

    drawVideoFrame(Math.min(elapsed, totalDuration));

    if (elapsed < totalDuration) {
      animationFrame = requestAnimationFrame(frame);
    } else {
      animationFrame = null;

      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      }

      previewButton.disabled = false;

      if (!recording) {
        exportButton.disabled = false;
        status.textContent = "Preview finished.";
      }
    }
  }

  animationFrame = requestAnimationFrame(frame);
}

drawVideoFrame(0);

previewButton.onclick = () => runPreview(false);

exportButton.onclick = () => runPreview(true);
        

        } catch (sceneError) {
  sceneStatus.textContent =
    "Your script is safe, but visual scene generation failed: " +
    sceneError.message;

  sceneStatus.style.color = "#ffadad";

  const retryButton = document.createElement("button");

  retryButton.textContent = "↻ Retry Visual Scenes";

  retryButton.style.cssText = `
    width:100%;
    padding:15px;
    margin-top:15px;
    background:#62d6a5;
    color:#111;
    border:0;
    border-radius:9px;
    font-weight:bold;
  `;

  sceneOutput.appendChild(retryButton);

  retryButton.onclick = async () => {
    retryButton.disabled = true;
    retryButton.textContent = "Retrying visual scenes...";

    sceneStatus.textContent = "Retrying scene generation. Your script is unchanged.";

    try {
      const retryResult = await callWorker({
        task: "generate_scenes",
        animationPlan: project.animationPlan,
        language: project.language,
        format: project.format,
        duration: project.videoDuration,
        visualStyle: project.visualStyle,
        productionMode: project.productionMode
      });

      project.scenes = retryResult.result || retryResult;

      project.status = "Script and visual scenes created";

      saveProjects();

      sceneStatus.textContent =
        "Visual scenes generated successfully!";

      sceneStatus.style.color = "#62d6a5";

      retryButton.textContent = "Scenes ready!";

      retryButton.remove();

      sceneOutput.innerHTML = `
        <pre style="
          white-space:pre-wrap;
          overflow-wrap:anywhere;
          font-family:Arial,sans-serif;
          line-height:1.7;
          color:white;
        "></pre>
      `;

      sceneOutput.querySelector("pre").textContent =
        JSON.stringify(project.scenes, null, 2);

        } catch (retryError) {
      sceneStatus.textContent = retryError.message;
      sceneStatus.style.color = "#ffadad";

      if (retryError.isQuota) {
        retryButton.disabled = true;
        retryButton.textContent = "Daily AI quota reached";
      } else {
        retryButton.disabled = false;
        retryButton.textContent = "↻ Try Again";
      }
    }
  };
}

document.getElementById("copyDraft").onclick =
  async () => {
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
              alert("Please select and copy the plan manually.");
            }
          };

      } catch (error) {
        output.innerHTML = "<h3>Generation failed</h3><p></p>";
        output.querySelector("p").textContent = error.message;
      } finally {
        button.disabled = false;
        button.textContent = "✦ Build complete video plan";
      }
    };
}

function deleteProject(index) {
  if (confirm("Delete this project?")) {
    projects.splice(index, 1);
    saveProjects();
    renderProjects();
  }
}

renderProjects();

/* VIRALMATE AI - AUDIO ENGINE V1 */

const audioMode = document.getElementById("audioMode");
const audioVoice = document.getElementById("audioVoice");
const audioText = document.getElementById("audioText");
const previewAudioBtn = document.getElementById("previewAudioBtn");
const stopAudioBtn = document.getElementById("stopAudioBtn");
const audioStatus = document.getElementById("audioStatus");

const audioEngine = window.speechSynthesis;

let availableAudioVoices = [];

function loadAudioVoices() {
  availableAudioVoices = audioEngine.getVoices();

  audioVoice.innerHTML = "";

  if (!availableAudioVoices.length) {
    audioVoice.innerHTML =
      '<option value="">No voices available</option>';
    audioStatus.textContent = "Waiting for device voices...";
    return;
  }

  availableAudioVoices.forEach((voice, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent =
      voice.name + " (" + voice.lang + ")";

    audioVoice.appendChild(option);
  });

  audioStatus.textContent =
    availableAudioVoices.length + " voices available";
}

if ("speechSynthesis" in window) {
  loadAudioVoices();

  audioEngine.onvoiceschanged = loadAudioVoices;
} else {
  audioStatus.textContent =
    "Speech synthesis is not supported on this device.";
}

previewAudioBtn.onclick = () => {
  const text = audioText.value.trim();

  if (!text) {
    audioStatus.textContent = "Enter narration first.";
    return;
  }

  if (!availableAudioVoices.length) {
    audioStatus.textContent = "No device voices available.";
    return;
  }

  audioEngine.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  const selectedVoice =
    availableAudioVoices[Number(audioVoice.value)];

  if (selectedVoice) {
    speech.voice = selectedVoice;
    speech.lang = selectedVoice.lang;
  }

  speech.rate = 1;
  speech.pitch = 1;

  speech.onstart = () => {
    audioStatus.textContent = "Playing audio...";
  };

  speech.onend = () => {
    audioStatus.textContent = "Audio preview completed.";
  };

  speech.onerror = (event) => {
    audioStatus.textContent =
      "Audio error: " + event.error;
  };

  audioEngine.speak(speech);
};

stopAudioBtn.onclick = () => {
  audioEngine.cancel();
  audioStatus.textContent = "Audio stopped.";
};

audioMode.onchange = () => {
  audioEngine.cancel();

  audioStatus.textContent =
    audioMode.value === "characters"
      ? "Character voice mode selected."
      : "Narrator voice mode selected.";
};

