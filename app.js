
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

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || "AI generation failed.");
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

        } catch (sceneError) {
          sceneStatus.textContent =
            "Script created, but scene generation failed: " +
            sceneError.message;

          sceneStatus.style.color = "#ffadad";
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
