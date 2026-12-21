import {
  BAR_CYCLE,
  DOCK_CYCLE,
  OZI_ASSETS,
  TIMING,
  poseForFace,
  reactionFor,
  sizeScale,
  sleepDelayMs,
  walkingDurationMs,
} from "./ozi-model.mjs";

const DEFAULT_SETTINGS = {
  enabled: true,
  alwaysVisible: true,
  quiet: false,
  reduceMotion: false,
  sleepEnabled: true,
  sleepMinutes: 5,
  size: "medium",
  reactionLevel: "normal",
  wallpaper: "dusk",
};

const elements = {
  desktop: document.querySelector("#desktop"),
  ozi: document.querySelector("#ozi"),
  image: document.querySelector("#ozi-image"),
  dialog: document.querySelector("#settings-dialog"),
  toast: document.querySelector("#toast"),
  settingsNote: document.querySelector("#settings-note"),
  appWindow: document.querySelector("#app-window"),
};

let settings = loadSettings();
let reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let routineGeneration = 0;
let routineCancel = null;
let sleepTimer = null;
let toastTimer = null;
let onBar = false;
let sleeping = false;
let busy = false;
let lastPokeAt = 0;
let nextBarVisitAt = Date.now() + TIMING.barVisitMs;
let toastTimeout;

function loadSettings() {
  const raw = localStorage.getItem("d25desk.settings");
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      enabled: saved.enabled !== false,
      alwaysVisible: saved.alwaysVisible !== false,
      quiet: saved.quiet === true,
      reduceMotion: saved.reduceMotion === true,
      sleepEnabled: saved.sleepEnabled !== false,
      sleepMinutes: Number.isFinite(saved.sleepMinutes) ? saved.sleepMinutes : DEFAULT_SETTINGS.sleepMinutes,
      size: ["small", "medium", "large"].includes(saved.size) ? saved.size : DEFAULT_SETTINGS.size,
      reactionLevel: ["low", "normal", "high"].includes(saved.reactionLevel) ? saved.reactionLevel : DEFAULT_SETTINGS.reactionLevel,
      wallpaper: ["dusk", "aurora", "ocean"].includes(saved.wallpaper) ? saved.wallpaper : DEFAULT_SETTINGS.wallpaper,
    };
  } catch (error) {
    console.error("Could not read saved D25Desk settings.", error);
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  try {
    localStorage.setItem("d25desk.settings", JSON.stringify(settings));
    elements.settingsNote.textContent = "";
  } catch (error) {
    console.error("Could not save D25Desk settings.", error);
    elements.settingsNote.textContent = "Settings could not be saved in this browser session.";
  }
}

function ambientMotionEnabled() {
  return !settings.quiet && !settings.reduceMotion && !reducedMotionPreference.matches;
}

function setPose(pose) {
  const asset = OZI_ASSETS[pose] ?? OZI_ASSETS.idle;
  elements.image.src = `./assets/ozi/${asset}`;
  elements.image.alt = `OZI, ${pose === "idle" || pose === "happy" ? "smiling" : pose}`;
  elements.ozi.dataset.pose = pose;
}

function updateOziPosition() {
  const x = onBar ? window.innerWidth - 108 : window.innerWidth / 2 + 218;
  const y = onBar ? 48 : window.innerHeight - 176;
  elements.ozi.style.left = `${Math.max(16, Math.min(x, window.innerWidth - 100))}px`;
  elements.ozi.style.top = `${Math.max(16, y)}px`;
}

function setBusy(next) {
  busy = next;
  elements.ozi.classList.toggle("is-busy", busy);
  elements.ozi.setAttribute("aria-disabled", String(busy));
}

function cancelRoutine() {
  routineGeneration += 1;
  if (routineCancel) {
    routineCancel();
    routineCancel = null;
  }
  elements.ozi.classList.remove("is-walking", "is-hopping", "is-working-out", "is-leaving", "is-arriving");
  elements.ozi.style.setProperty("--walk-offset", "0px");
  setBusy(false);
  return routineGeneration;
}

