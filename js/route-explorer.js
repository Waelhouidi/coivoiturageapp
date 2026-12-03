/**
 * GreenMobility — Explorateur interactif des trajets & Carte SVG de Tunisie
 * Section "Où voulez-vous aller ?"
 */
(function () {
  "use strict";

  const { escapeHtml, formatTnd, estimateCo2SavedKg, isPastDate } = window.GreenMobilityCommon;
  const { getRides } = window.GreenMobilityStorage;

  const CITY_COORDS = {
    Bizerte: { x: 195.7, y: 14.0, label: "Bizerte", anchor: "end", dx: -7, dy: 4 },
    Tunis: { x: 208.5, y: 37.2, label: "Tunis", anchor: "end", dx: -7, dy: 3 },
    Nabeul: { x: 231.3, y: 54.4, label: "Nabeul", anchor: "start", dx: 7, dy: -1 },
    Hammamet: { x: 225.5, y: 57.5, label: "Hammamet", anchor: "end", dx: -7, dy: 5 },
    Enfidha: { x: 216.8, y: 70.1, label: "Enfidha", anchor: "end", dx: -7, dy: 3 },
    Kantaoui: { x: 225.5, y: 82.0, label: "Kantaoui", anchor: "end", dx: -7, dy: -2 },
    Sousse: { x: 227.6, y: 84.9, label: "Sousse", anchor: "end", dx: -7, dy: 4 },
    Msaken: { x: 224.0, y: 91.5, label: "Msaken", anchor: "end", dx: -7, dy: 6 },
    Kairouan: { x: 204.5, y: 92.3, label: "Kairouan", anchor: "end", dx: -7, dy: 3 },
    Monastir: { x: 236.5, y: 87.9, label: "Monastir", anchor: "start", dx: 7, dy: 3 },
    Mahdia: { x: 245.0, y: 101.1, label: "Mahdia", anchor: "start", dx: 7, dy: 3 },
    Sfax: { x: 232.6, y: 138.5, label: "Sfax", anchor: "end", dx: -7, dy: 3 },
    Gabes: { x: 205.2, y: 180.9, label: "Gabès", anchor: "end", dx: -7, dy: 3 }
  };

  function resolveCityKey(name) {
    const lower = String(name || "").toLowerCase();
    if (lower.includes("sousse") || lower.includes("polytechnique")) return "Sousse";
    if (lower.includes("tunis") || lower.includes("ariana")) return "Tunis";
    if (lower.includes("monastir")) return "Monastir";
    if (lower.includes("mahdia")) return "Mahdia";
    if (lower.includes("kairouan")) return "Kairouan";
    if (lower.includes("hammamet")) return "Hammamet";
    if (lower.includes("nabeul")) return "Nabeul";
    if (lower.includes("sfax")) return "Sfax";
    if (lower.includes("enfidha")) return "Enfidha";
    if (lower.includes("msaken")) return "Msaken";
    if (lower.includes("bizerte")) return "Bizerte";
    if (lower.includes("kantaoui")) return "Kantaoui";
    if (lower.includes("gab")) return "Gabes";
    return "Sousse";
  }

  function buildUniqueRoutes(rides) {
    const upcoming = rides
      .filter((r) => !isPastDate(r.date))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || Number(a.priceTnd) - Number(b.priceTnd));

    const seen = new Set();
    const routes = [];

    upcoming.forEach((ride) => {
      const depKey = resolveCityKey(ride.departure);
      const destKey = resolveCityKey(ride.destination);
      const pairKey = `${depKey}|${destKey}`;
      if (seen.has(pairKey)) return;
      seen.add(pairKey);

      routes.push({
        id: ride.id,
        departure: ride.departure,
        destination: ride.destination,
        depKey,
        destKey,
        distanceKm: Number(ride.distanceKm || 60),
        duration: ride.duration || "1h 00min",
        priceTnd: Number(ride.priceTnd || 0),
        remainingSeats: Number(ride.remainingSeats || 0)
      });
    });

    return routes;
  }

  function initRouteExplorer() {
    const section = document.getElementById("route-explorer-section");
    const tbody = document.getElementById("route-explorer-tbody");
    const markersGroup = document.getElementById("map-city-markers");
    const routePath = document.getElementById("map-route-path");
    const routeGlow = document.getElementById("map-route-glow");
    const toggleCitiesBtn = document.getElementById("toggle-all-cities-btn");
    const citiesDrawer = document.getElementById("all-cities-drawer");
    const citiesChipsEl = document.getElementById("cities-filter-chips");

    if (!section || !tbody || !markersGroup || !routePath) return;

    const allRoutes = buildUniqueRoutes(getRides());
    if (allRoutes.length === 0) return;

    let isExpanded = false;
    let activeCityFilter = "ALL";
    let selectedRouteId = allRoutes[0].id;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getVisibleRoutes() {
      const filtered =
        activeCityFilter === "ALL"
          ? allRoutes
          : allRoutes.filter(
              (r) => r.depKey === activeCityFilter || r.destKey === activeCityFilter
            );
      return isExpanded || activeCityFilter !== "ALL" ? filtered : filtered.slice(0, 6);
    }

    function renderCityChips() {
      const usedKeys = Array.from(
        new Set(allRoutes.flatMap((r) => [r.depKey, r.destKey]))
      ).sort((a, b) => a.localeCompare(b, "fr"));

      const chips = [{ key: "ALL", label: "Toutes" }].concat(
        usedKeys.map((k) => ({ key: k, label: CITY_COORDS[k] ? CITY_COORDS[k].label : k }))
      );

      citiesChipsEl.innerHTML = chips
        .map(
          (chip) => `
          <button
            type="button"
            class="city-chip ${activeCityFilter === chip.key ? "active" : ""}"
            data-city="${escapeHtml(chip.key)}"
          >
            ${escapeHtml(chip.label)}
          </button>
        `
        )
        .join("");

      citiesChipsEl.querySelectorAll(".city-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCityFilter = btn.dataset.city;
          const visible = getVisibleRoutes();
          if (visible.length > 0 && !visible.some((r) => r.id === selectedRouteId)) {
            selectedRouteId = visible[0].id;
          }
          renderCityChips();
          renderTable();
          updateMap();
        });
      });
    }

    function renderTable() {
      const visible = getVisibleRoutes();

      tbody.innerHTML = visible
        .map((route) => {
          const isSelected = route.id === selectedRouteId;
          return `
            <tr
              class="route-row ${isSelected ? "is-selected" : ""}"
              data-route-id="${escapeHtml(route.id)}"
              tabindex="0"
              role="button"
              aria-selected="${String(isSelected)}"
            >
              <td>
                <div class="route-pair">
                  <span>${escapeHtml(route.departure)}</span>
                  <span class="route-pair-arrow" aria-hidden="true">→</span>
                  <span>${escapeHtml(route.destination)}</span>
                </div>
              </td>
              <td class="route-muted-cell">${route.distanceKm} km</td>
              <td class="route-muted-cell">${escapeHtml(route.duration)}</td>
              <td class="route-price-cell">${escapeHtml(formatTnd(route.priceTnd))}</td>
              <td class="route-action-cell">
                <a
                  href="rechercher.html?id=${encodeURIComponent(route.id)}"
                  class="route-voir-link"
                  aria-label="Voir le trajet ${escapeHtml(route.departure)} vers ${escapeHtml(route.destination)}"
                >
                  VOIR →
                </a>
              </td>
            </tr>
          `;
        })
        .join("");

      tbody.querySelectorAll(".route-row").forEach((row) => {
        const selectHandler = () => {
          selectedRouteId = row.dataset.routeId;
          renderTable();
          updateMap();
        };

        row.addEventListener("click", (e) => {
          if (e.target.closest(".route-voir-link")) return;
          selectHandler();
        });

        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectHandler();
          }
        });
      });
    }

    function renderCityMarkers(depKey, destKey) {
      markersGroup.innerHTML = Object.entries(CITY_COORDS)
        .map(([key, c]) => {
          const isDep = key === depKey;
          const isDest = key === destKey;
          const cls = [
            "map-city-group",
            isDep ? "is-departure" : "",
            isDest ? "is-destination" : ""
          ]
            .filter(Boolean)
            .join(" ");

          const radius = isDep || isDest ? 4.4 : 2.7;
          const pulse =
            isDep || isDest
              ? `<circle class="map-city-pulse" cx="${c.x}" cy="${c.y}" r="9.5"/>`
              : "";

          return `
            <g class="${cls}" data-city-key="${escapeHtml(key)}">
              ${pulse}
              <circle class="map-city-dot" cx="${c.x}" cy="${c.y}" r="${radius}"/>
              <text
                class="map-city-label"
                x="${c.x + c.dx}"
                y="${c.y + c.dy}"
                text-anchor="${c.anchor}"
              >${escapeHtml(c.label)}</text>
            </g>
          `;
        })
        .join("");

      markersGroup.querySelectorAll(".map-city-group").forEach((group) => {
        group.addEventListener("click", () => {
          const cityKey = group.dataset.cityKey;
          const match = allRoutes.find(
            (r) => r.depKey === cityKey || r.destKey === cityKey
          );
          if (!match) return;
          selectedRouteId = match.id;
          if (!getVisibleRoutes().some((r) => r.id === match.id)) {
            isExpanded = true;
            toggleCitiesBtn.setAttribute("aria-expanded", "true");
            citiesDrawer.hidden = false;
          }
          renderTable();
          updateMap();
        });
      });
    }

    function updateMap() {
      const route = allRoutes.find((r) => r.id === selectedRouteId) || allRoutes[0];
      if (!route) return;

      const p1 = CITY_COORDS[route.depKey] || CITY_COORDS.Sousse;
      const p2 = CITY_COORDS[route.destKey] || CITY_COORDS.Tunis;

      document.getElementById("map-dep-name").textContent = p1.label;
      document.getElementById("map-dest-name").textContent = p2.label;
      document.getElementById("map-route-distance").textContent = `${route.distanceKm} km`;
      document.getElementById("map-route-duration").textContent = route.duration;
      document.getElementById("map-route-price").textContent = formatTnd(route.priceTnd);
      document.getElementById("map-route-co2").textContent = `🌱 ~${estimateCo2SavedKg(route.distanceKm, 1)} kg CO₂ évité / place`;

      const reserveLink = document.getElementById("map-reserve-link");
      if (route.remainingSeats > 0) {
        reserveLink.href = `reserver.html?id=${encodeURIComponent(route.id)}`;
        reserveLink.textContent = "Réserver ce trajet →";
      } else {
        reserveLink.href = `rechercher.html?id=${encodeURIComponent(route.id)}`;
        reserveLink.textContent = "Voir les détails →";
      }

      // Courbe de Bézier quadratique douce entre départ et arrivée
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const curveOffset = Math.min(20, Math.max(8, Math.hypot(dx, dy) * 0.2));
      const ctrlX = midX - (dy >= 0 ? curveOffset : -curveOffset) * 0.45;
      const ctrlY = midY - curveOffset * 0.35;

      const pathData = `M ${p1.x} ${p1.y} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${p2.x} ${p2.y}`;
      routeGlow.setAttribute("d", pathData);
      routePath.setAttribute("d", pathData);

      // Animation SVG stroke-dasharray / stroke-dashoffset
      const length = typeof routePath.getTotalLength === "function" ? routePath.getTotalLength() : 160;
      routePath.style.transition = "none";
      routePath.style.strokeDasharray = `${length}`;
      routePath.style.strokeDashoffset = prefersReducedMotion ? "0" : `${length}`;

      if (!prefersReducedMotion) {
        routePath.getBoundingClientRect();
        routePath.style.transition = "stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
        routePath.style.strokeDashoffset = "0";
      }

      renderCityMarkers(route.depKey, route.destKey);
    }

    function initEntranceAnimation() {
      if (prefersReducedMotion) return;
      const card = document.getElementById("route-explorer-card");
      if (!card) return;

      if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.gsap.from(".route-explorer-header, #route-explorer-card", {
          opacity: 0,
          y: 28,
          duration: 0.65,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true
          }
        });
      }
    }

    toggleCitiesBtn.addEventListener("click", () => {
      isExpanded = !isExpanded;
      toggleCitiesBtn.setAttribute("aria-expanded", String(isExpanded));
      citiesDrawer.hidden = !isExpanded;
      if (!isExpanded && activeCityFilter !== "ALL") {
        activeCityFilter = "ALL";
      }
      renderCityChips();
      renderTable();
      updateMap();
    });

    renderCityChips();
    renderTable();
    updateMap();
    initEntranceAnimation();
  }

  document.addEventListener("DOMContentLoaded", initRouteExplorer);
})();
