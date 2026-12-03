/**
 * GreenMobility — Page Mes trajets et statistiques
 * Lecture/filtrage/suppression LocalStorage, bilan financier & CO2, graphiques SVG/CSS
 */
(function () {
  "use strict";

  const {
    escapeHtml,
    formatDateFr,
    formatTnd,
    estimateCo2SavedKg,
    estimateSoloCostTnd,
    isPastDate,
    showToast
  } = window.GreenMobilityCommon;
  const {
    getRides,
    getReservations,
    cancelReservation,
    deleteReservationRecord,
    deleteRide,
    resetDemoData
  } = window.GreenMobilityStorage;

  const statusFilter = document.getElementById("status-filter");
  const reservationsContainer = document.getElementById("my-reservations-container");
  const offersContainer = document.getElementById("my-offers-container");

  function computeEffectiveReservationStatus(res) {
    if (res.status === "Annulée") return "Annulée";
    if (isPastDate(res.date) || res.status === "Terminée") return "Terminée";
    return "Confirmée";
  }

  function computeEffectiveOfferStatus(ride) {
    if (isPastDate(ride.date)) return "Terminé";
    if (Number(ride.remainingSeats) <= 0) return "Complet";
    return "Publié";
  }

  function getStatusBadgeClass(status) {
    if (status === "Confirmée" || status === "Publié") return "badge-success";
    if (status === "Complet") return "badge-warning";
    if (status === "Annulée") return "badge-danger";
    return "badge-neutral";
  }

  function calculateStats(reservations, offers) {
    const activeReservations = reservations.filter(
      (r) => computeEffectiveReservationStatus(r) !== "Annulée"
    );

    const spentTnd = activeReservations.reduce((sum, r) => sum + Number(r.totalTnd || 0), 0);

    // CO2 évité sur les réservations actives + places occupées sur les offres du conducteur simulé
    const co2FromReservations = activeReservations.reduce(
      (sum, r) => sum + estimateCo2SavedKg(r.distanceKm || 60, r.seats || 1),
      0
    );

    const co2FromOffers = offers.reduce((sum, ride) => {
      const occupiedSeats = Math.max(0, Number(ride.totalSeats) - Number(ride.remainingSeats));
      return sum + estimateCo2SavedKg(ride.distanceKm || 60, occupiedSeats);
    }, 0);

    const totalCo2Saved = Number((co2FromReservations + co2FromOffers).toFixed(1));

    // Économies financières estimées par rapport à un trajet solo en voiture
    const soloEquivalentCost = activeReservations.reduce(
      (sum, r) => sum + estimateSoloCostTnd(r.distanceKm || 60) * Number(r.seats || 1),
      0
    );
    const estimatedSavings = Math.max(0, Number((soloEquivalentCost - spentTnd).toFixed(1)));

    return {
      activeResCount: activeReservations.length,
      offersCount: offers.length,
      totalTrips: activeReservations.length + offers.length,
      spentTnd,
      totalCo2Saved,
      estimatedSavings,
      co2FromReservations: Number(co2FromReservations.toFixed(1)),
      co2FromOffers: Number(co2FromOffers.toFixed(1))
    };
  }

  function renderStatsAndCharts(stats, reservations, offers) {
    document.getElementById("stat-total-trips").textContent = String(stats.totalTrips);
    document.getElementById("stat-trips-breakdown").textContent =
      `${stats.activeResCount} réservé(s) • ${stats.offersCount} proposé(s)`;
    document.getElementById("stat-spent-tnd").textContent = formatTnd(stats.spentTnd);
    document.getElementById("stat-co2-kg").textContent = `${stats.totalCo2Saved} kg`;
    document.getElementById("stat-savings-tnd").textContent = formatTnd(stats.estimatedSavings);

    // Graphique SVG comparatif : Émissions solo théoriques vs Covoiturage évité
    const soloEmissions = Math.max(stats.totalCo2Saved * 1.45, 10);
    const carpoolEmissions = Math.max(0, Number((soloEmissions - stats.totalCo2Saved).toFixed(1)));
    const maxVal = Math.max(soloEmissions, 1);

    const soloHeight = Math.round((soloEmissions / maxVal) * 120);
    const carpoolHeight = Math.round((carpoolEmissions / maxVal) * 120);
    const savedHeight = Math.round((stats.totalCo2Saved / maxVal) * 120);

    document.getElementById("svg-co2-chart").innerHTML = `
      <svg viewBox="0 0 420 205" role="img" aria-label="Comparatif des émissions de CO2 en kilogrammes">
        <rect x="0" y="0" width="420" height="205" rx="12" fill="var(--bg-muted)" stroke="var(--border-color)"/>
        <line x1="36" y1="155" x2="392" y2="155" stroke="#94a3b8" stroke-width="1.5"/>

        <!-- Barre Solo -->
        <rect x="72" y="${155 - soloHeight}" width="64" height="${soloHeight}" rx="8" fill="#cbd5e1"/>
        <text x="104" y="${147 - soloHeight}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-secondary)">${soloEmissions.toFixed(1)} kg</text>
        <text x="104" y="176" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text-muted)">Trajets solo</text>

        <!-- Barre Covoiturage -->
        <rect x="180" y="${155 - carpoolHeight}" width="64" height="${carpoolHeight}" rx="8" fill="#15803d"/>
        <text x="212" y="${147 - carpoolHeight}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--brand-secondary)">${carpoolEmissions.toFixed(1)} kg</text>
        <text x="212" y="176" text-anchor="middle" font-size="12" font-weight="600" fill="var(--brand-secondary)">Empreinte restante</text>

        <!-- Barre CO2 évité -->
        <rect x="288" y="${155 - savedHeight}" width="64" height="${savedHeight}" rx="8" fill="#24D26D"/>
        <text x="320" y="${147 - savedHeight}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--brand-deep)">${stats.totalCo2Saved.toFixed(1)} kg</text>
        <text x="320" y="176" text-anchor="middle" font-size="12" font-weight="600" fill="var(--brand-deep)">CO₂ évité</text>
      </svg>
    `;

    // Graphique CSS : Barres de progression d'activité
    const confirmedCount = reservations.filter((r) => computeEffectiveReservationStatus(r) === "Confirmée").length;
    const completedCount =
      reservations.filter((r) => computeEffectiveReservationStatus(r) === "Terminée").length +
      offers.filter((o) => computeEffectiveOfferStatus(o) === "Terminé").length;
    const activeOffersCount = offers.filter((o) => computeEffectiveOfferStatus(o) !== "Terminé").length;
    const cancelledCount = reservations.filter((r) => computeEffectiveReservationStatus(r) === "Annulée").length;
    const denominator = Math.max(confirmedCount + completedCount + activeOffersCount + cancelledCount, 1);

    const bars = [
      { label: "Réservations à venir", value: confirmedCount },
      { label: "Offres actives proposées", value: activeOffersCount },
      { label: "Trajets terminés", value: completedCount },
      { label: "Réservations annulées", value: cancelledCount }
    ];

    document.getElementById("css-activity-bars").innerHTML = bars
      .map((item) => {
        const pct = Math.round((item.value / denominator) * 100);
        return `
          <div class="chart-bar-item">
            <div class="chart-bar-header">
              <span>${escapeHtml(item.label)}</span>
              <span>${item.value} (${pct}%)</span>
            </div>
            <div class="chart-bar-track">
              <div class="chart-bar-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function matchesFilter(statusText, filterValue) {
    if (filterValue === "all") return true;
    if (filterValue === "upcoming") {
      return statusText === "Confirmée" || statusText === "Publié" || statusText === "Complet";
    }
    if (filterValue === "completed") {
      return statusText === "Terminée" || statusText === "Terminé";
    }
    if (filterValue === "cancelled") {
      return statusText === "Annulée";
    }
    return true;
  }

  function renderReservations(reservations, filterValue) {
    const filtered = reservations.filter((r) =>
      matchesFilter(computeEffectiveReservationStatus(r), filterValue)
    );

    if (filtered.length === 0) {
      reservationsContainer.innerHTML = `
        <div class="empty-state">
          <p style="margin:0;">Aucune réservation ne correspond à ce filtre.</p>
        </div>
      `;
      return;
    }

    reservationsContainer.innerHTML = `
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Parcours</th>
              <th>Date &amp; heure</th>
              <th>Conducteur</th>
              <th>Places / Total</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((res) => {
                const status = computeEffectiveReservationStatus(res);
                const badgeClass = getStatusBadgeClass(status);
                const isFutureConfirmed = status === "Confirmée" && !isPastDate(res.date);

                return `
                  <tr>
                    <td><strong>${escapeHtml(res.reference)}</strong></td>
                    <td>${escapeHtml(res.departure)} → ${escapeHtml(res.destination)}</td>
                    <td>${escapeHtml(formatDateFr(res.date))}<br><small>${escapeHtml(res.time)}</small></td>
                    <td>${escapeHtml(res.driverName)}</td>
                    <td>${Number(res.seats)} place(s)<br><strong>${escapeHtml(formatTnd(res.totalTnd))}</strong></td>
                    <td><span class="badge ${badgeClass}">${escapeHtml(status)} (simulé)</span></td>
                    <td>
                      <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                        ${
                          isFutureConfirmed
                            ? `<button type="button" class="btn btn-danger btn-sm cancel-res-btn" data-id="${escapeHtml(res.id)}">Annuler</button>`
                            : `<button type="button" class="btn btn-secondary btn-sm delete-res-btn" data-id="${escapeHtml(res.id)}">Supprimer</button>`
                        }
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    reservationsContainer.querySelectorAll(".cancel-res-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = getReservations().find((r) => r.id === btn.dataset.id);
        if (!target) return;
        if (
          window.confirm(
            `Confirmer l'annulation de votre réservation ${target.reference} (${target.departure} → ${target.destination}) ? Les places seront restituées au trajet.`
          )
        ) {
          cancelReservation(target.id);
          refreshAll();
          showToast(`Réservation ${target.reference} annulée et places restituées.`);
        }
      });
    });

    reservationsContainer.querySelectorAll(".delete-res-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = getReservations().find((r) => r.id === btn.dataset.id);
        if (!target) return;
        if (window.confirm(`Supprimer l'entrée historique ${target.reference} de votre liste ?`)) {
          deleteReservationRecord(target.id);
          refreshAll();
          showToast(`Entrée ${target.reference} supprimée.`);
        }
      });
    });
  }

  function renderUserOffers(offers, filterValue) {
    const filtered = offers.filter((o) =>
      matchesFilter(computeEffectiveOfferStatus(o), filterValue)
    );

    if (filtered.length === 0) {
      offersContainer.innerHTML = `
        <div class="empty-state">
          <p style="margin:0;">Aucun trajet proposé ne correspond à ce filtre.</p>
        </div>
      `;
      return;
    }

    offersContainer.innerHTML = `
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Parcours</th>
              <th>Date &amp; heure</th>
              <th>Places restantes</th>
              <th>Tarif</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((ride) => {
                const status = computeEffectiveOfferStatus(ride);
                const badgeClass = getStatusBadgeClass(status);
                const isFuture = !isPastDate(ride.date);

                return `
                  <tr>
                    <td><strong>${escapeHtml(ride.reference)}</strong></td>
                    <td>${escapeHtml(ride.departure)} → ${escapeHtml(ride.destination)}</td>
                    <td>${escapeHtml(formatDateFr(ride.date))}<br><small>${escapeHtml(ride.time)}</small></td>
                    <td>${Number(ride.remainingSeats)} / ${Number(ride.totalSeats)}</td>
                    <td><strong>${escapeHtml(formatTnd(ride.priceTnd))}</strong></td>
                    <td><span class="badge ${badgeClass}">${escapeHtml(status)}</span></td>
                    <td>
                      <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                        ${
                          isFuture
                            ? `<a href="proposer.html?edit=${encodeURIComponent(ride.id)}" class="btn btn-secondary btn-sm">Modifier</a>`
                            : ""
                        }
                        <button type="button" class="btn btn-danger btn-sm withdraw-offer-btn" data-id="${escapeHtml(ride.id)}">Retirer</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    offersContainer.querySelectorAll(".withdraw-offer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const offer = getRides().find((r) => r.id === btn.dataset.id);
        if (!offer) return;
        if (
          window.confirm(
            `Confirmer le retrait définitif de votre offre ${offer.reference} (${offer.departure} → ${offer.destination}) ?`
          )
        ) {
          deleteRide(offer.id);
          refreshAll();
          showToast(`Offre ${offer.reference} retirée.`);
        }
      });
    });
  }

  function refreshAll() {
    const reservations = getReservations();
    const userOffers = getRides().filter((r) => r.isUserOffer);
    const filterValue = statusFilter.value;

    const stats = calculateStats(reservations, userOffers);
    renderStatsAndCharts(stats, reservations, userOffers);
    renderReservations(reservations, filterValue);
    renderUserOffers(userOffers, filterValue);
  }

  document.addEventListener("DOMContentLoaded", () => {
    statusFilter.addEventListener("change", refreshAll);

    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      if (
        window.confirm(
          "Réinitialiser toutes les données locales (trajets et réservations) vers le jeu de démonstration initial ?"
        )
      ) {
        resetDemoData();
        refreshAll();
        showToast("Données de démonstration réinitialisées.");
      }
    });

    refreshAll();
  });
})();