function waitFor(durationMs, generation) {
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => {
      routineCancel = null;
      resolve(generation === routineGeneration);
    }, durationMs);
    routineCancel = () => {
      window.clearTimeout(timeout);
      routineCancel = null;
      resolve(false);
    };
  });
}

async function playStep(step, generation) {
  if (generation !== routineGeneration) return false;
  switch (step.type) {
    case "rest":
      setPose("idle");
      setBusy(false);
      return waitFor(step.durationMs, generation);
    case "blink":
      setPose("sleeping");
      if (!(await waitFor(step.durationMs, generation))) return false;
      setPose("idle");
      return true;
    case "smile":
      setPose("happy");
      return waitFor(step.durationMs, generation);
    case "hop":
      setPose("happy");
      elements.ozi.style.setProperty("--hop-count", String(step.count));
      elements.ozi.classList.remove("is-hopping");
      void elements.ozi.offsetWidth;
      elements.ozi.classList.add("is-hopping");
      if (!(await waitFor(TIMING.hopMs * step.count, generation))) return false;
      elements.ozi.classList.remove("is-hopping");
      return true;
    case "walk-away": {
      setBusy(true);
      elements.ozi.classList.add("is-walking");
      const offset = onBar ? -120 : -200;
      elements.ozi.style.setProperty("--walk-offset", `${offset}px`);
      return waitFor(walkingDurationMs(offset, sizeScale(settings.size)), generation).then((ok) => {
        if (ok) {
          elements.ozi.classList.remove("is-walking");
          setBusy(false);
        }
        return ok;
      });
    }
    case "walk-home":
      setBusy(true);
      elements.ozi.classList.add("is-walking");
      elements.ozi.style.setProperty("--walk-offset", "0px");
      return waitFor(walkingDurationMs(onBar ? 120 : 200, sizeScale(settings.size)), generation).then((ok) => {
        if (ok) {
          elements.ozi.classList.remove("is-walking");
          setBusy(false);
        }
        return ok;
      });
    case "workout":
      setPose("happy");
      setBusy(true);
      elements.ozi.classList.add("is-working-out");
      return waitFor(step.durationMs, generation).then((ok) => {
        if (ok) {
          elements.ozi.classList.remove("is-working-out");
          setBusy(false);
        }
        return ok;
      });
    case "leave":
      setPose("happy");
      setBusy(true);
      elements.ozi.classList.add("is-leaving");
      return waitFor(TIMING.leaveMs, generation);
    case "travel": {
      onBar = !onBar;
      updateOziPosition();
      elements.ozi.classList.remove("is-leaving");
      elements.ozi.classList.add("is-arriving");
      elements.ozi.style.setProperty("--hop-count", "1");
      elements.ozi.classList.remove("is-hopping");
      void elements.ozi.offsetWidth;
      elements.ozi.classList.add("is-hopping");
      return waitFor(TIMING.appearMs, generation).then((ok) => {
        if (ok) {
          elements.ozi.classList.remove("is-arriving", "is-hopping");
          setBusy(false);
        }
        return ok;
      });
    }
    default:
      return true;
  }
}

async function runRoutine(generation) {
  if (generation !== routineGeneration || sleeping || !settings.enabled || !settings.alwaysVisible || !ambientMotionEnabled()) return;
  const beganOnBar = onBar;
  const tripDue = !beganOnBar && Date.now() >= nextBarVisitAt;
  const steps = beganOnBar ? BAR_CYCLE : DOCK_CYCLE;
  for (const step of steps) {
    if (!(await playStep(step, generation))) return;
  }
  if (beganOnBar) {
    nextBarVisitAt = Date.now() + TIMING.barVisitMs;
    if (!(await playStep({ type: "leave" }, generation))) return;
    if (!(await playStep({ type: "travel" }, generation))) return;
  } else if (tripDue) {
    if (!(await playStep({ type: "leave" }, generation))) return;
    if (!(await playStep({ type: "travel" }, generation))) return;
  }
  if (generation === routineGeneration) void runRoutine(generation);
}

