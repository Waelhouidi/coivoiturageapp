/**
 * GreenMobility — Page Rechercher un trajet
 * Filtrage multicritères (Array.filter), tri (Array.sort), fiche détaillée en modale
 */
(function () {
  "use strict";

  const {
    escapeHtml,
    formatDateFr,
    formatTnd,
    estimateCo2SavedKg,
    getAvailabilityBadge,
    isPastDate
  } = window.GreenMobilityCommon;
  const { getRides } = window.GreenMobilityStorage;

  let allRides = [];

  const keywordInput = document.getElementById("filter-keyword");
  const departureSelect = document.getElementById("filter-departure");
  const destinationSelect = document.getElementById("filter-destination");
  const dateInput = document.getElementById("filter-date");
  const maxPriceInput = document.getElementById("filter-max-price");
  const sortSelect = document.getElementById("sort-select");
  const catalogEl = document.getElementById("rides-catalog");
  const emptyEl = document.getElementById("empty-results");
  const countEl = document.getElementById("results-count");

  const modalEl = document.getElementById("ride-detail-modal");
  const modalTitleEl = document.getElementById("modal-ride-title");
  const modalRefEl = document.getElementById("modal-ride-ref");
  const modalBodyEl = document.getElementById("modal-ride-body");

  function populateSelectOptions(rides) {
    const departures = Array.from(new Set(rides.map((r) => r.departure))).sort((a, b) =>
      a.localeCompare(b, "fr")
    );
    const destinations = Array.from(new Set(rides.map((r) => r.destination))).sort((a, b) =>
      a.localeCompare(b, "fr")
    );

    departureSelect.innerHTML =
      `<option value="">Tous les départs</option>` +
      departures.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");

    destinationSelect.innerHTML =
      `<option value="">Toutes les destinations</option>` +
      destinations.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
  }

  function applyFiltersAndSort() {
    const keyword = keywordInput.value.trim().toLowerCase();
    const dep = departureSelect.value;
    const dest = destinationSelect.value;
    const date = dateInput.value;
    const maxPrice = maxPriceInput.value ? Number(maxPriceInput.value) : null;
    const sortBy = sortSelect.value;

    const filtered = allRides.filter((ride) => {
      if (isPastDate(ride.date)) return false;

      if (keyword) {
        const haystack = [
          ride.departure,
          ride.destination,
          ride.driverName,
          ride.meetingPoint,
          ride.reference
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }

      if (dep && ride.departure !== dep) return false;
      if (dest && ride.destination !== dest) return false;
      if (date && ride.date !== date) return false;
      if (maxPrice !== null && !Number.isNaN(maxPrice) && Number(ride.priceTnd) > maxPrice) {
        return false;
      }
      return true;
    });

    const sorted = filtered.slice().sort((a, b) => {
      if (sortBy === "price-asc") return Number(a.priceTnd) - Number(b.priceTnd);
      if (sortBy === "price-desc") return Number(b.priceTnd) - Number(a.priceTnd);
      if (sortBy === "date-desc") {
        return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
      }
      return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
    });

    renderCatalog(sorted);
  }

  function renderCatalog(rides) {
    const total = rides.length;
    countEl.textContent =
      total === 0
        ? "0 trajet trouvé"
        : total === 1
        ? "1 trajet disponible correspondant à votre recherche"
        : `${total} trajets trouvés`;

    if (total === 0) {
      catalogEl.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    catalogEl.innerHTML = rides
      .map((ride) => {
        const badge = getAvailabilityBadge(ride);
        const isFull = Number(ride.remainingSeats) <= 0;
        const co2 = estimateCo2SavedKg(ride.distanceKm, 1);

        return `
          <article class="card card-interactive ride-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.65rem;">
                <span class="badge ${badge.className}">${escapeHtml(badge.text)}</span>
                <span style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">${escapeHtml(ride.reference)}</span>
              </div>
              <div class="ride-route" style="margin-bottom:0.75rem;">
                <span>${escapeHtml(ride.departure)}</span>
                <span class="ride-arrow" aria-hidden="true">→</span>
                <span>${escapeHtml(ride.destination)}</span>
              </div>
              <div class="ride-meta">
                <div class="ride-meta-item">📅 ${escapeHtml(formatDateFr(ride.date))}</div>
                <div class="ride-meta-item">🕒 ${escapeHtml(ride.time)}</div>
                <div class="ride-meta-item">👤 ${escapeHtml(ride.driverName)}</div>
                <div class="ride-meta-item">💺 ${Number(ride.remainingSeats)} / ${Number(ride.totalSeats)} places</div>
                <div class="ride-meta-item" style="grid-column:1 / -1;">📍 ${escapeHtml(ride.meetingPoint)}</div>
              </div>
            </div>

            <div class="ride-footer">
              <div>
                <div class="ride-price">${escapeHtml(formatTnd(ride.priceTnd))} <span>/ place</span></div>
                <div style="font-size:0.78rem; color:var(--brand-secondary); font-weight:600;">🌱 ~${co2} kg CO₂ évités</div>
              </div>
              <div style="display:flex; gap:0.45rem;">
                <button type="button" class="btn btn-secondary btn-sm detail-btn" data-id="${escapeHtml(ride.id)}">
                  Fiche détaillée
                </button>
                ${
                  isFull
                    ? `<button type="button" class="btn btn-secondary btn-sm" disabled>Complet</button>`
                    : `<a href="reserver.html?id=${encodeURIComponent(ride.id)}" class="btn btn-primary btn-sm">Réserver</a>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    catalogEl.querySelectorAll(".detail-btn").forEach((btn) => {
      btn.addEventListener("click", () => openDetailModal(btn.dataset.id));
    });
  }

  function openDetailModal(rideId) {
    const ride = allRides.find((r) => r.id === rideId);
    if (!ride) return;

    const badge = getAvailabilityBadge(ride);
    const isFull = Number(ride.remainingSeats) <= 0 || isPastDate(ride.date);
    const co2 = estimateCo2SavedKg(ride.distanceKm, 1);

    modalRefEl.textContent = `${ride.reference} • ${badge.text}`;
    modalTitleEl.textContent = `${ride.departure} → ${ride.destination}`;

    modalBodyEl.innerHTML = `
      <div class="summary-row"><span>Date et heure de départ</span><strong>${escapeHtml(formatDateFr(ride.date))} à ${escapeHtml(ride.time)}</strong></div>
      <div class="summary-row"><span>Point de rencontre</span><strong>${escapeHtml(ride.meetingPoint)}</strong></div>
      <div class="summary-row"><span>Conducteur</span><strong>${escapeHtml(ride.driverName)} (${escapeHtml(ride.driverEmail)})</strong></div>
      <div class="summary-row"><span>Véhicule</span><strong>${escapeHtml(ride.vehicle || "Non précisé")}</strong></div>
      <div class="summary-row"><span>Durée &amp; distance estimées</span><strong>${escapeHtml(ride.duration || "—")} • ~${Number(ride.distanceKm || 0)} km</strong></div>
      <div class="summary-row"><span>Places disponibles</span><strong>${Number(ride.remainingSeats)} sur ${Number(ride.totalSeats)}</strong></div>
      <div class="summary-row"><span>Tarif par passager</span><strong>${escapeHtml(formatTnd(ride.priceTnd))}</strong></div>
      <div class="summary-row"><span>Impact écologique estimé</span><strong style="color:var(--brand-primary);">~${co2} kg de CO₂ évités par passager</strong></div>
      <div style="margin-top:1rem; padding:0.9rem; background:var(--bg-accent-soft); border-radius:var(--radius-sm); border:1px solid #bbf7d0;">
        <div style="font-weight:700; color:var(--brand-deep); margin-bottom:0.25rem;">Conditions et précisions du conducteur</div>
        <div style="font-size:0.92rem; color:var(--text-secondary);">${escapeHtml(ride.conditions || "Aucune précision particulière.")}</div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:0.65rem; margin-top:1.25rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" id="modal-secondary-close">Fermer</button>
        ${
          isFull
            ? `<button type="button" class="btn btn-primary" disabled>Indisponible</button>`
            : `<a href="reserver.html?id=${encodeURIComponent(ride.id)}" class="btn btn-primary">Réserver ce trajet</a>`
        }
      </div>
    `;

    modalEl.hidden = false;
    document.getElementById("modal-secondary-close").addEventListener("click", closeDetailModal);
    document.getElementById("modal-close-btn").focus();
  }

  function closeDetailModal() {
    modalEl.hidden = true;
  }

  function resetFilters() {
    keywordInput.value = "";
    departureSelect.value = "";
    destinationSelect.value = "";
    dateInput.value = "";
    maxPriceInput.value = "";
    sortSelect.value = "date-asc";
    applyFiltersAndSort();
  }

  document.addEventListener("DOMContentLoaded", () => {
    allRides = getRides();
    populateSelectOptions(allRides.filter((r) => !isPastDate(r.date)));

    [keywordInput, departureSelect, destinationSelect, dateInput, maxPriceInput, sortSelect].forEach(
      (el) => {
        el.addEventListener("input", applyFiltersAndSort);
        el.addEventListener("change", applyFiltersAndSort);
      }
    );

    document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);
    document.getElementById("empty-reset-btn").addEventListener("click", resetFilters);
    document.getElementById("modal-close-btn").addEventListener("click", closeDetailModal);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeDetailModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modalEl.hidden) closeDetailModal();
    });

    // Appliquer d'éventuels paramètres de recherche provenant de l'accueil (?dep=, ?dest=, ?date=)
    const params = new URLSearchParams(window.location.search);
    if (params.get("dep")) departureSelect.value = params.get("dep");
    if (params.get("dest")) destinationSelect.value = params.get("dest");
    if (params.get("date")) dateInput.value = params.get("date");

    applyFiltersAndSort();

    // Ouvrir automatiquement la fiche détaillée si ?id= est passé dans l'URL
    const preselectedId = params.get("id");
    if (preselectedId) {
      openDetailModal(preselectedId);
    }
  });
})();
