/**
 * Smart Traffic Management System - Dashboard
 * Leaflet map + Chart.js + basic interactivity. No backend.
 */

(function () {
  "use strict";

  /* ----- Leaflet map: Hyderabad, traffic junction dots (exact coordinates) ----- */
  var hyderabad = [17.3850, 78.4867];
  var mapEl = document.getElementById("map");

  if (mapEl && typeof L !== "undefined") {
    var map = L.map("map", {
      scrollWheelZoom: true
    }).setView(hyderabad, 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>"
    }).addTo(map);

    /* Exact Hyderabad junction coordinates; status + congestion % for popup */
    var junctions = [
      { lat: 17.4813, lng: 78.5578, name: "ECIL X Roads", status: "Heavy", congestion: 78 },
      { lat: 17.3993, lng: 78.4395, name: "Mehdipatnam Junction", status: "Heavy", congestion: 82 },
      { lat: 17.4474, lng: 78.3910, name: "Madhapur Junction", status: "Moderate", congestion: 55 },
      { lat: 17.4375, lng: 78.4482, name: "Ameerpet Junction", status: "Moderate", congestion: 62 },
      { lat: 17.4239, lng: 78.4483, name: "Panjagutta Junction", status: "Smooth", congestion: 28 },
      { lat: 17.3458, lng: 78.5523, name: "LB Nagar Junction", status: "Moderate", congestion: 48 },
      { lat: 17.4933, lng: 78.3997, name: "Kukatpally Junction", status: "Smooth", congestion: 35 }
    ];

    function statusToClass(status) {
      if (status === "Heavy") return "traffic-junction-dot-red";
      if (status === "Moderate") return "traffic-junction-dot-yellow";
      return "traffic-junction-dot-green";
    }

    function statusLabel(status) {
      if (status === "Heavy") return "Heavy Traffic";
      if (status === "Moderate") return "Moderate Traffic";
      return "Smooth Traffic";
    }

    junctions.forEach(function (j) {
      var dotClass = "traffic-junction-dot " + statusToClass(j.status);
      var icon = L.divIcon({
        className: "traffic-junction-dot-wrap",
        iconSize: [10, 10],
        iconAnchor: [5, 5],
        html: "<span class=\"" + dotClass + "\"></span>"
      });

      var marker = L.marker([j.lat, j.lng], { icon: icon }).addTo(map);
      marker.bindPopup(
        "<strong>" + j.name + "</strong><br>" +
        "Status: " + statusLabel(j.status) + "<br>" +
        "Congestion: " + j.congestion + "%"
      );
      
      // Click marker to go to Live Traffic Monitoring
      marker.on("click", function () {
        var junctionMap = {
          "ECIL X Roads": "ecil",
          "Panjagutta Junction": "panjagutta",
          "Madhapur Junction": "madhapur",
          "Mehdipatnam Junction": "mehdipatnam",
          "LB Nagar Junction": "ecil",
          "Kukatpally Junction": "madhapur"
        };
        var junctionKey = junctionMap[j.name] || "ecil";
        window.location.href = "live-traffic.html?junction=" + junctionKey;
      });
    });
  }

  /* ----- Chart.js: Traffic Violations Today – Last 7 Hours (stacked bar only, no mixed types) ----- */
  var chartEl = document.getElementById("violationsChart");
  if (chartEl && typeof Chart !== "undefined") {
    var ctx = chartEl.getContext("2d");
    new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
        datasets: [
          {
            type: "bar",
            label: "Signal Jumping",
            data: [4, 5, 7, 6, 8, 5, 4],
            backgroundColor: "#ef4444",
            borderRadius: 6,
            borderSkipped: false,
            stack: "violations",
            barThickness: "flex"
          },
          {
            type: "bar",
            label: "Over Speeding",
            data: [3, 4, 5, 7, 4, 6, 5],
            backgroundColor: "#f97316",
            borderRadius: 6,
            borderSkipped: false,
            stack: "violations",
            barThickness: "flex"
          },
          {
            type: "bar",
            label: "Wrong Lane",
            data: [2, 3, 4, 3, 5, 4, 3],
            backgroundColor: "#3b82f6",
            borderRadius: 6,
            borderSkipped: false,
            stack: "violations",
            barThickness: "flex"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: { padding: 16, usePointStyle: true }
          },
          tooltip: {
            mode: "index",
            intersect: false,
            callbacks: {
              afterBody: function (items) {
                if (items.length) {
                  var total = items.reduce(function (sum, it) { return sum + (it.parsed.y || 0); }, 0);
                  return "Total: " + total + " violations";
                }
                return "";
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { display: false },
            ticks: { font: { size: 11 }, maxRotation: 0 }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            border: { display: false },
            grid: {
              color: "rgba(0,0,0,0.06)",
              drawTicks: false
            },
            ticks: { font: { size: 10 }, stepSize: 2 }
          }
        }
      }
    });
  }

  /* ----- Sidebar: highlight nav item on click ----- */
  document.querySelectorAll(".nav-item").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (this.getAttribute("href") === "#") {
        e.preventDefault();
      }
      document.querySelectorAll(".nav-item").forEach(function (n) {
        n.classList.remove("active");
      });
      this.classList.add("active");
    });
  });

  /* ----- Emergency card buttons: redirect to Incident Management ----- */
  document.querySelectorAll(".emergency-card-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var label = this.textContent.trim();
      this.style.transform = "scale(0.98)";
      var self = this;
      setTimeout(function () {
        self.style.transform = "";
        window.location.href = "incident-management.html";
      }, 150);
    });
  });
})();
