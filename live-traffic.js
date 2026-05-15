/**
 * Live Traffic Monitoring Page
 * Auto-load junction, update data, handle video uploads
 */

(function () {
  "use strict";

  // Junction data (mock - ready for dynamic updates)
  var junctionData = {
    ecil: {
      name: "ECIL X Roads",
      directions: {
        north: { signal: "GREEN", timer: 18, vehicles: 23, speed: 22 },
        east: { signal: "RED", timer: 42, vehicles: 45, speed: 8 },
        south: { signal: "GREEN", timer: 12, vehicles: 8, speed: 28 },
        west: { signal: "RED", timer: 35, vehicles: 31, speed: 15 }
      },
      summary: { totalVehicles: 107, activeSignal: "North", cycleDuration: 120, congestion: "Moderate" }
    },
    panjagutta: {
      name: "Panjagutta",
      directions: {
        north: { signal: "RED", timer: 28, vehicles: 38, speed: 12 },
        east: { signal: "GREEN", timer: 15, vehicles: 12, speed: 25 },
        south: { signal: "RED", timer: 32, vehicles: 42, speed: 10 },
        west: { signal: "GREEN", timer: 8, vehicles: 5, speed: 30 }
      },
      summary: { totalVehicles: 97, activeSignal: "East", cycleDuration: 120, congestion: "Moderate" }
    },
    madhapur: {
      name: "Madhapur",
      directions: {
        north: { signal: "GREEN", timer: 22, vehicles: 15, speed: 24 },
        east: { signal: "GREEN", timer: 18, vehicles: 19, speed: 20 },
        south: { signal: "RED", timer: 38, vehicles: 52, speed: 9 },
        west: { signal: "RED", timer: 45, vehicles: 48, speed: 7 }
      },
      summary: { totalVehicles: 134, activeSignal: "North", cycleDuration: 120, congestion: "Heavy" }
    },
    mehdipatnam: {
      name: "Mehdipatnam",
      directions: {
        north: { signal: "RED", timer: 25, vehicles: 28, speed: 14 },
        east: { signal: "RED", timer: 30, vehicles: 35, speed: 11 },
        south: { signal: "GREEN", timer: 10, vehicles: 6, speed: 26 },
        west: { signal: "GREEN", timer: 14, vehicles: 9, speed: 23 }
      },
      summary: { totalVehicles: 78, activeSignal: "South", cycleDuration: 120, congestion: "Low" }
    },
    jubilee: {
      name: "Jubilee Hills",
      directions: {
        north: { signal: "GREEN", timer: 20, vehicles: 18, speed: 21 },
        east: { signal: "GREEN", timer: 16, vehicles: 14, speed: 24 },
        south: { signal: "GREEN", timer: 12, vehicles: 10, speed: 27 },
        west: { signal: "RED", timer: 40, vehicles: 44, speed: 8 }
      },
      summary: { totalVehicles: 86, activeSignal: "North", cycleDuration: 120, congestion: "Moderate" }
    }
  };

  // Get junction from URL parameter or use nearest (mock: ECIL)
  function getInitialJunction() {
    var urlParams = new URLSearchParams(window.location.search);
    var junctionParam = urlParams.get("junction");
    if (junctionParam && junctionData[junctionParam]) {
      return junctionParam;
    }
    // Mock: Auto-select nearest junction (ECIL)
    return "ecil";
  }

  // Update page with junction data
  function loadJunction(junctionKey) {
    var data = junctionData[junctionKey];
    if (!data) return;

    // Update title
    document.getElementById("currentJunction").textContent = data.name;
    document.getElementById("junctionSelect").value = junctionKey;

    // Update directions
    var dirs = ["north", "east", "south", "west"];
    dirs.forEach(function (dir) {
      var d = data.directions[dir];
      var signalEl = document.getElementById(dir + "Signal");
      var timerEl = document.getElementById(dir + "Timer");
      var vehiclesEl = document.getElementById(dir + "Vehicles");
      var speedEl = document.getElementById(dir + "Speed");

      if (signalEl) {
        signalEl.textContent = d.signal;
        signalEl.className = "signal-badge signal-" + (d.signal === "GREEN" ? "green" : "red");
      }
      if (timerEl) timerEl.textContent = d.timer + " sec";
      if (vehiclesEl) vehiclesEl.textContent = d.vehicles;
      if (speedEl) speedEl.textContent = d.speed + " km/h";
    });

    // Update summary
    var s = data.summary;
    var totalEl = document.getElementById("totalVehicles");
    var activeEl = document.getElementById("activeSignal");
    var cycleEl = document.getElementById("cycleDuration");
    var congestionEl = document.getElementById("congestionLevel");

    if (totalEl) totalEl.textContent = s.totalVehicles;
    if (activeEl) activeEl.textContent = s.activeSignal;
    if (cycleEl) cycleEl.textContent = s.cycleDuration + " sec";
    if (congestionEl) {
      congestionEl.textContent = s.congestion;
      var congestionClass = "summary-value congestion-" + s.congestion.toLowerCase();
      congestionEl.className = congestionClass;
    }
  }

  // Timer state tracking
  var timerStates = {
    north: { current: 18, signal: "GREEN", cycleDuration: 120 },
    east: { current: 42, signal: "RED", cycleDuration: 120 },
    south: { current: 12, signal: "GREEN", cycleDuration: 120 },
    west: { current: 35, signal: "RED", cycleDuration: 120 }
  };

  // Update timer state from loaded junction data
  function updateTimerStates(junctionKey) {
    var data = junctionData[junctionKey];
    if (!data) return;
    
    var dirs = ["north", "east", "south", "west"];
    dirs.forEach(function (dir) {
      if (data.directions[dir]) {
        timerStates[dir] = {
          current: data.directions[dir].timer,
          signal: data.directions[dir].signal,
          cycleDuration: data.summary.cycleDuration
        };
      }
    });
  }

  // Switch signal with animation
  function switchSignal(dir) {
    var signalEl = document.getElementById(dir + "Signal");
    if (!signalEl) return;

    var currentState = timerStates[dir];
    var newSignal = currentState.signal === "GREEN" ? "RED" : "GREEN";
    
    // Add pulse animation
    signalEl.classList.add("signal-changing");
    
    setTimeout(function () {
      signalEl.textContent = newSignal;
      signalEl.className = "signal-badge signal-" + (newSignal === "GREEN" ? "green" : "red");
      timerStates[dir].signal = newSignal;
      timerStates[dir].current = timerStates[dir].cycleDuration;
      
      // Remove animation class after transition
      setTimeout(function () {
        signalEl.classList.remove("signal-changing");
      }, 600);
    }, 300);
  }

  // Video upload handlers with preview
  function setupVideoUploads() {
    var dirs = ["north", "east", "south", "west"];
    dirs.forEach(function (dir) {
      var input = document.getElementById(dir + "Video");
      var nameEl = document.getElementById(dir + "VideoName");
      var previewEl = document.getElementById(dir + "VideoPreview");
      var containerEl = document.getElementById(dir + "VideoContainer");
      
      if (input && nameEl && previewEl && containerEl) {
        input.addEventListener("change", function (e) {
          var file = e.target.files[0];
          if (file && file.type.startsWith("video/")) {
            var url = URL.createObjectURL(file);
            previewEl.src = url;
            nameEl.textContent = file.name;
            nameEl.style.display = "block";
            containerEl.classList.add("has-video");
          }
        });
      }
    });
  }

  // Traffic Trend Chart (Chart.js)
  function initTrendChart() {
    var canvas = document.getElementById("trafficTrendChart");
    if (!canvas || typeof Chart === "undefined") return;

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "line",
      data: {
        labels: ["30m", "25m", "20m", "15m", "10m", "5m", "Now"],
        datasets: [{
          label: "Traffic Flow",
          data: [45, 52, 48, 61, 55, 58, 54],
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          tension: 0.4,
          fill: true,
          pointRadius: 3,
          pointBackgroundColor: "#2563eb"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 }, color: "#64748b" }
          },
          y: {
            grid: { color: "rgba(0,0,0,0.05)" },
            ticks: { font: { size: 10 }, color: "#64748b" },
            beginAtZero: true
          }
        }
      }
    });
  }

  // Dropdown change handler
  function setupDropdown() {
    var select = document.getElementById("junctionSelect");
    if (select) {
      select.addEventListener("change", function () {
        loadJunction(this.value);
        updateTimerStates(this.value);
      });
    }
  }

  // Initialize page
  function init() {
    var initialJunction = getInitialJunction();
    loadJunction(initialJunction);
    updateTimerStates(initialJunction);
    setupVideoUploads();
    setupDropdown();
    initTrendChart();

    // Dynamic timer countdown with signal switching
    setInterval(function () {
      var dirs = ["north", "east", "south", "west"];
      dirs.forEach(function (dir) {
        var timerEl = document.getElementById(dir + "Timer");
        if (timerEl && timerStates[dir]) {
          var state = timerStates[dir];
          
          if (state.current > 0) {
            state.current--;
            timerEl.textContent = state.current + " sec";
          } else {
            // Timer reached 0 - switch signal and reset
            switchSignal(dir);
            timerEl.textContent = state.current + " sec";
          }
        }
      });
    }, 1000);

    // Update timer states when junction changes
    var select = document.getElementById("junctionSelect");
    if (select) {
      select.addEventListener("change", function () {
        updateTimerStates(this.value);
      });
    }
  }

  // Run on page load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
