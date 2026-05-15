/**
 * Incident & Emergency Management
 * Frontend-only logic for diversions, emergency corridors, VIP routes
 */

(function () {
  "use strict";

  var state = {
    emergencyActive: false,
    emergencyJunction: "ECIL X Roads",
    emergencyDirection: "North",
    diversionActive: true,
    diversionId: "DIV-001",
    diversionRoute: "LB Nagar → Dilsukhnagar → Moosarambagh",
    diversionJunctions: ["LB Nagar Junction", "Dilsukhnagar Junction", "Moosarambagh Junction"],
    diversionClearance: "30–40 min",
    history: [
      { id: "DIV-002", type: "Diversion", junction: "LB Nagar", status: "Resolved", date: "Apr 21, 2024" },
      { id: "EC-001", type: "Emergency", junction: "Panjagutta", status: "Resolved", date: "Apr 20, 2024" },
      { id: "VIP-003", type: "VIP", junction: "Necklace Rd", status: "Resolved", date: "Apr 19, 2024" }
    ],
    nextDiversionId: 3,
    nextEmergencyId: 2
  };

  var ROUTE_MAP = {
    "lb_nagar-dilsukhnagar": { route: "LB Nagar → Dilsukhnagar", junctions: ["LB Nagar Junction", "Dilsukhnagar Junction"] },
    "lb_nagar-moosarambagh": { route: "LB Nagar → Dilsukhnagar → Moosarambagh", junctions: ["LB Nagar Junction", "Dilsukhnagar Junction", "Moosarambagh Junction"] },
    "moosarambagh-lb_nagar": { route: "LB Nagar → Dilsukhnagar → Moosarambagh", junctions: ["LB Nagar Junction", "Dilsukhnagar Junction", "Moosarambagh Junction"] },
    "dilsukhnagar-moosarambagh": { route: "Dilsukhnagar → Moosarambagh", junctions: ["Dilsukhnagar Junction", "Moosarambagh Junction"] },
    "lb_nagar-ecil": { route: "LB Nagar → Dilsukhnagar → ECIL", junctions: ["LB Nagar Junction", "Dilsukhnagar Junction", "ECIL X Roads"] },
    default: { route: null, junctions: [] }
  };

  function getRoute(start, end) {
    if (!start || !end || start === end) return ROUTE_MAP.default;
    var key = start + "-" + end;
    if (ROUTE_MAP[key]) return ROUTE_MAP[key];
    var revKey = end + "-" + start;
    if (ROUTE_MAP[revKey]) {
      var r = ROUTE_MAP[revKey];
      return { route: r.route.split(" → ").reverse().join(" → "), junctions: r.junctions.slice().reverse() };
    }
    return { route: start + " → " + end, junctions: [start + " Junction", end + " Junction"] };
  }

  function junctionLabel(val) {
    var map = { lb_nagar: "LB Nagar", dilsukhnagar: "Dilsukhnagar", moosarambagh: "Moosarambagh", ecil: "ECIL X Roads", panjagutta: "Panjagutta" };
    return map[val] || val;
  }

  function updateBanner() {
    var el = document.getElementById("emergencyBanner");
    if (!el) return;
    if (state.emergencyActive) {
      el.className = "im-banner im-banner-red";
      el.textContent = "EMERGENCY CORRIDOR ACTIVE – " + state.emergencyJunction + " – " + state.emergencyDirection + " Direction";
    } else {
      el.className = "im-banner im-banner-green";
      el.textContent = "System Stable – No Active Emergency";
    }
  }

  function updateEmergencyCard(show) {
    var emptyEl = document.getElementById("ecEmptyState");
    var contentEl = document.getElementById("ecContent");
    if (!emptyEl || !contentEl) return;
    if (show) {
      state.emergencyId = "EC-" + String(state.nextEmergencyId++).padStart(3, "0");
      emptyEl.style.display = "none";
      contentEl.style.display = "block";
      document.getElementById("ecId").textContent = state.emergencyId;
      document.getElementById("ecJunction").textContent = state.emergencyJunction;
      document.getElementById("ecDirection").textContent = state.emergencyDirection;
      document.getElementById("ecTime").textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } else {
      emptyEl.style.display = "block";
      contentEl.style.display = "none";
    }
  }

  function updateDiversionCard() {
    var emptyEl = document.getElementById("divEmptyState");
    var contentEl = document.getElementById("divContent");
    if (!emptyEl || !contentEl) return;
    if (state.diversionActive && state.diversionId) {
      emptyEl.style.display = "none";
      contentEl.style.display = "block";
      document.getElementById("divId").textContent = state.diversionId;
      document.getElementById("divRoute").textContent = state.diversionRoute;
      document.getElementById("divClearance").textContent = state.diversionClearance || "30–40 min";

      var list = document.getElementById("affectedJunctionsList");
      if (list) {
        list.innerHTML = "";
        (state.diversionJunctions || []).forEach(function (j) {
          var li = document.createElement("li");
          li.innerHTML = "<span class=\"im-junction-name\">" + j + "</span><span class=\"im-junction-manual\">MANUAL</span>";
          list.appendChild(li);
        });
      }
    } else {
      emptyEl.style.display = "block";
      contentEl.style.display = "none";
    }
  }

  function updateCounts() {
    var divCount = state.diversionActive ? 1 : 0;
    var ecCount = state.emergencyActive ? 1 : 0;

    var divEl = document.getElementById("countDiversions");
    var ecEl = document.getElementById("countEmergency");
    if (divEl) divEl.textContent = divCount;
    if (ecEl) ecEl.textContent = ecCount;

    var normEl = document.getElementById("normalizationTime");
    if (normEl) {
      if (divCount || ecCount) {
        normEl.textContent = "35–45 min";
      } else {
        normEl.textContent = "—";
      }
    }
  }

  function addToHistory(entry) {
    state.history.unshift(entry);
    renderHistory();
  }

  function renderHistory() {
    var tbody = document.getElementById("historyTableBody");
    if (!tbody) return;
    tbody.innerHTML = state.history.map(function (h) {
      return "<tr><td>" + h.id + "</td><td>" + h.type + "</td><td>" + h.junction + "</td><td><span class=\"badge badge-green\">" + h.status + "</span></td><td>" + h.date + "</td><td><button type=\"button\" class=\"im-link-btn\">View</button></td></tr>";
    }).join("");
  }

  function openModal() {
    var modal = document.getElementById("createDiversionModal");
    if (modal) modal.style.display = "flex";
  }


  function closeModal() {
    var modal = document.getElementById("createDiversionModal");
    if (modal) modal.style.display = "none";
  }

  function createDiversion(start, end, duration) {
    var startLabel = junctionLabel(start);
    var endLabel = junctionLabel(end);
    var r = getRoute(start, end);
    var route = r.route || (startLabel + " → " + endLabel);
    var junctions = r.junctions.length ? r.junctions : [startLabel + " Junction", endLabel + " Junction"];

    state.diversionActive = true;
    state.diversionId = "DIV-" + String(state.nextDiversionId++).padStart(3, "0");
    state.diversionRoute = route;
    state.diversionJunctions = junctions;
    state.diversionClearance = (duration / 2) + "–" + (duration + 10) + " min";

    updateDiversionCard();
    updateCounts();
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("emergency") === "1") {
      state.emergencyActive = true;
      state.emergencyJunction = params.get("junction") ? decodeURIComponent(params.get("junction")) : "ECIL X Roads";
      state.emergencyDirection = params.get("direction") || "North";
    }

    updateBanner();
    updateEmergencyCard(state.emergencyActive);
    updateDiversionCard();
    updateCounts();
    renderHistory();

    document.getElementById("createDiversionBtn").addEventListener("click", openModal);

    document.getElementById("activateEmergencyBtn").addEventListener("click", function () {
      state.emergencyActive = true;
      state.emergencyJunction = "ECIL X Roads";
      state.emergencyDirection = "North";
      updateBanner();
      updateEmergencyCard(true);
      updateCounts();
    });

    document.getElementById("startVIPRouteBtn").addEventListener("click", function () {
      console.log("Start VIP Route – placeholder");
    });

    document.getElementById("createDiversionForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var start = document.getElementById("startJunction").value;
      var end = document.getElementById("endJunction").value;
      var duration = parseInt(document.getElementById("duration").value, 10);
      createDiversion(start, end, duration);
      closeModal();
      document.getElementById("startJunction").value = "";
      document.getElementById("endJunction").value = "";
      document.getElementById("duration").value = "30";
    });

    document.querySelector(".im-modal-btn-cancel").addEventListener("click", closeModal);
    document.querySelector(".im-modal-backdrop").addEventListener("click", closeModal);

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-action='resolveEc']")) {
        var junction = state.emergencyJunction;
        var id = state.emergencyId || document.getElementById("ecId").textContent;
        state.emergencyActive = false;
        updateBanner();
        updateEmergencyCard(false);
        addToHistory({ id: id, type: "Emergency", junction: junction, status: "Resolved", date: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) });
        updateCounts();
      }
    });

    var resolveDivBtn = document.getElementById("resolveDiversionBtn");
    if (resolveDivBtn) {
      resolveDivBtn.addEventListener("click", function () {
        if (!state.diversionActive) return;
      var id = state.diversionId;
      var junction = (state.diversionJunctions && state.diversionJunctions[0]) ? state.diversionJunctions[0].replace(" Junction", "") : "—";
      addToHistory({ id: id, type: "Diversion", junction: junction, status: "Resolved", date: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) });
      state.diversionActive = false;
      state.diversionId = null;
      state.diversionRoute = null;
      state.diversionJunctions = [];
      updateDiversionCard();
      updateCounts();
      });
    }

    document.querySelectorAll("[data-action='viewEc']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        console.log("View EC details – placeholder");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
