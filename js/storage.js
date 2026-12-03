/**
 * GreenMobility — Gestion de la persistance locale (LocalStorage)
 * Aucune API serveur : toutes les données sont stockées localement dans le navigateur.
 */
(function (global) {
  "use strict";

  const RIDES_KEY = "greenmobility_rides_v1";
  const RESERVATIONS_KEY = "greenmobility_reservations_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureInitialized() {
    if (!localStorage.getItem(RIDES_KEY)) {
      localStorage.setItem(RIDES_KEY, JSON.stringify(global.GreenMobilityData.INITIAL_RIDES));
    }
    if (!localStorage.getItem(RESERVATIONS_KEY)) {
      localStorage.setItem(
        RESERVATIONS_KEY,
        JSON.stringify(global.GreenMobilityData.INITIAL_RESERVATIONS)
      );
    }
  }

  function getRides() {
    ensureInitialized();
    try {
      const parsed = JSON.parse(localStorage.getItem(RIDES_KEY));
      return Array.isArray(parsed) ? parsed : clone(global.GreenMobilityData.INITIAL_RIDES);
    } catch (e) {
      return clone(global.GreenMobilityData.INITIAL_RIDES);
    }
  }

  function saveRides(rides) {
    localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
  }

  function getRideById(id) {
    return getRides().find((r) => r.id === id) || null;
  }

  function addRide(newRide) {
    const rides = getRides();
    rides.unshift(newRide);
    saveRides(rides);
    return newRide;
  }

  function updateRide(updatedRide) {
    const rides = getRides();
    const idx = rides.findIndex((r) => r.id === updatedRide.id);
    if (idx === -1) return false;
    rides[idx] = { ...rides[idx], ...updatedRide };
    saveRides(rides);
    return true;
  }

  function deleteRide(rideId) {
    const rides = getRides().filter((r) => r.id !== rideId);
    saveRides(rides);
  }

  function getReservations() {
    ensureInitialized();
    try {
      const parsed = JSON.parse(localStorage.getItem(RESERVATIONS_KEY));
      return Array.isArray(parsed)
        ? parsed
        : clone(global.GreenMobilityData.INITIAL_RESERVATIONS);
    } catch (e) {
      return clone(global.GreenMobilityData.INITIAL_RESERVATIONS);
    }
  }

  function saveReservations(reservations) {
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));
  }

  function addReservation(reservation) {
    const reservations = getReservations();
    reservations.unshift(reservation);
    saveReservations(reservations);

    // Décrémenter localement les places restantes du trajet
    const rides = getRides();
    const ride = rides.find((r) => r.id === reservation.rideId);
    if (ride) {
      ride.remainingSeats = Math.max(0, Number(ride.remainingSeats) - Number(reservation.seats));
      saveRides(rides);
    }
    return reservation;
  }

  function hasDuplicateReservation(rideId, email) {
    const targetEmail = String(email || "").trim().toLowerCase();
    return getReservations().some(
      (res) =>
        res.rideId === rideId &&
        res.status !== "Annulée" &&
        String(res.passengerEmail || "").trim().toLowerCase() === targetEmail
    );
  }

  function cancelReservation(reservationId) {
    const reservations = getReservations();
    const target = reservations.find((r) => r.id === reservationId);
    if (!target || target.status === "Annulée") return false;

    target.status = "Annulée";
    saveReservations(reservations);

    // Restituer les places au trajet associé si celui-ci existe encore
    const rides = getRides();
    const ride = rides.find((r) => r.id === target.rideId);
    if (ride) {
      ride.remainingSeats = Math.min(
        Number(ride.totalSeats),
        Number(ride.remainingSeats) + Number(target.seats)
      );
      saveRides(rides);
    }
    return true;
  }

  function deleteReservationRecord(reservationId) {
    const reservations = getReservations().filter((r) => r.id !== reservationId);
    saveReservations(reservations);
  }

  function resetDemoData() {
    localStorage.setItem(RIDES_KEY, JSON.stringify(global.GreenMobilityData.INITIAL_RIDES));
    localStorage.setItem(
      RESERVATIONS_KEY,
      JSON.stringify(global.GreenMobilityData.INITIAL_RESERVATIONS)
    );
  }

  global.GreenMobilityStorage = {
    getRides,
    saveRides,
    getRideById,
    addRide,
    updateRide,
    deleteRide,
    getReservations,
    saveReservations,
    addReservation,
    hasDuplicateReservation,
    cancelReservation,
    deleteReservationRecord,
    resetDemoData
  };
})(window);
