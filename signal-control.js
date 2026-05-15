/**
 * Signal Control & AI Optimization
 * UI simulation only (no backend)
 */

(function () {
  "use strict";

  var state = {
    mode: "ai", // ai | manual
    junction: "ecil",
    lastOptSeconds: 12,
    timers: {
      north: { current: 28, signal: "GREEN", aiRecommended: 45, density: "Low", congestion: 32 },
      east: { current: 9, signal: "RED", aiRecommended: 45, density: "High", congestion: 78 },
      south: { current: 9, signal: "GREEN", aiRecommended: 45, density: "High", congestion: 72 },
      west: { current: 34, signal: "RED", aiRecommended: 35, density: "High", congestion: 80 }
    }
  };

  var DIRS = ["north", "east", "south", "west"];

  function $(id) {
    return document.getElementById(id);
  }

  function setMode(mode) {
    state.mode = mode;

    var aiBtn = $("aiModeBtn");
    var manualBtn = $("manualModeBtn");
    if (aiBtn && manualBtn) {
      aiBtn.classList.toggle("active", mode === "ai");
      manualBtn.classList.toggle("active", mode === "manual");
    }

    var badge = $("aiModeBadge");
    if (badge) {
      if (mode === "ai") {
        badge.textContent = "AI Mode Active";
        badge.className = "badge badge-green";
      } else {
        badge.textContent = "Manual Mode Active";
        badge.className = "badge badge-blue";
      }
    }

    // enable/disable manual controls
    document.querySelectorAll(".sc-direction-card .sc-action-btn").forEach(function (btn) {
      btn.disabled = mode === "ai";
    });
    syncToggleButtons();
  }

  function syncToggleButtons() {
    document.querySelectorAll(".toggle-signal-btn").forEach(function (btn) {
      var dir = btn.getAttribute("data-dir");
      var t = state.timers[dir];
      if (!t) return;
      if (t.signal === "GREEN") {
        btn.textContent = "Set Red";
        btn.className = "toggle-signal-btn red-btn sc-action-btn";
      } else {
        btn.textContent = "Set Green";
        btn.className = "toggle-signal-btn green-btn sc-action-btn";
      }
    });
  }

  function setSignal(dir, signal) {
    var el = $("sc" + cap(dir) + "Signal");
    if (!el) return;
    el.textContent = signal;
    el.className = "signal-badge " + (signal === "GREEN" ? "signal-green" : "signal-red") + " sc-signal";
    state.timers[dir].signal = signal;
    
    // Update border color based on signal state
    var cardEl = document.querySelector('.sc-direction-card[data-dir="' + dir + '"]');
    if (cardEl) {
      cardEl.classList.remove("signal-active", "signal-inactive");
      cardEl.classList.add(signal === "GREEN" ? "signal-active" : "signal-inactive");
    }
  }

  function setOthersToRed(exceptDir) {
    DIRS.forEach(function (d) {
      if (d !== exceptDir && state.timers[d].signal === "GREEN") {
        setSignal(d, "RED");
        state.timers[d].current = 30;
        updateDirectionUI(d);
      }
    });
  }

  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function updateDirectionUI(dir) {
    var t = state.timers[dir];
    var timerEl = $("sc" + cap(dir) + "Timer");
    var aiEl = $("sc" + cap(dir) + "AI");
    var densityEl = $("sc" + cap(dir) + "Density");
    var barEl = $("sc" + cap(dir) + "Bar");

    if (timerEl) timerEl.textContent = t.current + " sec";
    if (aiEl) aiEl.textContent = t.aiRecommended + " sec";

    if (densityEl) {
      densityEl.textContent = t.density;
      densityEl.className = "sc-density " + densityClass(t.density);
    }

    if (barEl) {
      barEl.style.width = Math.max(6, Math.min(100, t.congestion)) + "%";
    }
    
    // Update border color based on signal state
    var cardEl = document.querySelector('.sc-direction-card[data-dir="' + dir + '"]');
    if (cardEl && t.signal) {
      cardEl.classList.remove("signal-active", "signal-inactive");
      cardEl.classList.add(t.signal === "GREEN" ? "signal-active" : "signal-inactive");
    }
  }

  function densityClass(density) {
    var d = density.toLowerCase();
    if (d === "low") return "density-low";
    if (d === "medium") return "density-medium";
    return "density-high";
  }

  function tickTimers() {
    DIRS.forEach(function (dir) {
      var t = state.timers[dir];
      if (!t) return;

      if (t.current > 0) {
        t.current -= 1;
      } else {
        // switch signal and reset
        var next = t.signal === "GREEN" ? "RED" : "GREEN";
        setSignal(dir, next);
        t.current = state.mode === "ai" ? t.aiRecommended : 30;
      }

      updateDirectionUI(dir);
    });
  }

  function wireManualControls() {
    document.querySelectorAll(".toggle-signal-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.mode !== "manual" || btn.disabled) return;
        var dir = btn.getAttribute("data-dir");
        var t = state.timers[dir];
        if (!t) return;

        if (t.signal === "GREEN") {
          setSignal(dir, "RED");
          t.current = 30;
        } else {
          setOthersToRed(dir);
          setSignal(dir, "GREEN");
          t.current = t.aiRecommended || 45;
        }
        syncToggleButtons();
        DIRS.forEach(updateDirectionUI);
      });
    });

    document.querySelectorAll(".sc-action-btn[data-action='incTime'], .sc-action-btn[data-action='decTime']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.mode !== "manual" || btn.disabled) return;
        var dir = btn.getAttribute("data-dir");
        var t = state.timers[dir];
        if (!t) return;
        var action = btn.getAttribute("data-action");
        if (action === "incTime") {
          t.current = Math.min(120, t.current + 5);
        } else if (action === "decTime") {
          t.current = Math.max(5, t.current - 5);
        }
        updateDirectionUI(dir);
      });
    });
  }

  function initChart() {
    var canvas = $("aiImprovementChart");
    if (!canvas || typeof Chart === "undefined") return;

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Cycle 1", "Cycle 2", "Cycle 3", "Cycle 4", "Cycle 5", "Cycle 6", "Cycle 7", "Cycle 8", "Cycle 9", "Cycle 10"],
        datasets: [
          {
            label: "With AI",
            data: [92, 88, 84, 79, 76, 73, 71, 69, 68, 66],
            borderColor: "#16a34a",
            backgroundColor: "rgba(22, 163, 74, 0.08)",
            tension: 0.35,
            fill: true,
            pointRadius: 0
          },
          {
            label: "Manual Mode Baseline",
            data: [92, 90, 89, 87, 86, 85, 85, 84, 84, 83],
            borderColor: "#64748b",
            backgroundColor: "rgba(100, 116, 139, 0.06)",
            tension: 0.35,
            fill: false,
            pointRadius: 0,
            borderDash: [6, 6]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { usePointStyle: true, boxWidth: 10, padding: 14 }
          },
          tooltip: { mode: "index", intersect: false }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: false,
            grid: { color: "rgba(0,0,0,0.06)" }
          }
        }
      }
    });
  }

  function mockJunctionChange(key) {
    state.junction = key;
    // light fake changes per junction
    var presets = {
      ecil: { north: 28, east: 9, south: 9, west: 34 },
      panjagutta: { north: 18, east: 14, south: 22, west: 30 },
      madhapur: { north: 24, east: 12, south: 18, west: 26 },
      mehdipatnam: { north: 20, east: 16, south: 14, west: 28 },
      jubilee: { north: 22, east: 10, south: 16, west: 32 }
    };
    var p = presets[key] || presets.ecil;
    DIRS.forEach(function (dir) {
      state.timers[dir].current = p[dir];
    });
    DIRS.forEach(updateDirectionUI);
  }

  function init() {
    // default AI mode
    setMode("ai");

    // initial UI render
    DIRS.forEach(function (dir) {
      setSignal(dir, state.timers[dir].signal);
      updateDirectionUI(dir);
    });
    syncToggleButtons();

    // mode toggle
    var aiBtn = $("aiModeBtn");
    var manualBtn = $("manualModeBtn");
    if (aiBtn) aiBtn.addEventListener("click", function () { setMode("ai"); });
    if (manualBtn) manualBtn.addEventListener("click", function () { setMode("manual"); });

    // junction dropdown
    var select = $("scJunctionSelect");
    if (select) {
      select.value = state.junction;
      select.addEventListener("change", function () {
        mockJunctionChange(this.value);
      });
    }

    // manual controls
    wireManualControls();

    // last optimization counter
    setInterval(function () {
      state.lastOptSeconds += 1;
      var el = $("lastOpt");
      if (el) el.textContent = state.lastOptSeconds + " sec ago";
    }, 1000);

    // timers
    setInterval(tickTimers, 1000);

    // emergency corridor - go to Incident / Emergency Management
    var emergencyBtn = $("emergencyCorridorBtn");
    if (emergencyBtn) {
      emergencyBtn.addEventListener("click", function () {
        window.location.href = "incident-management.html";
      });
    }

    // chart
    initChart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

