/**
 * GreenMobility — Logique de la page d'accueil
 * KPI dynamiques, carrousel manuel/automatique et trajets récents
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
  const { getRides, getReservations } = window.GreenMobilityStorage;

  let currentSlide = 0;
  let featuredRides = [];
  let autoPlayTimer = null;
  let isAutoPlaying = true;

  function renderKpis(rides, reservations) {
    const activeRides = rides.filter((r) => !isPastDate(r.date));
    const totalSeats = activeRides.reduce((sum, r) => sum + Number(r.remainingSeats || 0), 0);

    // Somme indicative du CO2 évité via les places déjà réservées sur le catalogue + réservations actives
    const bookedSeatsFromRides = rides.reduce(
      (sum, r) => sum + Math.max(0, Number(r.totalSeats || 0) - Number(r.remainingSeats || 0)) * Number(r.distanceKm || 50),
      0
    );
    const activeResKm = reservations
      .filter((res) => res.status !== "Annulée")
      .reduce((sum, res) => sum + Number(res.distanceKm || 50) * Number(res.seats || 1), 0);

    const co2Total = estimateCo2SavedKg(Math.max(bookedSeatsFromRides, activeResKm), 1);

    document.getElementById("kpi-rides-count").textContent = String(activeRides.length);
    document.getElementById("kpi-seats-count").textContent = String(totalSeats);
    document.getElementById("kpi-co2-count").textContent = `${co2Total.toFixed(1)} kg`;
  }

  function renderCarousel(rides) {
    const track = document.getElementById("carousel-track");
    const dotsContainer = document.getElementById("carousel-dots");
    featuredRides = rides.filter((r) => !isPastDate(r.date) && (r.featured || Number(r.remainingSeats) > 0)).slice(0, 5);

    if (featuredRides.length === 0) {
      track.innerHTML = `<div class="carousel-slide"><p>Aucun trajet mis en avant pour le moment.</p></div>`;
      dotsContainer.innerHTML = "";
      return;
    }

    track.innerHTML = featuredRides
      .map((ride) => {
        const badge = getAvailabilityBadge(ride);
        const co2 = estimateCo2SavedKg(ride.distanceKm, 1);
        return `
          <article class="carousel-slide">
            <div>
              <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap; margin-bottom:0.75rem;">
                <span class="badge badge-info">★ Trajet populaire</span>
                <span class="badge ${badge.className}">${escapeHtml(badge.text)}</span>
              </div>
              <h3 style="margin:0 0 0.5rem; font-size:1.45rem; color:var(--brand-deep);">
                ${escapeHtml(ride.departure)} → ${escapeHtml(ride.destination)}
              </h3>
              <p style="margin:0 0 1rem; color:var(--text-secondary);">
                Conducteur : <strong>${escapeHtml(ride.driverName)}</strong> • Véhicule : ${escapeHtml(ride.vehicle || "Citadine")}
              </p>
              <div class="ride-meta" style="max-width:480px;">
                <div class="ride-meta-item">📅 ${escapeHtml(formatDateFr(ride.date))}</div>
                <div class="ride-meta-item">🕒 ${escapeHtml(ride.time)} (${escapeHtml(ride.duration || "—")})</div>
                <div class="ride-meta-item">📍 ${escapeHtml(ride.meetingPoint)}</div>
                <div class="ride-meta-item">🌱 ~${co2} kg CO₂ évités / place</div>
              </div>
            </div>
            <div class="card featured-price-card" style="background:var(--bg-surface); text-align:center;">
              <div style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">Participation par place</div>
              <div class="featured-price-value" style="font-size:2rem; font-weight:800; color:var(--brand-primary-dark); margin:0.25rem 0 0.75rem;">
                ${escapeHtml(formatTnd(ride.priceTnd))}
              </div>
              <div style="display:flex; flex-direction:column; gap:0.55rem;">
                <a href="reserver.html?id=${encodeURIComponent(ride.id)}" class="btn btn-primary btn-sm">
                  Réserver ce trajet
                </a>
                <a href="rechercher.html?id=${encodeURIComponent(ride.id)}" class="btn btn-secondary btn-sm">
                  Voir la fiche détaillée
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    dotsContainer.innerHTML = featuredRides
      .map(
        (_, idx) =>
          `<button type="button" class="carousel-dot ${idx === 0 ? "active" : ""}" data-slide="${idx}" aria-label="Afficher le trajet ${idx + 1}"></button>`
      )
      .join("");

    dotsContainer.querySelectorAll(".carousel-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(Number(dot.dataset.slide));
      });
    });

    goToSlide(0);
  }

  function goToSlide(index) {
    if (featuredRides.length === 0) return;
    currentSlide = (index + featuredRides.length) % featuredRides.length;
    const track = document.getElementById("carousel-track");
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    document.querySelectorAll(".carousel-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentSlide);
    });

    document.dispatchEvent(new CustomEvent("gm:carouselSlide", { detail: { index: currentSlide } }));
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (!isAutoPlaying || featuredRides.length <= 1) return;
    autoPlayTimer = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 5000);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function renderRecentRides(rides) {
    const grid = document.getElementById("recent-rides-grid");
    const recent = rides
      .filter((r) => !isPastDate(r.date))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .slice(0, 6);

    grid.innerHTML = recent
      .map((ride) => {
        const badge = getAvailabilityBadge(ride);
        const isFull = Number(ride.remainingSeats) <= 0;
        return `
          <article class="card card-interactive ride-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem; margin-bottom:0.65rem;">
                <span class="badge ${badge.className}">${escapeHtml(badge.text)}</span>
                <span style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">${escapeHtml(ride.reference)}</span>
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
                <div class="ride-meta-item">🌱 ${estimateCo2SavedKg(ride.distanceKm, 1)} kg CO₂</div>
              </div>
            </div>
            <div class="ride-footer">
              <div class="ride-price">${escapeHtml(formatTnd(ride.priceTnd))} <span>/ place</span></div>
              <div style="display:flex; gap:0.45rem;">
                <a href="rechercher.html?id=${encodeURIComponent(ride.id)}" class="btn btn-secondary btn-sm">Détails</a>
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
  }

  function initHeroSearch(rides) {
    const depSelect = document.getElementById("hero-dep");
    const destSelect = document.getElementById("hero-dest");
    const dateInput = document.getElementById("hero-date");
    const swapBtn = document.getElementById("hero-swap-btn");
    const heroForm = document.getElementById("hero-search-form");

    if (!depSelect || !destSelect || !heroForm) return;

    const upcoming = rides.filter((r) => !isPastDate(r.date));
    const departures = Array.from(new Set(upcoming.map((r) => r.departure))).sort((a, b) =>
      a.localeCompare(b, "fr")
    );
    const destinations = Array.from(new Set(upcoming.map((r) => r.destination))).sort((a, b) =>
      a.localeCompare(b, "fr")
    );

    depSelect.innerHTML =
      `<option value="">Toutes les villes</option>` +
      departures.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

    destSelect.innerHTML =
      `<option value="">Toutes les destinations</option>` +
      destinations.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

    if (dateInput) {
      dateInput.min = window.GreenMobilityCommon.todayISO();
    }

    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const depVal = depSelect.value;
        const destVal = destSelect.value;
        if (destVal && Array.from(depSelect.options).some((o) => o.value === destVal)) {
          depSelect.value = destVal;
        } else {
          depSelect.value = "";
        }
        if (depVal && Array.from(destSelect.options).some((o) => o.value === depVal)) {
          destSelect.value = depVal;
        } else {
          destSelect.value = "";
        }
      });
    }

    heroForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      if (depSelect.value) params.set("dep", depSelect.value);
      if (destSelect.value) params.set("dest", destSelect.value);
      if (dateInput && dateInput.value) params.set("date", dateInput.value);
      const query = params.toString();
      window.location.href = query ? `rechercher.html?${query}` : "rechercher.html";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const rides = getRides();
    const reservations = getReservations();

    initHeroSearch(rides);
    renderKpis(rides, reservations);
    renderCarousel(rides);
    renderRecentRides(rides);
    startAutoPlay();

    const prevBtn = document.getElementById("carousel-prev");
    const nextBtn = document.getElementById("carousel-next");
    const toggleBtn = document.getElementById("carousel-toggle");
    const carouselEl = document.getElementById("featured-carousel");

    prevBtn.addEventListener("click", () => {
      goToSlide(currentSlide - 1);
      startAutoPlay();
    });

    nextBtn.addEventListener("click", () => {
      goToSlide(currentSlide + 1);
      startAutoPlay();
    });

    toggleBtn.addEventListener("click", () => {
      isAutoPlaying = !isAutoPlaying;
      toggleBtn.setAttribute("aria-pressed", String(isAutoPlaying));
      toggleBtn.textContent = isAutoPlaying ? "Pause auto" : "Lecture auto";
      if (isAutoPlaying) startAutoPlay();
      else stopAutoPlay();
    });

    carouselEl.addEventListener("mouseenter", stopAutoPlay);
    carouselEl.addEventListener("mouseleave", startAutoPlay);
  });
})();