function startRoutine({ greet = false } = {}) {
  if (!settings.enabled || !settings.alwaysVisible || sleeping || !ambientMotionEnabled()) return;
  const generation = cancelRoutine();
  if (greet) {
    setPose("surprised");
    setBusy(true);
    void waitFor(1500, generation).then((ok) => {
      if (!ok) return;
      setPose("idle");
      setBusy(false);
      void runRoutine(generation);
    });
  } else {
    setPose("idle");
    void waitFor(TIMING.initialRestMs, generation).then((ok) => {
      if (ok) void runRoutine(generation);
    });
  }
}

function stopRoutine() {
  cancelRoutine();
}

function startSleepTimer() {
  window.clearTimeout(sleepTimer);
  sleepTimer = null;
  if (!settings.enabled || !settings.alwaysVisible || !settings.sleepEnabled || sleeping) return;
  sleepTimer = window.setTimeout(() => {
    sleeping = true;
    stopRoutine();
    setPose("sleeping");
    showToast("OZI is resting. Interact with OZI to wake up.");
  }, sleepDelayMs(settings.sleepMinutes));
}

function syncRuntime({ greet = false } = {}) {
  const shouldShow = settings.enabled && settings.alwaysVisible;
  elements.ozi.hidden = !shouldShow;
  document.querySelector("#mascot-enabled").checked = settings.enabled;
  document.querySelector("#always-visible").checked = settings.alwaysVisible;
  document.querySelector("#quiet-mode").checked = settings.quiet;
  document.querySelector("#reduce-motion").checked = settings.reduceMotion;
  document.querySelector("#sleep-enabled").checked = settings.sleepEnabled;
  document.querySelector("#sleep-minutes").value = String(settings.sleepMinutes);
  document.querySelector("#sleep-value").textContent = String(settings.sleepMinutes);
  document.querySelector("#sleep-minutes").disabled = !settings.sleepEnabled;
  document.querySelector("#ozi-size").value = settings.size;
  document.querySelector("#reaction-level").value = settings.reactionLevel;
  document.querySelectorAll(".wallpaper-choice").forEach((choice) => {
    choice.setAttribute("aria-pressed", String(choice.dataset.wallpaper === settings.wallpaper));
  });
  elements.desktop.dataset.wallpaper = settings.wallpaper;
  elements.ozi.style.setProperty("--ozi-scale", String(sizeScale(settings.size)));
  updateOziPosition();

  if (!shouldShow) {
    stopRoutine();
    window.clearTimeout(sleepTimer);
    return;
  }
  if (sleeping) {
    stopRoutine();
    setPose("sleeping");
    return;
  }
  if (ambientMotionEnabled()) startRoutine({ greet });
  else {
    stopRoutine();
    onBar = false;
    updateOziPosition();
    setPose("idle");
  }
  startSleepTimer();
}

function updateSettings(patch, { greet = false } = {}) {
  settings = { ...settings, ...patch };
  saveSettings();
  syncRuntime({ greet });
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2600);
}

function react(poke) {
  if (!settings.enabled || !settings.alwaysVisible || busy) return;
  const response = reactionFor(poke, settings.reactionLevel);
  if (!response) return;
  const now = Date.now();
  if (poke === "hover" && now - lastPokeAt < TIMING.hoverCooldownMs) return;
  lastPokeAt = now;
  sleeping = false;
  window.clearTimeout(sleepTimer);
  sleepTimer = null;
  stopRoutine();
  setPose(response.pose);
  if (ambientMotionEnabled() && response.hops > 0) {
    elements.ozi.style.setProperty("--hop-count", String(response.hops));
    elements.ozi.classList.remove("is-hopping");
    void elements.ozi.offsetWidth;
    elements.ozi.classList.add("is-hopping");
  }
  void waitFor(response.durationMs, routineGeneration).then((ok) => {
    if (!ok) return;
    elements.ozi.classList.remove("is-hopping");
    setPose("idle");
    startSleepTimer();
    if (ambientMotionEnabled()) startRoutine();
  });
}

