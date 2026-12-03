/**
 * GreenMobility — Utilitaires partagés, navigation & calculs écologiques
 */
(function (global) {
  "use strict";

  // Hypothèse explicite : 0,14 kg de CO2/km évité par place partagée vs voiture individuelle
  const CO2_KG_PER_KM_PER_SEAT = 0.14;
  // Coût indicatif d'un trajet individuel (carburant + usure) en TND/km pour estimer l'économie financière
  const SOLO_COST_TND_PER_KM = 0.22;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function isPastDate(dateStr) {
    if (!dateStr) return false;
    return dateStr < todayISO();
  }

  function formatDateFr(dateStr) {
    if (!dateStr) return "—";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString("fr-TN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function formatTnd(amount) {
    return `${Number(amount || 0).toFixed(2).replace(".00", "")} TND`;
  }

  function estimateCo2SavedKg(distanceKm, sharedSeats = 1) {
    const dist = Number(distanceKm || 0);
    const seats = Number(sharedSeats || 1);
    return Number((dist * CO2_KG_PER_KM_PER_SEAT * seats).toFixed(1));
  }

  function estimateSoloCostTnd(distanceKm) {
    return Number((Number(distanceKm || 0) * SOLO_COST_TND_PER_KM).toFixed(1));
  }

  function generateReference(prefix) {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const timePart = String(Date.now()).slice(-2);
    return `${prefix}-${randomPart}${timePart}`;
  }

  function getAvailabilityBadge(ride) {
    if (isPastDate(ride.date)) {
      return { text: "Terminé", className: "badge-neutral" };
    }
    const seats = Number(ride.remainingSeats);
    if (seats <= 0) {
      return { text: "Complet", className: "badge-danger" };
    }
    if (seats === 1) {
      return { text: "Dernière place", className: "badge-warning" };
    }
    return { text: `${seats} places dispo`, className: "badge-success" };
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    const cleaned = String(phone || "").replace(/[\s.-]/g, "");
    return /^(\+?216)?[24579]\d{7}$/.test(cleaned);
  }

  function showToast(message) {
    let container = document.getElementById("gm-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "gm-toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  const THEME_KEY = "greenmobility_theme_v1";

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {
      // ignore storage errors
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const isDark = theme === "dark";
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute(
        "aria-label",
        isDark ? "Passer en mode clair" : "Passer en mode sombre"
      );
      btn.title = isDark ? "Mode clair" : "Mode sombre";
    }
  }

  function initThemeAndNavigation() {
    applyTheme(getPreferredTheme());

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          // ignore storage errors
        }
        applyTheme(next);
      });
    }

    const navToggle = document.getElementById("nav-toggle");
    const mainNav = document.getElementById("main-nav");
    if (navToggle && mainNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  // Appliquer le thème immédiatement pour limiter le scintillement au chargement
  applyTheme(getPreferredTheme());
  document.addEventListener("DOMContentLoaded", initThemeAndNavigation);

  global.GreenMobilityCommon = {
    CO2_KG_PER_KM_PER_SEAT,
    SOLO_COST_TND_PER_KM,
    escapeHtml,
    todayISO,
    isPastDate,
    formatDateFr,
    formatTnd,
    estimateCo2SavedKg,
    estimateSoloCostTnd,
    generateReference,
    getAvailabilityBadge,
    isValidEmail,
    isValidPhone,
    showToast
  };
})(window);
