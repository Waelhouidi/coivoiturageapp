/**
 * GreenMobility — Page Réserver un trajet
 * Contrôle capacité, prévention doublon, calcul total TND et sauvegarde LocalStorage
 */
(function () {
  "use strict";

  const {
    escapeHtml,
    formatDateFr,
    formatTnd,
    estimateCo2SavedKg,
    getAvailabilityBadge,
    generateReference,
    isPastDate,
    isValidEmail,
    isValidPhone,
    showToast
  } = window.GreenMobilityCommon;
  const {
    getRides,
    getRideById,
    addReservation,
    hasDuplicateReservation
  } = window.GreenMobilityStorage;

  const rideSelector = document.getElementById("ride-selector");
  const detailsContainer = document.getElementById("selected-ride-details");
  const seatsSelect = document.getElementById("seats-count");
  const bookingForm = document.getElementById("booking-form");
  const lastNameInput = document.getElementById("last-name");
  const firstNameInput = document.getElementById("first-name");
  const emailInput = document.getElementById("passenger-email");
  const phoneInput = document.getElementById("passenger-phone");
  const submitBtn = document.getElementById("confirm-booking-btn");
  const confirmationBanner = document.getElementById("booking-confirmation");
  const errorBanner = document.getElementById("booking-error-banner");

  let selectedRide = null;

  function setError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (message) {
      inputEl.classList.add("input-error");
      errEl.textContent = message;
      return false;
    }
    inputEl.classList.remove("input-error");
    errEl.textContent = "";
    return true;
  }

  function populateRideSelector(preselectedId) {
    const upcomingRides = getRides()
      .filter((r) => !isPastDate(r.date))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    if (upcomingRides.length === 0) {
      rideSelector.innerHTML = `<option value="">Aucun trajet à venir disponible</option>`;
      selectedRide = null;
      renderSelectedRide();
      return;
    }

    rideSelector.innerHTML = upcomingRides
      .map((r) => {
        const seatsLabel = r.remainingSeats > 0 ? `${r.remainingSeats} place(s)` : "Complet";
        return `<option value="${escapeHtml(r.id)}">${escapeHtml(r.departure)} → ${escapeHtml(r.destination)} (${escapeHtml(formatDateFr(r.date))} • ${escapeHtml(r.time)} — ${seatsLabel})</option>`;
      })
      .join("");

    const match =
      upcomingRides.find((r) => r.id === preselectedId) ||
      upcomingRides.find((r) => Number(r.remainingSeats) > 0) ||
      upcomingRides[0];

    rideSelector.value = match.id;
    selectedRide = match;
    renderSelectedRide();
  }

  function renderSelectedRide() {
    errorBanner.hidden = true;

    if (!selectedRide) {
      detailsContainer.innerHTML = `<p>Aucun trajet sélectionné.</p>`;
      seatsSelect.innerHTML = `<option value="">0 place</option>`;
      submitBtn.disabled = true;
      updateSummary();
      return;
    }

    const badge = getAvailabilityBadge(selectedRide);
    const remaining = Number(selectedRide.remainingSeats);

    detailsContainer.innerHTML = `
      <div style="padding:1rem; border-radius:var(--radius-sm); background:var(--bg-accent-soft); border:1px solid #bbf7d0;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.65rem; flex-wrap:wrap;">
          <strong style="font-size:1.05rem; color:var(--brand-deep);">${escapeHtml(selectedRide.departure)} → ${escapeHtml(selectedRide.destination)}</strong>
          <span class="badge ${badge.className}">${escapeHtml(badge.text)}</span>
        </div>
        <div class="ride-meta">
          <div class="ride-meta-item">📅 ${escapeHtml(formatDateFr(selectedRide.date))} à ${escapeHtml(selectedRide.time)}</div>
          <div class="ride-meta-item">👤 Conducteur : ${escapeHtml(selectedRide.driverName)}</div>
          <div class="ride-meta-item">📍 ${escapeHtml(selectedRide.meetingPoint)}</div>
          <div class="ride-meta-item">🚘 ${escapeHtml(selectedRide.vehicle || "Véhicule étudiant")}</div>
          <div class="ride-meta-item">💺 ${remaining} / ${Number(selectedRide.totalSeats)} places restantes</div>
          <div class="ride-meta-item">💰 ${escapeHtml(formatTnd(selectedRide.priceTnd))} / place</div>
        </div>
        <p style="margin:0.75rem 0 0; font-size:0.88rem; color:var(--text-secondary);">
          <strong>Conditions :</strong> ${escapeHtml(selectedRide.conditions || "Aucune précision particulière.")}
        </p>
      </div>
    `;

    if (remaining <= 0) {
      seatsSelect.innerHTML = `<option value="">Aucune place disponible</option>`;
      seatsSelect.disabled = true;
      submitBtn.disabled = true;
      errorBanner.textContent = "Ce trajet est complet. Veuillez choisir une autre offre dans la liste ci-dessus.";
      errorBanner.hidden = false;
    } else {
      seatsSelect.disabled = false;
      submitBtn.disabled = false;
      seatsSelect.innerHTML = Array.from({ length: remaining }, (_, idx) => {
        const count = idx + 1;
        return `<option value="${count}">${count} place${count > 1 ? "s" : ""}</option>`;
      }).join("");
    }

    updateSummary();
  }

  function updateSummary() {
    if (!selectedRide) {
      document.getElementById("sum-route").textContent = "—";
      document.getElementById("sum-datetime").textContent = "—";
      document.getElementById("sum-meeting").textContent = "—";
      document.getElementById("sum-qty").textContent = "—";
      document.getElementById("sum-unit-price").textContent = "—";
      document.getElementById("sum-co2").textContent = "—";
      document.getElementById("sum-total-tnd").textContent = "0 TND";
      return;
    }

    const qty = Number(seatsSelect.value || 0);
    const unitPrice = Number(selectedRide.priceTnd || 0);
    const total = qty * unitPrice;
    const co2 = qty > 0 ? estimateCo2SavedKg(selectedRide.distanceKm, qty) : 0;

    document.getElementById("sum-route").textContent = `${selectedRide.departure} → ${selectedRide.destination}`;
    document.getElementById("sum-datetime").textContent = `${formatDateFr(selectedRide.date)} • ${selectedRide.time}`;
    document.getElementById("sum-meeting").textContent = selectedRide.meetingPoint;
    document.getElementById("sum-qty").textContent = qty > 0 ? `${qty} place(s)` : "0 place";
    document.getElementById("sum-unit-price").textContent = formatTnd(unitPrice);
    document.getElementById("sum-co2").textContent = `~${co2} kg CO₂`;
    document.getElementById("sum-total-tnd").textContent = formatTnd(total);
  }

  function validateBooking() {
    let valid = true;
    errorBanner.hidden = true;

    if (!selectedRide || Number(selectedRide.remainingSeats) <= 0) {
      errorBanner.textContent = "Aucune place disponible pour ce trajet.";
      errorBanner.hidden = false;
      return false;
    }

    const qty = Number(seatsSelect.value);
    if (!Number.isInteger(qty) || qty < 1 || qty > Number(selectedRide.remainingSeats)) {
      valid = setError(seatsSelect, "err-seats-count", "Le nombre de places demandé dépasse la capacité restante.") && valid;
    } else {
      setError(seatsSelect, "err-seats-count", "");
    }

    if (!lastNameInput.value.trim() || lastNameInput.value.trim().length < 2) {
      valid = setError(lastNameInput, "err-last-name", "Veuillez saisir votre nom.") && valid;
    } else {
      setError(lastNameInput, "err-last-name", "");
    }

    if (!firstNameInput.value.trim() || firstNameInput.value.trim().length < 2) {
      valid = setError(firstNameInput, "err-first-name", "Veuillez saisir votre prénom.") && valid;
    } else {
      setError(firstNameInput, "err-first-name", "");
    }

    const emailVal = emailInput.value.trim();
    if (!isValidEmail(emailVal)) {
      valid = setError(emailInput, "err-passenger-email", "Veuillez saisir une adresse email valide.") && valid;
    } else if (hasDuplicateReservation(selectedRide.id, emailVal)) {
      valid =
        setError(
          emailInput,
          "err-passenger-email",
          "Une réservation active existe déjà avec cet email pour ce trajet."
        ) && valid;
      errorBanner.textContent =
        "Doublon détecté : cet email possède déjà une réservation active sur ce trajet.";
      errorBanner.hidden = false;
    } else {
      setError(emailInput, "err-passenger-email", "");
    }

    if (!isValidPhone(phoneInput.value)) {
      valid =
        setError(
          phoneInput,
          "err-passenger-phone",
          "Numéro tunisien invalide (8 chiffres commençant par 2, 4, 5, 7 ou 9)."
        ) && valid;
    } else {
      setError(phoneInput, "err-passenger-phone", "");
    }

    return valid;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const rideIdParam = params.get("id");
    populateRideSelector(rideIdParam);

    rideSelector.addEventListener("change", () => {
      selectedRide = getRideById(rideSelector.value);
      confirmationBanner.hidden = true;
      renderSelectedRide();
    });

    seatsSelect.addEventListener("change", updateSummary);

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      confirmationBanner.hidden = true;

      // Recharger l'état le plus récent depuis LocalStorage avant contrôle final
      selectedRide = getRideById(rideSelector.value);
      if (!validateBooking()) {
        showToast("Veuillez vérifier les informations du formulaire.");
        return;
      }

      const qty = Number(seatsSelect.value);
      const unitPrice = Number(selectedRide.priceTnd);
      const totalTnd = qty * unitPrice;

      const reservation = {
        id: `res-${Date.now()}`,
        reference: generateReference("GM-RES"),
        rideId: selectedRide.id,
        departure: selectedRide.departure,
        destination: selectedRide.destination,
        date: selectedRide.date,
        time: selectedRide.time,
        driverName: selectedRide.driverName,
        seats: qty,
        unitPriceTnd: unitPrice,
        totalTnd,
        distanceKm: Number(selectedRide.distanceKm || 60),
        passengerFirstName: firstNameInput.value.trim(),
        passengerLastName: lastNameInput.value.trim(),
        passengerEmail: emailInput.value.trim(),
        passengerPhone: phoneInput.value.trim(),
        status: "Confirmée",
        createdAt: new Date().toISOString().slice(0, 10)
      };

      addReservation(reservation);
      populateRideSelector(selectedRide.id);
      errorBanner.hidden = true;

      confirmationBanner.innerHTML = `
        <strong>Réservation simulée confirmée !</strong><br>
        Référence : <strong>${escapeHtml(reservation.reference)}</strong> —
        ${qty} place(s) réservée(s) sur <strong>${escapeHtml(reservation.departure)} → ${escapeHtml(reservation.destination)}</strong>
        (${escapeHtml(formatDateFr(reservation.date))} à ${escapeHtml(reservation.time)}) pour un total simulé de <strong>${escapeHtml(formatTnd(totalTnd))}</strong>.<br>
        <div style="margin-top:0.65rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
          <a href="mes-trajets.html" class="btn btn-primary btn-sm">Consulter Mes trajets</a>
          <a href="rechercher.html" class="btn btn-secondary btn-sm">Rechercher un autre trajet</a>
        </div>
      `;
      confirmationBanner.hidden = false;
      confirmationBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
      bookingForm.reset();
      showToast(`Réservation ${reservation.reference} enregistrée !`);
    });
  });
})();
