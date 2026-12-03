/**
 * GreenMobility — Page Proposer un trajet
 * Validation formulaire, prévisualisation avant publication, LocalStorage, modification & retrait
 */
(function () {
  "use strict";

  const { CITIES, estimateDistanceKm } = window.GreenMobilityData;
  const {
    escapeHtml,
    todayISO,
    formatDateFr,
    formatTnd,
    estimateCo2SavedKg,
    generateReference,
    isValidEmail,
    getAvailabilityBadge,
    showToast
  } = window.GreenMobilityCommon;
  const { getRides, getRideById, addRide, updateRide, deleteRide } = window.GreenMobilityStorage;

  const form = document.getElementById("offer-form");
  const editRideIdInput = document.getElementById("edit-ride-id");
  const driverNameInput = document.getElementById("driver-name");
  const driverEmailInput = document.getElementById("driver-email");
  const vehicleInput = document.getElementById("vehicle");
  const departureInput = document.getElementById("departure");
  const destinationInput = document.getElementById("destination");
  const dateInput = document.getElementById("ride-date");
  const timeInput = document.getElementById("ride-time");
  const meetingPointInput = document.getElementById("meeting-point");
  const seatsInput = document.getElementById("seats");
  const priceInput = document.getElementById("price-tnd");
  const conditionsInput = document.getElementById("conditions");

  const previewBox = document.getElementById("preview-confirm-box");
  const confirmationEl = document.getElementById("offer-confirmation");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");
  const confirmPublishBtn = document.getElementById("confirm-publish-btn");

  let validatedDraft = null;

  function populateCitiesDatalist() {
    const datalist = document.getElementById("cities-datalist");
    datalist.innerHTML = CITIES.map((city) => `<option value="${escapeHtml(city)}"></option>`).join("");
  }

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

  function updateLivePreview() {
    const dep = departureInput.value.trim();
    const dest = destinationInput.value.trim();
    const seats = Number(seatsInput.value || 0);
    const price = Number(priceInput.value || 0);
    const dist = dep && dest ? estimateDistanceKm(dep, dest) : 0;

    document.getElementById("prev-driver").textContent = driverNameInput.value.trim() || "—";
    document.getElementById("prev-route").textContent =
      dep || dest ? `${dep || "?"} → ${dest || "?"}` : "—";
    document.getElementById("prev-datetime").textContent = dateInput.value
      ? `${formatDateFr(dateInput.value)} ${timeInput.value ? "à " + timeInput.value : ""}`
      : "—";
    document.getElementById("prev-meeting").textContent = meetingPointInput.value.trim() || "—";
    document.getElementById("prev-seats").textContent = seats ? `${seats} place(s)` : "—";
    document.getElementById("prev-price").textContent = price > 0 ? formatTnd(price) : "—";
    document.getElementById("prev-co2").textContent =
      dist > 0 && seats > 0
        ? `jusqu'à ${estimateCo2SavedKg(dist, seats)} kg CO₂`
        : "—";
  }

  function validateForm() {
    let valid = true;

    if (!driverNameInput.value.trim() || driverNameInput.value.trim().length < 2) {
      valid = setError(driverNameInput, "err-driver-name", "Veuillez saisir votre nom complet.") && valid;
    } else {
      setError(driverNameInput, "err-driver-name", "");
    }

    if (!isValidEmail(driverEmailInput.value)) {
      valid = setError(driverEmailInput, "err-driver-email", "Veuillez saisir une adresse email valide.") && valid;
    } else {
      setError(driverEmailInput, "err-driver-email", "");
    }

    const dep = departureInput.value.trim();
    const dest = destinationInput.value.trim();

    if (!dep) {
      valid = setError(departureInput, "err-departure", "La ville ou point de départ est obligatoire.") && valid;
    } else {
      setError(departureInput, "err-departure", "");
    }

    if (!dest) {
      valid = setError(destinationInput, "err-destination", "La destination est obligatoire.") && valid;
    } else if (dep && dest.toLowerCase() === dep.toLowerCase()) {
      valid = setError(destinationInput, "err-destination", "La destination doit être différente du départ.") && valid;
    } else {
      setError(destinationInput, "err-destination", "");
    }

    const today = todayISO();
    const dateVal = dateInput.value;
    const timeVal = timeInput.value;

    if (!dateVal) {
      valid = setError(dateInput, "err-ride-date", "Veuillez choisir une date future.") && valid;
    } else if (dateVal < today) {
      valid = setError(dateInput, "err-ride-date", "La date du trajet doit être égale ou postérieure à aujourd'hui.") && valid;
    } else {
      setError(dateInput, "err-ride-date", "");
    }

    if (!timeVal) {
      valid = setError(timeInput, "err-ride-time", "Veuillez indiquer l'heure de départ.") && valid;
    } else if (dateVal === today) {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (timeVal <= currentHHMM) {
        valid = setError(timeInput, "err-ride-time", "Pour aujourd'hui, l'heure doit être dans le futur.") && valid;
      } else {
        setError(timeInput, "err-ride-time", "");
      }
    } else {
      setError(timeInput, "err-ride-time", "");
    }

    if (!meetingPointInput.value.trim()) {
      valid = setError(meetingPointInput, "err-meeting-point", "Précisez le point de rencontre.") && valid;
    } else {
      setError(meetingPointInput, "err-meeting-point", "");
    }

    const seatsVal = Number(seatsInput.value);
    if (!Number.isInteger(seatsVal) || seatsVal < 1 || seatsVal > 4) {
      valid = setError(seatsInput, "err-seats", "La capacité doit être comprise entre 1 et 4 places.") && valid;
    } else {
      setError(seatsInput, "err-seats", "");
    }

    const priceVal = Number(priceInput.value);
    if (!priceInput.value || Number.isNaN(priceVal) || priceVal <= 0 || priceVal > 100) {
      valid = setError(priceInput, "err-price-tnd", "Le prix doit être compris entre 1 et 100 TND.") && valid;
    } else {
      setError(priceInput, "err-price-tnd", "");
    }

    return valid;
  }

  function buildDraftFromForm() {
    const dep = departureInput.value.trim();
    const dest = destinationInput.value.trim();
    const seats = Number(seatsInput.value);
    const dist = estimateDistanceKm(dep, dest);
    const editId = editRideIdInput.value;
    const existing = editId ? getRideById(editId) : null;

    const alreadyBooked = existing
      ? Math.max(0, Number(existing.totalSeats) - Number(existing.remainingSeats))
      : 0;

    return {
      id: existing ? existing.id : `trj-${Date.now()}`,
      reference: existing ? existing.reference : generateReference("GM-TRJ"),
      departure: dep,
      destination: dest,
      date: dateInput.value,
      time: timeInput.value,
      priceTnd: Number(priceInput.value),
      driverName: driverNameInput.value.trim(),
      driverEmail: driverEmailInput.value.trim(),
      totalSeats: seats,
      remainingSeats: Math.max(0, seats - alreadyBooked),
      meetingPoint: meetingPointInput.value.trim(),
      duration: dist >= 120 ? "1h 45min" : dist >= 60 ? "1h 00min" : "35min",
      distanceKm: dist,
      vehicle: vehicleInput.value.trim() || "Véhicule étudiant",
      conditions: conditionsInput.value.trim() || "Trajet étudiant convivial, non-fumeur.",
      featured: existing ? existing.featured : false,
      isUserOffer: true
    };
  }

  function publishDraft() {
    if (!validatedDraft) return;
    const isEdit = Boolean(editRideIdInput.value);

    if (isEdit) {
      updateRide(validatedDraft);
      confirmationEl.innerHTML = `
        <strong>Offre mise à jour avec succès !</strong><br>
        Référence : <strong>${escapeHtml(validatedDraft.reference)}</strong> —
        ${escapeHtml(validatedDraft.departure)} → ${escapeHtml(validatedDraft.destination)} le ${escapeHtml(formatDateFr(validatedDraft.date))}.
      `;
      showToast("Offre modifiée et sauvegardée localement.");
    } else {
      addRide(validatedDraft);
      confirmationEl.innerHTML = `
        <strong>Trajet publié avec succès dans le catalogue !</strong><br>
        Référence unique : <strong>${escapeHtml(validatedDraft.reference)}</strong> —
        ${escapeHtml(validatedDraft.departure)} → ${escapeHtml(validatedDraft.destination)} (${escapeHtml(formatTnd(validatedDraft.priceTnd))}/place).<br>
        <div style="margin-top:0.65rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
          <a href="rechercher.html?id=${encodeURIComponent(validatedDraft.id)}" class="btn btn-primary btn-sm">Voir dans le catalogue</a>
          <a href="mes-trajets.html" class="btn btn-secondary btn-sm">Gérer mes trajets</a>
        </div>
      `;
      showToast(`Trajet ${validatedDraft.reference} publié !`);
    }

    confirmationEl.hidden = false;
    confirmationEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    resetFormState();
    renderUserOffers();
  }

  function resetFormState() {
    form.reset();
    editRideIdInput.value = "";
    validatedDraft = null;
    previewBox.hidden = true;
    cancelEditBtn.hidden = true;
    confirmPublishBtn.textContent = "Confirmer et publier";
    document.getElementById("offer-page-title").textContent = "Proposer un trajet de covoiturage";
    updateLivePreview();
  }

  function loadRideForEdit(rideId) {
    const ride = getRideById(rideId);
    if (!ride) return;

    editRideIdInput.value = ride.id;
    driverNameInput.value = ride.driverName;
    driverEmailInput.value = ride.driverEmail;
    vehicleInput.value = ride.vehicle || "";
    departureInput.value = ride.departure;
    destinationInput.value = ride.destination;
    dateInput.value = ride.date;
    timeInput.value = ride.time;
    meetingPointInput.value = ride.meetingPoint;
    seatsInput.value = String(ride.totalSeats);
    priceInput.value = String(ride.priceTnd);
    conditionsInput.value = ride.conditions || "";

    cancelEditBtn.hidden = false;
    confirmPublishBtn.textContent = "Enregistrer les modifications";
    document.getElementById("offer-page-title").textContent = `Modifier l'offre ${ride.reference}`;
    previewBox.hidden = true;
    confirmationEl.hidden = true;
    updateLivePreview();
    form.scrollIntoView({ behavior: "smooth" });
  }

  function renderUserOffers() {
    const container = document.getElementById("user-offers-list");
    const offers = getRides().filter((r) => r.isUserOffer);

    if (offers.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <p style="margin:0;">Vous n'avez aucune offre publiée actuellement. Remplissez le formulaire ci-dessus pour publier votre premier trajet.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = offers
      .map((ride) => {
        const badge = getAvailabilityBadge(ride);
        return `
          <article class="card ride-card">
            <div>
              <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.6rem;">
                <span class="badge ${badge.className}">${escapeHtml(badge.text)}</span>
                <span style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">${escapeHtml(ride.reference)}</span>
              </div>
              <div class="ride-route" style="margin-bottom:0.65rem;">
                <span>${escapeHtml(ride.departure)}</span>
                <span class="ride-arrow">→</span>
                <span>${escapeHtml(ride.destination)}</span>
              </div>
              <div class="ride-meta">
                <div class="ride-meta-item">📅 ${escapeHtml(formatDateFr(ride.date))}</div>
                <div class="ride-meta-item">🕒 ${escapeHtml(ride.time)}</div>
                <div class="ride-meta-item">💺 ${ride.remainingSeats}/${ride.totalSeats} places</div>
                <div class="ride-meta-item">💰 ${escapeHtml(formatTnd(ride.priceTnd))}</div>
              </div>
            </div>
            <div class="ride-footer">
              <button type="button" class="btn btn-secondary btn-sm edit-offer-btn" data-id="${escapeHtml(ride.id)}">Modifier</button>
              <button type="button" class="btn btn-danger btn-sm delete-offer-btn" data-id="${escapeHtml(ride.id)}">Retirer l'offre</button>
            </div>
          </article>
        `;
      })
      .join("");

    container.querySelectorAll(".edit-offer-btn").forEach((btn) => {
      btn.addEventListener("click", () => loadRideForEdit(btn.dataset.id));
    });

    container.querySelectorAll(".delete-offer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ride = getRideById(btn.dataset.id);
        if (!ride) return;
        if (window.confirm(`Confirmer le retrait de l'offre ${ride.reference} (${ride.departure} → ${ride.destination}) ?`)) {
          deleteRide(ride.id);
          if (editRideIdInput.value === ride.id) resetFormState();
          renderUserOffers();
          showToast(`Offre ${ride.reference} retirée du catalogue.`);
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    populateCitiesDatalist();
    dateInput.min = todayISO();

    form.querySelectorAll("input, select, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        updateLivePreview();
        previewBox.hidden = true;
      });
      el.addEventListener("change", () => {
        updateLivePreview();
        previewBox.hidden = true;
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      confirmationEl.hidden = true;
      if (!validateForm()) {
        previewBox.hidden = true;
        showToast("Veuillez corriger les champs signalés en rouge.");
        return;
      }
      validatedDraft = buildDraftFromForm();
      updateLivePreview();
      previewBox.hidden = false;
      previewBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    confirmPublishBtn.addEventListener("click", publishDraft);

    document.getElementById("edit-draft-btn").addEventListener("click", () => {
      previewBox.hidden = true;
      driverNameInput.focus();
    });

    cancelEditBtn.addEventListener("click", resetFormState);

    renderUserOffers();
    updateLivePreview();

    // Charger une offre existante si ?edit=ID est présent dans l'URL
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("edit");
    if (editId) {
      loadRideForEdit(editId);
    }
  });
})();
