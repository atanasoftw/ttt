let currentEnv = "dev";
let currentPipeEnv = "dev";
let currentPipelineEnv = "dev";

/* ---------- PROJECT TEMPLATE ---------- */
const projectTemplate = {
  prefix: "DSK",
  appName: "",

  securityGroups: {
    dev: "",
    test: "",
    prod: ""
  },

  dynamics365: {
    dev: true,
    test: false,
    prod: true
  },

  groupMappings: []
};

/* ---------- MAIN DATA ---------- */
const data = {
  environments: {
    dev: { details: {}, teams: [] },
    test: { details: {}, teams: [] },
    prod: { details: {}, teams: [] }
  },
  pipelineEnvironments: { dev: [], test: [], prod: [] },
  pipelines: { dev: [], test: [], prod: [] }
};

/* ---------- MAIN TABS ---------- */
function showMainTab(id, el) {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  el.classList.add("active");
}

/* ---------- TEMPLATE → ENV GENERATOR ---------- */
function generateEnvironmentsFromTemplate() {

  if (!projectTemplate.appName) {
    alert("Please enter App Name in the Project Template.");
    return;
  }

  ["dev", "test", "prod"].forEach(env => {

    data.environments[env] = {
      details: {
        name: `${projectTemplate.prefix}-${projectTemplate.appName}-${env}`,
        managed: "Yes",
        group: "",
        region: "",
        type: env === "prod" ? "Production" : "Sandbox",
        purpose: "",
        preview: "No",
        payg: "No",
        secGroup: projectTemplate.securityGroups[env],
        url: `${projectTemplate.prefix}-${projectTemplate.appName}-${env}.crm4.dynamics.com`,
        d365: projectTemplate.dynamics365[env] ? "Yes" : "No",
        demoApps: "None"
      },
      teams: projectTemplate.groupMappings
        .filter(m => m.env === env)
        .map(m => ({
          group: m.group,
          roles: m.role,
          desc: m.desc
        }))
    };
  });

  alert("Dev / Test / Prod environments generated from template.");

  currentEnv = "dev";
  loadEnvironmentData();
  renderTeams();
}

/* ---------- ENV SUB‑TABS ---------- */
function switchEnvironment(env, el) {
  saveEnvironmentData();
  currentEnv = env;

  document.querySelectorAll("#env .sub-tab")
    .forEach(t => t.classList.remove("active"));

  el.classList.add("active");

  loadEnvironmentData();
  renderTeams();
}

/* ---------- ENV FORMS ---------- */
function saveEnvironmentData() {
  Object.assign(data.environments[currentEnv].details, {
    name: envName.value,
    managed: envManaged.value,
    group: envGroup.value,
    region: envRegion.value,
    type: envType.value,
    purpose: envPurpose.value,
    preview: envPreview.value,
    payg: envPayg.value,
    secGroup: envSecGroup.value,
    url: envUrl.value,
    d365: envD365.value,
    demoApps: envDemoApps.value
  });
}

function loadEnvironmentData() {
  const d = data.environments[currentEnv].details;

  envName.value = d.name || "";
  envManaged.value = d.managed || "Yes";
  envGroup.value = d.group || "";
  envRegion.value = d.region || "";
  envType.value = d.type || "";
  envPurpose.value = d.purpose || "";
  envPreview.value = d.preview || "No";
  envPayg.value = d.payg || "No";
  envSecGroup.value = d.secGroup || "";
  envUrl.value = d.url || "";
  envD365.value = d.d365 || "Yes";
  envDemoApps.value = d.demoApps || "None";
}

/* ---------- ENV PROMOTION (OPTIONAL FALLBACK) ---------- */
function promoteEnvironment(from, to) {
  saveEnvironmentData();

  if (!confirm(`Copy ${from.toUpperCase()} environment to ${to.toUpperCase()}?`)) {
    return;
  }

  const cloned = JSON.parse(JSON.stringify(data.environments[from]));
  data.environments[to] = cloned;

  if (currentEnv === to) {
    loadEnvironmentData();
    renderTeams();
  }

  alert(`Environment copied: ${from.toUpperCase()} → ${to.toUpperCase()}`);
}

