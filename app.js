
let selectedFormat = "Shorts";

const niche = document.getElementById("niche");
const customNiche = document.getElementById("customNiche");
const topic = document.getElementById("topic");
const generateBtn = document.getElementById("generateBtn");
const projectsArea = document.getElementById("projects");

let projects = [];

try {
  projects = JSON.parse(localStorage.getItem("aivideo_projects")) || [];
} catch (error) {
  projects = [];
}

const languages = [
  "English", "Hindi", "Nepali", "Bengali", "Spanish",
  "French", "German", "Portuguese", "Italian", "Arabic",
  "Urdu", "Chinese", "Japanese", "Korean", "Russian",
  "Turkish", "Indonesian", "Thai", "Vietnamese", "Tamil",
  "Telugu", "Marathi", "Punjabi", "Gujarati", "Malayalam",
  "Kannada", "Odia", "Swahili", "Dutch", "Polish",
  "Other"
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

function viewProject(index) {
  const project = projects[index];

  let oldWorkspace = document.getElementById("creatorWorkspace");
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

        <label>Search and choose language</label>
        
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
            <option ${project.style === style ? "selected" : ""}>
              ${style}
            </option>
          `).join("")}
        </select>

        <button id="generateScript"
          style="width:100%;padding:15px;margin-top:20px;
          background:#9c82ff;color:#111;border:0;
          border-radius:9px;font-weight:bold;">
          ✦ Build video script draft
        </button>
      </div>

      <div id="scriptOutput"
        style="background:#1b1d2a;padding:18px;
        border-radius:14px;margin-top:22px;line-height:1.7;">
        <h2>Your script workspace</h2>
        <p style="color:#aaa;">
          Choose your language, audience and writing style.
          Then build your first script draft.
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(workspace);

  document.getElementById("closeWorkspace").onclick = () => {
    workspace.remove();
    renderProjects();
  };

  
document.getElementById("generateScript").onclick = async () => {
  const button = document.getElementById("generateScript");
  const output = document.getElementById("scriptOutput");

  const language = document.getElementById("projectLanguage").value;
  const country = document.getElementById("projectCountry").value.trim();
  const style = document.getElementById("projectStyle").value;
  const productionMode = document.getElementById("productionMode").value;
  const videoDuration = document.getElementById("videoDuration").value;

  if (!language) {
    alert("Please choose a language.");
    return;
  }

  button.disabled = true;
  button.textContent = "Creating your AI script...";

  output.textContent = "Your AI is building your story. Please wait...";

  try {
    const response = await fetch(
      "https://ai-video-engine.contourproduction13.workers.dev",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          topic: project.topic,
          niche: project.niche,
          format: project.format,
          language: language,
          country: country,
          style: style,
          duration: videoDuration,
          productionMode: productionMode
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "AI generation failed.");
    }

    project.language = language;
    project.country = country;
    project.style = style;
    project.productionMode = productionMode;
    project.videoDuration = videoDuration;
    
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
project.status = "AI script and animation plan created";

saveProjects();

output.innerHTML = `
  <h2>YOUR AI-GENERATED VIDEO PLAN</h2>
  <pre style="white-space:pre-wrap;overflow-wrap:anywhere;
  font-family:Arial,sans-serif;line-height:1.7;color:white;"></pre>
  <button id="copyDraft"
  style="padding:12px 16px;background:#9c82ff;
  border:0;border-radius:8px;color:#111;font-weight:bold;">
  Copy complete video plan
  </button>
  <button id="generateScenes"
  style="padding:12px 16px;margin-top:12px;background:#62d6a5;
  border:0;border-radius:8px;color:#111;font-weight:bold;">
  Generate Visual Scenes
</button>
<div id="sceneOutput" style="margin-top:20px;"></div>
`;

output.querySelector("pre").textContent =
  JSON.stringify(generated, null, 2);

document.getElementById("copyDraft").onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      JSON.stringify(generated, null, 2)
    );
    alert("Complete video plan copied!");
  } catch {
    alert("Please select and copy the plan manually.");
  }
};
  document.getElementById("generateScenes").onclick = async () => {
  const sceneButton = document.getElementById("generateScenes");
  const sceneOutput = document.getElementById("sceneOutput");

  sceneButton.disabled = true;
  sceneButton.textContent = "Creating visual scenes...";

  try {
    const sceneResponse = await fetch(
      "https://ai-video-engine.contourproduction13.workers.dev",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "generate_scenes",
          animationPlan: project.animationPlan,
          language: project.language,
          format: project.format,
          duration: project.videoDuration
        })
      }
    );

    const sceneResult = await sceneResponse.json();

    if (!sceneResponse.ok || !sceneResult.success) {
      throw new Error(sceneResult.error || "Scene generation failed.");
    }

    project.scenes = sceneResult.result || sceneResult;
    project.status = "Visual scenes created";
    saveProjects();

    sceneOutput.innerHTML = `
      <h2>YOUR VISUAL SCENES</h2>
      <pre style="white-space:pre-wrap;overflow-wrap:anywhere;
      font-family:Arial,sans-serif;line-height:1.7;color:white;"></pre>
    `;

    sceneOutput.querySelector("pre").textContent =
      JSON.stringify(project.scenes, null, 2);

  } catch (error) {
    sceneOutput.textContent = "Scene generation failed: " + error.message;
  } finally {
    sceneButton.disabled = false;
    sceneButton.textContent = "Generate Visual Scenes";
  }
};

    

  } catch (error) {
    output.innerHTML = "<h3>Generation failed</h3><p></p>";
    output.querySelector("p").textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "✦ Build video script draft";
  }
};

}

function fieldStyle() {
  return `
    width:100%;box-sizing:border-box;padding:13px;
    margin:8px 0 18px;background:#10121b;color:white;
    border:1px solid #45465b;border-radius:8px;
    font-size:15px;
  `;
}

function deleteProject(index) {
  if (confirm("Delete this project?")) {
    projects.splice(index, 1);
    saveProjects();
    renderProjects();
  }
}

renderProjects();
                       