function openApp(name) {
  if (name === "Settings") {
    elements.dialog.showModal();
    return;
  }
  const labels = {
    Files: ["EX", "Browse your files", "This is a visual preview of the future D25Desk file experience."],
    Browser: ["WEB", "Browser", "Pinned apps will open here in the desktop app."],
    Gallery: ["IMG", "Gallery", "Your wallpapers and desktop backgrounds will live here."],
  };
  const [icon, heading, description] = labels[name] ?? ["APP", name, "Application preview"];
  document.querySelector("#window-title").textContent = name;
  document.querySelector("#window-heading").textContent = heading;
  document.querySelector("#window-description").textContent = description;
  document.querySelector("#window-icon").textContent = icon;
  elements.appWindow.hidden = false;
  showToast(`${name} preview opened`);
}

function showDockPreview(name) {
  document.querySelector("#preview-title").textContent = name;
  document.querySelector("#preview-thumbnail").dataset.app = name.toLowerCase();
  document.querySelector("#dock-preview").hidden = false;
}

function hideDockPreview() {
  document.querySelector("#dock-preview").hidden = true;
}

function wireControls() {
  document.querySelector("#settings-launch").addEventListener("click", () => elements.dialog.showModal());
  document.querySelector("#window-close").addEventListener("click", () => { elements.appWindow.hidden = true; });
  document.querySelectorAll("[data-app]").forEach((button) => {
    button.addEventListener("click", () => openApp(button.dataset.app));
  });
  document.querySelectorAll(".dock-app[data-app]").forEach((button) => {
    button.addEventListener("pointerenter", () => showDockPreview(button.dataset.app));
    button.addEventListener("pointerleave", hideDockPreview);
    button.addEventListener("focus", () => showDockPreview(button.dataset.app));
    button.addEventListener("blur", hideDockPreview);
  });
  elements.ozi.addEventListener("pointerenter", () => react("hover"));
  elements.ozi.addEventListener("click", () => react("click"));

  document.querySelector("#mascot-enabled").addEventListener("change", (event) => {
    const enabled = event.currentTarget.checked;
    if (enabled) sleeping = false;
    updateSettings({ enabled }, { greet: enabled });
  });
  document.querySelector("#always-visible").addEventListener("change", (event) => updateSettings({ alwaysVisible: event.currentTarget.checked }));
  document.querySelector("#quiet-mode").addEventListener("change", (event) => updateSettings({ quiet: event.currentTarget.checked }));
  document.querySelector("#reduce-motion").addEventListener("change", (event) => updateSettings({ reduceMotion: event.currentTarget.checked }));
  document.querySelector("#sleep-enabled").addEventListener("change", (event) => updateSettings({ sleepEnabled: event.currentTarget.checked }));
  document.querySelector("#sleep-minutes").addEventListener("input", (event) => updateSettings({ sleepMinutes: Number(event.currentTarget.value) }));
  document.querySelector("#ozi-size").addEventListener("change", (event) => updateSettings({ size: event.currentTarget.value }));
  document.querySelector("#reaction-level").addEventListener("change", (event) => updateSettings({ reactionLevel: event.currentTarget.value }));
  document.querySelectorAll(".wallpaper-choice").forEach((choice) => {
    choice.addEventListener("click", () => updateSettings({ wallpaper: choice.dataset.wallpaper }));
  });
  document.querySelector("#sleep-now").addEventListener("click", () => {
    sleeping = true;
    stopRoutine();
    setPose("sleeping");
    startSleepTimer();
    showToast("OZI is resting.");
  });
  document.querySelector("#wake-ozi").addEventListener("click", () => {
    sleeping = false;
    setPose("idle");
    startSleepTimer();
    if (ambientMotionEnabled()) startRoutine();
    showToast("OZI is awake.");
  });
  reducedMotionPreference.addEventListener("change", () => syncRuntime());
  window.addEventListener("resize", updateOziPosition);
}

function updateClock() {
  document.querySelector("#clock").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short", hour: "numeric", minute: "2-digit",
  }).format(new Date());
}

wireControls();
syncRuntime();
saveSettings();
updateClock();
window.setInterval(updateClock, 30_000);
