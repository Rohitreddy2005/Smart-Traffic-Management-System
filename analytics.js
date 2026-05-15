/**
 * Analytics & Reports
 * Chart.js + filter simulation (no backend)
 */

(function () {
  "use strict";

  var state = {
    junction: "ecil",
    dateRange: "7",
    mode: "all"
  };

  var junctionData = {
    ecil: {
      totalVehicles: 53412,
      totalVehiclesCompare: 8,
      peakHour: 8945,
      avgWaiting: 42,
      avgWaitingCompare: -16,
      congestion: 8,
      dailyTraffic: [62, 68, 71, 75, 78, 72, 82],
      junctionCongestion: [72, 68, 65, 58],
      junctionEfficiency: [89, 85, 82, 80],
      signalAI: [52, 48, 55, 50],
      signalManual: [38, 35, 42, 36],
      totalIncidents: 28,
      emergencyOverrides: 6,
      signalJumping: 11,
      accidents: 4,
      incidentTypes: [40, 30, 20],
      incidentTrend: [3, 5, 4, 6, 4, 3, 3],
      trafficChange: 9
    },
    kothapet: {
      totalVehicles: 48230,
      totalVehiclesCompare: 5,
      peakHour: 7650,
      avgWaiting: 48,
      avgWaitingCompare: -12,
      congestion: 12,
      dailyTraffic: [58, 64, 70, 72, 76, 70, 78],
      junctionCongestion: [72, 68, 65, 58],
      junctionEfficiency: [89, 85, 82, 80],
      signalAI: [50, 46, 52, 48],
      signalManual: [36, 34, 40, 35],
      totalIncidents: 24,
      emergencyOverrides: 5,
      signalJumping: 9,
      accidents: 3,
      incidentTypes: [45, 28, 18],
      incidentTrend: [2, 4, 5, 4, 5, 2, 2],
      trafficChange: 7
    },
    tarnaka: {
      totalVehicles: 41890,
      totalVehiclesCompare: 11,
      peakHour: 6820,
      avgWaiting: 38,
      avgWaitingCompare: -18,
      congestion: 6,
      dailyTraffic: [65, 70, 74, 78, 82, 76, 85],
      junctionCongestion: [72, 68, 65, 58],
      junctionEfficiency: [89, 85, 82, 80],
      signalAI: [54, 50, 56, 52],
      signalManual: [40, 36, 44, 38],
      totalIncidents: 20,
      emergencyOverrides: 4,
      signalJumping: 8,
      accidents: 2,
      incidentTypes: [38, 35, 22],
      incidentTrend: [2, 3, 4, 3, 4, 2, 2],
      trafficChange: 12
    },
    lb_nagar: {
      totalVehicles: 39120,
      totalVehiclesCompare: 6,
      peakHour: 6120,
      avgWaiting: 45,
      avgWaitingCompare: -14,
      congestion: 10,
      dailyTraffic: [60, 66, 69, 73, 76, 70, 80],
      junctionCongestion: [72, 68, 65, 58],
      junctionEfficiency: [89, 85, 82, 80],
      signalAI: [48, 45, 51, 47],
      signalManual: [35, 32, 39, 34],
      totalIncidents: 22,
      emergencyOverrides: 5,
      signalJumping: 10,
      accidents: 3,
      incidentTypes: [42, 30, 20],
      incidentTrend: [3, 4, 3, 5, 4, 2, 1],
      trafficChange: 8
    }
  };

  var dateRangeLabels = {
    "7": "April 16, 2024 – April 22, 2024",
    "30": "March 24, 2024 – April 22, 2024",
    "custom": "Select date range"
  };

  var charts = {};

  function $(id) {
    return document.getElementById(id);
  }

  function updateSummaryCards() {
    var data = junctionData[state.junction] || junctionData.ecil;
    var totalEl = $("totalVehicles");
    var compareEl = $("totalVehiclesCompare");
    var peakEl = $("peakHourCount");
    var avgEl = $("avgWaiting");
    var avgCompareEl = $("avgWaitingCompare");
    var congEl = $("congestionIndex");
    var congCompareEl = $("congestionCompare");

    var totalVehicles = state.dateRange === "30" ? Math.round(data.totalVehicles * 4.2) : data.totalVehicles;
    var peakHour = state.dateRange === "30" ? Math.round(data.peakHour * 1.1) : data.peakHour;

    if (totalEl) totalEl.textContent = totalVehicles.toLocaleString();
    if (compareEl) compareEl.textContent = "↑ " + data.totalVehiclesCompare + "% from previous period";
    if (peakEl) peakEl.textContent = peakHour.toLocaleString();
    if (avgEl) avgEl.textContent = data.avgWaiting + " sec";
    if (avgCompareEl) avgCompareEl.textContent = "▲ " + Math.abs(data.avgWaitingCompare) + "% Reduction";
    if (congEl) congEl.textContent = data.congestion + "%";
    if (congCompareEl) congCompareEl.textContent = state.dateRange === "30" ? "Last 30 Days" : "Last 7 Days";
  }

  function updateIncidentStats() {
    var data = junctionData[state.junction] || junctionData.ecil;
    var el;
    if ((el = $("totalIncidents"))) el.textContent = data.totalIncidents;
    if ((el = $("emergencyOverrides"))) el.textContent = data.emergencyOverrides;
    if ((el = $("signalJumping"))) el.textContent = data.signalJumping;
    if ((el = $("accidents"))) el.textContent = data.accidents;

    var periodEl = $("incidentPeriod");
    if (periodEl) periodEl.textContent = "(Last " + (state.dateRange === "30" ? "30" : "7") + " Days)";
  }

  var junctionNames = { ecil: "ECIL X Roads", kothapet: "Kothapet Junction", tarnaka: "Tarnaka Junction", lb_nagar: "LB Nagar Junction" };

  function updateFootnote() {
    var data = junctionData[state.junction] || junctionData.ecil;
    var name = junctionNames[state.junction] || "ECIL X Roads";
    var footnote = $("dailyTrafficFootnote");
    if (footnote) footnote.textContent = name + " saw a " + data.trafficChange + "% " + (data.trafficChange >= 0 ? "increase" : "decrease") + " in traffic over the past week.";
  }

  function initDailyTrafficChart() {
    var canvas = $("dailyTrafficChart");
    if (!canvas || typeof Chart === "undefined") return;

    var data = junctionData[state.junction] || junctionData.ecil;
    charts.dailyTraffic = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Traffic Index",
          data: data.dailyTraffic,
          borderColor: "#1d4ed8",
          backgroundColor: "rgba(29, 78, 216, 0.1)",
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#1d4ed8"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: "index", intersect: false }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 40,
            max: 100,
            grid: { color: "rgba(0,0,0,0.06)" }
          }
        }
      }
    });
  }

  function initJunctionChart() {
    var canvas = $("junctionChart");
    if (!canvas || typeof Chart === "undefined") return;

    var labels = ["ECIL X Roads", "Kothapet Junction", "Tarnaka Junction", "LB Nagar Junction"];
    var congestion = [72, 65, 58, 62];
    var efficiency = [89, 82, 80, 84];

    charts.junction = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Congestion %",
            data: congestion,
            backgroundColor: "#16a34a",
            barThickness: 28,
            borderRadius: 6
          },
          {
            label: "Signal Efficiency Score",
            data: efficiency,
            backgroundColor: "#1d4ed8",
            barThickness: 28,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: "index", intersect: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxRotation: 20 }
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: "rgba(0,0,0,0.06)" },
            ticks: { callback: function (v) { return v + "%"; } }
          }
        }
      },
      plugins: [{
        id: "barLabels",
        afterDatasetsDraw: function (chart) {
          var ctx = chart.ctx;
          if (!chart.data.datasets.length) return;
          chart.data.datasets.forEach(function (dataset, i) {
            var meta = chart.getDatasetMeta(i);
            if (!meta.data) return;
            meta.data.forEach(function (bar, j) {
              var value = dataset.data[j];
              if (value == null) return;
              ctx.save();
              ctx.fillStyle = "#1e293b";
              ctx.font = "bold 11px Inter, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(value + "%", bar.x, bar.y - 8);
              ctx.restore();
            });
          });
        }
      }]
    });
  }

  function initSignalEfficiencyChart() {
    var canvas = $("signalEfficiencyChart");
    if (!canvas || typeof Chart === "undefined") return;

    var data = junctionData[state.junction] || junctionData.ecil;
    var datasets = [];
    if (state.mode !== "manual") {
      datasets.push({
        label: "AI Mode",
        data: data.signalAI,
        backgroundColor: "#1d4ed8",
        barThickness: state.mode === "all" ? 28 : 36,
        borderRadius: 6
      });
    }
    if (state.mode !== "ai") {
      datasets.push({
        label: "Manual Mode",
        data: data.signalManual,
        backgroundColor: "#93c5fd",
        barThickness: state.mode === "all" ? 28 : 36,
        borderRadius: 6
      });
    }

    charts.signalEfficiency = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["North", "East", "South", "West"],
        datasets: datasets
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
            min: 30,
            max: 60,
            grid: { color: "rgba(0,0,0,0.06)" }
          }
        }
      }
    });
  }

  function initIncidentTypeChart() {
    var canvas = $("incidentTypeChart");
    if (!canvas || typeof Chart === "undefined") return;

    var data = junctionData[state.junction] || junctionData.ecil;
    charts.incidentType = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["Signal Jumping", "Over Speeding", "Accidents"],
        datasets: [{
          label: "%",
          data: data.incidentTypes,
          backgroundColor: ["#1d4ed8", "#ea580c", "#94a3b8"],
          barThickness: 28,
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { left: 0, right: 40, top: 8, bottom: 8 }
        },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { return c.raw + "%"; } } }
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: "rgba(0,0,0,0.06)" },
            ticks: {
              callback: function (v) { return v + "%"; },
              maxTicksLimit: 6
            }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 12 } }
          }
        }
      },
      plugins: [{
        id: "incidentTypeLabels",
        afterDatasetsDraw: function (chart) {
          var ctx = chart.ctx;
          var meta = chart.getDatasetMeta(0);
          if (!meta.data) return;
          meta.data.forEach(function (bar, i) {
            var value = chart.data.datasets[0].data[i];
            if (value == null) return;
            var endX = Math.max(bar.base, bar.x) + 8;
            var y = bar.y;
            ctx.save();
            ctx.fillStyle = "#1e293b";
            ctx.font = "600 12px Inter, sans-serif";
            ctx.textAlign = "left";
            ctx.fillText(value + "%", endX, y + 4);
            ctx.restore();
          });
        }
      }]
    });
  }

  function initIncidentTrendChart() {
    var canvas = $("incidentTrendChart");
    if (!canvas || typeof Chart === "undefined") return;

    var data = junctionData[state.junction] || junctionData.ecil;
    charts.incidentTrend = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Incidents",
          data: data.incidentTrend,
          borderColor: "#1d4ed8",
          backgroundColor: "rgba(29, 78, 216, 0.1)",
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#1d4ed8"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: "index", intersect: false }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 0,
            grid: { color: "rgba(0,0,0,0.06)" }
          }
        }
      }
    });
  }

  function refreshCharts() {
    var data = junctionData[state.junction] || junctionData.ecil;
    if (charts.dailyTraffic) {
      charts.dailyTraffic.data.datasets[0].data = data.dailyTraffic;
      charts.dailyTraffic.update();
    }
    if (charts.signalEfficiency) {
      charts.signalEfficiency.destroy();
      initSignalEfficiencyChart();
    }
    if (charts.incidentType) {
      charts.incidentType.data.datasets[0].data = data.incidentTypes;
      charts.incidentType.update();
    }
    if (charts.incidentTrend) {
      charts.incidentTrend.data.datasets[0].data = data.incidentTrend;
      charts.incidentTrend.update();
    }
  }

  function applyFilters() {
    updateSummaryCards();
    updateIncidentStats();
    updateFootnote();
    refreshCharts();
  }

  function init() {
    var junctionSelect = $("junctionSelect");
    var dateRangeSelect = $("dateRangeSelect");
    var modeFilter = $("modeFilter");
    var dateDisplay = $("dateRangeDisplay");
    var downloadBtn = $("downloadReportBtn");

    if (junctionSelect) {
      junctionSelect.addEventListener("change", function () {
        state.junction = this.value;
        applyFilters();
      });
    }

    if (dateRangeSelect) {
      dateRangeSelect.addEventListener("change", function () {
        state.dateRange = this.value;
        if (dateDisplay) dateDisplay.textContent = dateRangeLabels[state.dateRange] || dateRangeLabels["7"];
        applyFilters();
      });
    }

    if (modeFilter) {
      modeFilter.addEventListener("change", function () {
        state.mode = this.value;
        var radios = document.querySelectorAll('input[name="signalMode"]');
        radios.forEach(function (r) {
          r.checked = (state.mode === "all" && r.value === "ai") || (state.mode === r.value);
        });
        refreshCharts();
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        alert("Report downloaded successfully.");
      });
    }

    document.querySelectorAll('input[name="signalMode"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        state.mode = this.value;
        if (modeFilter) modeFilter.value = state.mode;
        if (charts.signalEfficiency) {
          charts.signalEfficiency.destroy();
          initSignalEfficiencyChart();
        }
      });
    });

    updateSummaryCards();
    updateIncidentStats();
    updateFootnote();
    initDailyTrafficChart();
    initJunctionChart();
    initSignalEfficiencyChart();
    initIncidentTypeChart();
    initIncidentTrendChart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
