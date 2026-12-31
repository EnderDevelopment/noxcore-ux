// NoxCore UI — navigation, modules, settings. No dependencies.

(function () {
  "use strict";

  var PAGES = ["dashboard", "modules", "settings", "about"];
  var TITLES = { dashboard: "Dashboard", modules: "Modules", settings: "Settings", about: "About" };

  // Smart defaults
  var DEFAULT_MODULES = [
    { id: "core", name: "Core Engine", desc: "Main runtime. Required.", on: true, locked: true },
    { id: "logs", name: "Logging", desc: "Records events locally.", on: true, locked: false },
    { id: "watchdog", name: "Watchdog", desc: "Auto-recovers from failures.", on: true, locked: false },
    { id: "api", name: "External API", desc: "Off by default. Enable only if needed.", on: false, locked: false }
  ];

  var state = {
    modules: load("nox.modules", DEFAULT_MODULES),
    settings: load("nox.settings", { name: "NoxCore", motion: false, compact: false })
  };

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  // ---------- Toast ----------
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function notify(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  // ---------- Navigation ----------
  var nav = document.getElementById("nav");
  var sidebar = document.getElementById("sidebar");

  function showPage(id) {
    if (PAGES.indexOf(id) === -1) id = "dashboard";
    PAGES.forEach(function (p) {
      document.getElementById("page-" + p).classList.toggle("active", p === id);
    });
    nav.querySelectorAll(".nav-item").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.page === id);
    });
    document.getElementById("pageTitle").textContent = TITLES[id];
    sidebar.classList.remove("open");
  }

  nav.addEventListener("click", function (e) {
    var btn = e.target.closest(".nav-item");
    if (btn) showPage(btn.dataset.page);
  });

  document.getElementById("menuToggle").addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("keydown", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= PAGES.length) showPage(PAGES[n - 1]);
  });

  // ---------- Dashboard ----------
  var start = Date.now();
  function tickUptime() {
    var s = Math.floor((Date.now() - start) / 1000);
    var text = s < 60 ? s + "s" : Math.floor(s / 60) + "m " + (s % 60) + "s";
    document.getElementById("statUptime").textContent = text;
  }
  tickUptime();
  setInterval(tickUptime, 1000);

  function activeModuleCount() {
    return state.modules.filter(function (m) { return m.on; }).length;
  }
  function refreshStats() {
    document.getElementById("statModules").textContent = activeModuleCount();
  }

  document.querySelectorAll("[data-action]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var msgs = {
        restart: "Core restarted.",
        reload: "Modules reloaded.",
        export: "Settings exported to local storage."
      };
      if (btn.dataset.action === "export") save("nox.export", state);
      notify(msgs[btn.dataset.action] || "Done.");
    });
  });

  // ---------- Modules ----------
  var moduleList = document.getElementById("moduleList");

  function renderModules() {
    moduleList.innerHTML = "";
    state.modules.forEach(function (m) {
      var row = document.createElement("div");
      row.className = "module-row";

      var info = document.createElement("div");
      var name = document.createElement("div");
      name.className = "module-name";
      name.textContent = m.name + (m.locked ? " (required)" : "");
      var desc = document.createElement("div");
      desc.className = "module-desc";
      desc.textContent = m.desc;
      info.appendChild(name);
      info.appendChild(desc);

      var sw = document.createElement("button");
      sw.className = "switch";
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-checked", m.on ? "true" : "false");
      if (m.on) sw.dataset.on = "true";
      if (m.locked) {
        sw.disabled = true;
        sw.title = "This module is required";
      } else {
        sw.addEventListener("click", function () {
          m.on = !m.on;
          sw.dataset.on = m.on ? "true" : "false";
          sw.setAttribute("aria-checked", m.on ? "true" : "false");
          save("nox.modules", state.modules);
          refreshStats();
          notify(m.name + (m.on ? " enabled." : " disabled."));
        });
      }

      row.appendChild(info);
      row.appendChild(sw);
      moduleList.appendChild(row);
    });
  }

  // ---------- Settings ----------
  var nameInput = document.getElementById("settingName");
  var motionSwitch = document.getElementById("settingMotion");
  var compactSwitch = document.getElementById("settingCompact");
  var hint = document.getElementById("settingsHint");

  function applySettings() {
    document.title = state.settings.name;
    document.body.classList.toggle("no-motion", state.settings.motion);
    document.body.classList.toggle("compact", state.settings.compact);
  }

  function loadSettingsForm() {
    nameInput.value = state.settings.name;
    motionSwitch.dataset.on = state.settings.motion ? "true" : "false";
    motionSwitch.setAttribute("aria-checked", state.settings.motion ? "true" : "false");
    compactSwitch.dataset.on = state.settings.compact ? "true" : "false";
    compactSwitch.setAttribute("aria-checked", state.settings.compact ? "true" : "false");
  }

  [motionSwitch, compactSwitch].forEach(function (sw) {
    sw.addEventListener("click", function () {
      var on = sw.dataset.on !== "true";
      sw.dataset.on = on ? "true" : "false";
      sw.setAttribute("aria-checked", on ? "true" : "false");
    });
  });

  document.getElementById("saveSettings").addEventListener("click", function () {
    state.settings.name = nameInput.value.trim() || "NoxCore";
    state.settings.motion = motionSwitch.dataset.on === "true";
    state.settings.compact = compactSwitch.dataset.on === "true";
    save("nox.settings", state.settings);
    applySettings();
    hint.textContent = "Settings saved.";
    notify("Settings saved.");
    setTimeout(function () { hint.textContent = ""; }, 2200);
  });

  document.getElementById("resetSettings").addEventListener("click", function () {
    state.settings = { name: "NoxCore", motion: false, compact: false };
    save("nox.settings", state.settings);
    state.modules = JSON.parse(JSON.stringify(DEFAULT_MODULES));
    save("nox.modules", state.modules);
    loadSettingsForm();
    applySettings();
    renderModules();
    refreshStats();
    notify("Reset to defaults.");
  });

  // ---------- Init ----------
  applySettings();
  loadSettingsForm();
  renderModules();
  refreshStats();
  showPage("dashboard");
})();
