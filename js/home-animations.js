/**
 * GreenMobility — Animations fluides et storytelling au défilement (Page d'accueil)
 * Utilise GSAP + ScrollTrigger + IntersectionObserver, optimise les performances GPU
 * et respecte prefers-reduced-motion sans jamais bloquer le défilement naturel.
 */
(function () {
  "use strict";

  function initHomeAnimations() {
    const heroSection = document.getElementById("hero-section");
    if (!heroSection) return;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasGsap =
      typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

    if (prefersReducedMotion) {
      return;
    }

    if (hasGsap) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    initHeroAnimations(hasGsap);
    initKpiAnimations(hasGsap);
    initFeaturedTripsAnimations(hasGsap);
    initBenefitsAnimations(hasGsap);
    initRecentTripsAnimations();
  }

  /* 1. Hero Section : entrée au chargement + parallaxe douce + sortie fluide au scroll */
  function initHeroAnimations(hasGsap) {
    if (!hasGsap) return;
    const gsap = window.gsap;
    const isMobile = window.innerWidth <= 768;

    const heroTargets = [
      ".hero-badge",
      ".hero h1",
      ".hero-lead",
      ".hero-search-bar",
      ".hero-popular-routes",
      ".hero-driver-cta"
    ];

    gsap.from(heroTargets, {
      opacity: 0,
      y: 20,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform"
    });

    gsap.to(".hero-bg-video", {
      yPercent: isMobile ? 6 : 12,
      scale: 1.05,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero-section",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });

    gsap.to(".hero-centered", {
      y: isMobile ? -18 : -34,
      opacity: 0.25,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero-section",
        start: "20% top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  /* 2. Campus Impact Statistics : révélation progressive + compteur de 0 à la valeur réelle */
  function animateCounterValue(el, durationMs) {
    const raw = (el.textContent || "").trim();
    const match = raw.match(/^([\d.,]+)(.*)$/);
    if (!match) return;

    const target = parseFloat(match[1].replace(",", "."));
    if (Number.isNaN(target)) return;

    const suffix = match[2] || "";
    const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      el.textContent =
        (decimals > 0 ? current.toFixed(decimals) : String(Math.round(current))) + suffix;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = raw;
      }
    }

    requestAnimationFrame(step);
  }

  function initKpiAnimations(hasGsap) {
    const kpiSection = document.getElementById("kpi-section");
    if (!kpiSection) return;

    const kpiCards = Array.from(kpiSection.querySelectorAll(".kpi-card"));
    const kpiValues = Array.from(kpiSection.querySelectorAll(".kpi-value"));

    if (hasGsap) {
      window.gsap.from(kpiCards, {
        opacity: 0,
        y: 26,
        scale: 0.98,
        duration: 0.55,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: kpiSection,
          start: "top 82%",
          once: true
        }
      });
    }

    if ("IntersectionObserver" in window) {
      const kpiObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            kpiValues.forEach((valEl, idx) => {
              setTimeout(() => animateCounterValue(valEl, 1100), idx * 120);
            });
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.3 }
      );
      kpiObserver.observe(kpiSection);
    }
  }

  /* 3. Popular Trips : apparition échelonnée, inclinaison 3D subtile au survol, badges & prix */
  function animateFeaturedPriceAndBadges(scopeEl) {
    if (!scopeEl || typeof window.gsap === "undefined") return;
    const badges = scopeEl.querySelectorAll(".badge, .featured-price-value");
    if (badges.length === 0) return;

    window.gsap.fromTo(
      badges,
      { opacity: 0.3, scale: 0.92 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform"
      }
    );
  }

  function initFeaturedTripsAnimations(hasGsap) {
    const featuredSection = document.getElementById("featured-section");
    const carousel = document.getElementById("featured-carousel");
    if (!featuredSection || !carousel) return;

    if (hasGsap) {
      window.gsap.from("#featured-section .section-head, #featured-carousel", {
        opacity: 0,
        y: 28,
        duration: 0.6,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: featuredSection,
          start: "top 82%",
          once: true,
          onEnter: () => animateFeaturedPriceAndBadges(carousel)
        }
      });
    }

    // Ré-animer doucement les badges et le prix lors du changement de slide du carrousel
    document.addEventListener("gm:carouselSlide", (ev) => {
      const slides = carousel.querySelectorAll(".carousel-slide");
      const activeSlide = slides[ev.detail && typeof ev.detail.index === "number" ? ev.detail.index : 0];
      if (activeSlide) {
        animateFeaturedPriceAndBadges(activeSlide);
      }
    });

    // Inclinaison 3D subtile sur ordinateur uniquement (souris précise)
    const supportsFinePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (supportsFinePointer) {
      carousel.classList.add("gm-tilt-active");
      let rafId = null;

      carousel.addEventListener("mousemove", (e) => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const rect = carousel.getBoundingClientRect();
          const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
          const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
          const rotateY = xRatio * 4.5;
          const rotateX = -yRatio * 3.5;
          carousel.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        });
      });

      carousel.addEventListener("mouseleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        carousel.style.transform = "";
      });
    }
  }

  /* 4. Why Choose Student Carpooling : cartes échelonnées + parallaxe de fond douce */
  function initBenefitsAnimations(hasGsap) {
    const benefitsSection = document.getElementById("benefits-section");
    if (!benefitsSection) return;

    const benefitCards = Array.from(benefitsSection.querySelectorAll(".card-interactive"));
    const bgLayer = benefitsSection.querySelector(".benefits-parallax-bg");

    if (hasGsap) {
      window.gsap.from(benefitCards, {
        opacity: 0,
        y: 28,
        scale: 0.97,
        duration: 0.58,
        stagger: 0.14,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: benefitsSection,
          start: "top 80%",
          once: true
        }
      });

      if (bgLayer) {
        window.gsap.to(bgLayer, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: benefitsSection,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }
    } else {
      observeRevealList(benefitCards);
    }
  }

  /* 5. Recent Trips : révélation progressive via IntersectionObserver + animation badges & prix */
  function observeRevealList(elements) {
    if (!elements || elements.length === 0) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("gm-revealed"));
      return;
    }

    elements.forEach((el, idx) => {
      el.classList.add("gm-reveal-item");
      el.style.transitionDelay = `${(idx % 3) * 90}ms`;
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          card.classList.add("gm-revealed");

          if (typeof window.gsap !== "undefined") {
            const highlights = card.querySelectorAll(".badge, .ride-price");
            if (highlights.length > 0) {
              window.gsap.fromTo(
                highlights,
                { opacity: 0.4, scale: 0.92 },
                {
                  opacity: 1,
                  scale: 1,
                  duration: 0.4,
                  delay: 0.15,
                  stagger: 0.06,
                  ease: "power2.out",
                  clearProps: "transform"
                }
              );
            }
          }
          obs.unobserve(card);
        });
      },
      { threshold: 0.16 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initRecentTripsAnimations() {
    const recentGrid = document.getElementById("recent-rides-grid");
    if (!recentGrid) return;
    const rideCards = Array.from(recentGrid.querySelectorAll(".ride-card"));
    observeRevealList(rideCards);
  }

  document.addEventListener("DOMContentLoaded", initHomeAnimations);
})();