/* ---------- TEAMS ---------- */
function addTeam() {
  data.environments[currentEnv].teams.push({});
  renderTeams();
}

function removeTeam(i) {
  data.environments[currentEnv].teams.splice(i, 1);
  renderTeams();
}

function renderTeams() {
  teamsContainer.innerHTML = "";

  data.environments[currentEnv].teams.forEach((t, i) => {
    teamsContainer.innerHTML += `
      <div class="team-card form-grid">
        <label>Business unit</label>
        <input value="${t.unit || ""}"
          oninput="data.environments['${currentEnv}'].teams[${i}].unit=this.value">

        <label>Group</label>
        <input value="${t.group || ""}"
          oninput="data.environments['${currentEnv}'].teams[${i}].group=this.value">

        <label>Roles</label>
        <input value="${t.roles || ""}"
          oninput="data.environments['${currentEnv}'].teams[${i}].roles=this.value">

        <button class="remove-btn" onclick="removeTeam(${i})">
          Remove team
        </button>
      </div>
    `;
  });
}

/* ---------- PIPELINE ENVIRONMENTS ---------- */
function switchPipeEnv(env, el) {
  currentPipeEnv = env;

  document.querySelectorAll("#pipe-env .sub-tab")
    .forEach(t => t.classList.remove("active"));

  el.classList.add("active");
  renderPipelineEnv();
}

function addPipelineEnv() {
  data.pipelineEnvironments[currentPipeEnv].push({});
  renderPipelineEnv();
}

function removePipelineEnv(i) {
  data.pipelineEnvironments[currentPipeEnv].splice(i, 1);
  renderPipelineEnv();
}

function renderPipelineEnv() {
  pipeEnvContainer.innerHTML = "";

  data.pipelineEnvironments[currentPipeEnv].forEach((p, i) => {
    pipeEnvContainer.innerHTML += `
      <div class="list-card form-grid">
        <label>Name *</label>
        <input value="${p.name || ""}"
          oninput="data.pipelineEnvironments['${currentPipeEnv}'][${i}].name=this.value">

        <label>Description</label>
        <textarea
          oninput="data.pipelineEnvironments['${currentPipeEnv}'][${i}].desc=this.value">
          ${p.desc || ""}
        </textarea>

        <button class="remove-btn" onclick="removePipelineEnv(${i})">
          Remove
        </button>
      </div>
    `;
  });
}

/* ---------- PIPELINES ---------- */
function switchPipeline(env, el) {
  currentPipelineEnv = env;

  document.querySelectorAll("#pipelines .sub-tab")
    .forEach(t => t.classList.remove("active"));

  el.classList.add("active");
  renderPipelines();
}

function addPipeline() {
  data.pipelines[currentPipelineEnv].push({});
  renderPipelines();
}

function removePipeline(i) {
  data.pipelines[currentPipelineEnv].splice(i, 1);
  renderPipelines();
}

function renderPipelines() {
  pipelinesContainer.innerHTML = "";

  data.pipelines[currentPipelineEnv].forEach((p, i) => {
    pipelinesContainer.innerHTML += `
      <div class="list-card form-grid">
        <label>Name *</label>
        <input value="${p.name || ""}"
          oninput="data.pipelines['${currentPipelineEnv}'][${i}].name=this.value">

        <label>Owner</label>
        <input value="${p.owner || ""}"
          oninput="data.pipelines['${currentPipelineEnv}'][${i}].owner=this.value">

        <button class="remove-btn" onclick="removePipeline(${i})">
          Remove
        </button>
      </div>
    `;
  });
}

/* ---------- PREVIEW ---------- */
function previewData() {
  saveEnvironmentData();
  alert(JSON.stringify({ projectTemplate, data }, null, 2));
}