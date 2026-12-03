/**
 * GreenMobility — Footer cinématique piloté par le scroll (Jour → Coucher de soleil → Nuit)
 * Inspiré du storytelling routier de droovo.tn avec GSAP ScrollTrigger.
 * Respecte prefers-reduced-motion et propose un repli complet si GSAP est indisponible.
 */
(function () {
  "use strict";

  function buildFooterMarkup() {
    return `
      <section class="story-scroll-container" aria-label="Voyage durable GreenMobility et pied de page">
        <div class="story-sticky-stage">
          <!-- Ciel multi-couches (Jour -> Crépuscule -> Nuit) -->
          <div class="story-sky story-sky-day" aria-hidden="true"></div>
          <div class="story-sky story-sky-sunset" aria-hidden="true"></div>
          <div class="story-sky story-sky-night" aria-hidden="true"></div>

          <!-- Paysage vectoriel tunisien en couches parallaxes -->
          <svg
            class="story-scene-svg"
            viewBox="0 0 1440 760"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="gm-sun-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/>
                <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="gm-moon-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#e2f7eb" stop-opacity="0.5"/>
                <stop offset="100%" stop-color="#e2f7eb" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="gm-beam-grad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/>
                <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
              </linearGradient>
            </defs>

            <!-- Étoiles (Nuit) -->
            <g class="story-stars" opacity="0">
              <circle cx="95" cy="78" r="2.2" fill="#f8fafc"/>
              <circle cx="170" cy="132" r="1.6" fill="#dbf7e6"/>
              <circle cx="245" cy="58" r="2.5" fill="#ffffff"/>
              <circle cx="330" cy="112" r="1.8" fill="#f8fafc"/>
              <circle cx="420" cy="64" r="2.1" fill="#dbf7e6"/>
              <circle cx="505" cy="145" r="1.5" fill="#ffffff"/>
              <circle cx="590" cy="82" r="2.4" fill="#f8fafc"/>
              <circle cx="668" cy="48" r="1.8" fill="#ffffff"/>
              <circle cx="745" cy="126" r="2.0" fill="#dbf7e6"/>
              <circle cx="835" cy="68" r="2.6" fill="#ffffff"/>
              <circle cx="915" cy="138" r="1.6" fill="#f8fafc"/>
              <circle cx="998" cy="84" r="2.2" fill="#dbf7e6"/>
              <circle cx="1075" cy="52" r="1.9" fill="#ffffff"/>
              <circle cx="1165" cy="148" r="1.7" fill="#f8fafc"/>
              <circle cx="1245" cy="76" r="2.5" fill="#ffffff"/>
              <circle cx="1335" cy="118" r="2.0" fill="#dbf7e6"/>
              <circle cx="1390" cy="62" r="1.5" fill="#ffffff"/>
            </g>

            <!-- Soleil -->
            <g class="story-sun">
              <circle cx="260" cy="150" r="88" fill="url(#gm-sun-glow)"/>
              <circle cx="260" cy="150" r="44" fill="#fde047"/>
            </g>

            <!-- Lune -->
            <g class="story-moon" opacity="0">
              <circle cx="1170" cy="135" r="70" fill="url(#gm-moon-glow)"/>
              <path d="M1178 96a38 38 0 1 0 32 58 30 30 0 1 1-32-58Z" fill="#f8fafc"/>
            </g>

            <!-- Nuages pastel -->
            <g class="story-clouds-back" fill="#ffffff" fill-opacity="0.72">
              <rect x="110" y="135" width="150" height="34" rx="17"/>
              <circle cx="155" cy="135" r="24"/>
              <circle cx="202" cy="138" r="18"/>

              <rect x="640" y="102" width="175" height="36" rx="18"/>
              <circle cx="695" cy="102" r="26"/>
              <circle cx="748" cy="105" r="20"/>

              <rect x="1080" y="150" width="145" height="32" rx="16"/>
              <circle cx="1128" cy="150" r="22"/>
              <circle cx="1172" cy="154" r="17"/>
            </g>

            <!-- Montagnes lointaines (collines du Sahel / Zaghouan) -->
            <path
              class="story-mountains-far"
              d="M-80 515 Q160 355 390 455 T860 420 T1320 455 L1540 430 L1540 600 L-80 600 Z"
              fill="#a8d8c0"
            />
            <path
              class="story-mountains-near"
              d="M-60 535 Q230 410 500 485 T1030 450 T1520 495 L1520 620 L-60 620 Z"
              fill="#7cc2a1"
            />

            <!-- Silhouette tunisienne : Médina de Sousse, Ribat & Campus Polytechnique -->
            <g class="story-skyline" fill="#519779">
              <!-- Remparts & Ribat -->
              <rect x="85" y="455" width="120" height="115" rx="4"/>
              <rect x="100" y="438" width="16" height="18"/>
              <rect x="132" y="438" width="16" height="18"/>
              <rect x="164" y="438" width="16" height="18"/>
              <path d="M210 475 h95 v95 h-95 z"/>
              <path d="M235 475 a24 24 0 0 1 48 0 z"/>
              <!-- Minaret -->
              <rect x="318" y="388" width="32" height="182" rx="3"/>
              <rect x="325" y="366" width="18" height="24" rx="2"/>
              <circle cx="334" cy="360" r="7"/>

              <!-- Bâtiments campus Polytechnique Sousse (modernes éco) -->
              <rect x="520" y="430" width="110" height="140" rx="6"/>
              <rect x="642" y="405" width="92" height="165" rx="6"/>
              <rect x="748" y="448" width="130" height="122" rx="6"/>
              <!-- Panneaux solaires décoratifs -->
              <polygon points="532,430 618,430 606,418 544,418" fill="#2b6b50"/>
              <polygon points="652,405 724,405 714,394 662,394" fill="#2b6b50"/>

              <!-- Maisons blanches / pastel côté Est -->
              <rect x="1030" y="468" width="76" height="102" rx="4"/>
              <path d="M1115 478 a22 22 0 0 1 44 0 v92 h-44 z"/>
              <rect x="1172" y="445" width="88" height="125" rx="5"/>
              <rect x="1274" y="462" width="74" height="108" rx="4"/>
            </g>

            <!-- Fenêtres illuminées la nuit -->
            <g class="story-city-lights" fill="#fde047" opacity="0">
              <rect x="540" y="452" width="14" height="16" rx="2"/>
              <rect x="568" y="452" width="14" height="16" rx="2"/>
              <rect x="596" y="452" width="14" height="16" rx="2"/>
              <rect x="540" y="484" width="14" height="16" rx="2"/>
              <rect x="596" y="484" width="14" height="16" rx="2"/>

              <rect x="660" y="428" width="14" height="18" rx="2"/>
              <rect x="688" y="428" width="14" height="18" rx="2"/>
              <rect x="660" y="462" width="14" height="18" rx="2"/>
              <rect x="688" y="462" width="14" height="18" rx="2"/>
              <rect x="660" y="496" width="14" height="18" rx="2"/>

              <rect x="770" y="470" width="16" height="16" rx="2"/>
              <rect x="802" y="470" width="16" height="16" rx="2"/>
              <rect x="834" y="470" width="16" height="16" rx="2"/>

              <rect x="1048" y="490" width="14" height="16" rx="2"/>
              <rect x="1074" y="490" width="14" height="16" rx="2"/>
              <rect x="1192" y="468" width="15" height="18" rx="2"/>
              <rect x="1224" y="468" width="15" height="18" rx="2"/>
              <rect x="1294" y="484" width="14" height="16" rx="2"/>
            </g>

            <!-- Palmiers plan arrière -->
            <g class="story-palms-far" fill="#2e6f54">
              <path d="M440 570 Q446 500 438 452 h10 Q456 500 450 570 Z"/>
              <path d="M443 454 Q405 436 382 456 Q414 454 443 454 Z"/>
              <path d="M443 454 Q414 416 392 422 Q420 434 443 454 Z"/>
              <path d="M443 454 Q478 424 498 446 Q468 446 443 454 Z"/>
              <path d="M443 454 Q484 448 500 474 Q470 462 443 454 Z"/>

              <path d="M950 570 Q956 505 948 458 h10 Q966 505 960 570 Z"/>
              <path d="M953 460 Q916 442 894 462 Q926 460 953 460 Z"/>
              <path d="M953 460 Q928 424 906 430 Q932 442 953 460 Z"/>
              <path d="M953 460 Q988 430 1008 452 Q978 452 953 460 Z"/>
              <path d="M953 460 Q994 454 1010 480 Q980 468 953 460 Z"/>
            </g>

            <!-- Bas-côté vert & glissière -->
            <rect x="0" y="558" width="1440" height="32" fill="#3a8161"/>
            <rect x="0" y="582" width="1440" height="8" fill="#cbd5e1"/>

            <!-- Panneau d'autoroute tunisienne A1 -->
            <g class="story-highway-sign" transform="translate(1110, 468)">
              <rect x="66" y="54" width="8" height="72" fill="#94a3b8"/>
              <rect x="0" y="0" width="146" height="58" rx="8" fill="#1d4ed8" stroke="#ffffff" stroke-width="3"/>
              <rect x="10" y="10" width="32" height="20" rx="4" fill="#dc2626"/>
              <text x="26" y="24" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff">A1</text>
              <text x="50" y="25" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff">SOUSSE</text>
              <text x="10" y="45" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="#dbeafe">Polytechnique • 12 km</text>
            </g>

            <!-- Autoroute Tunisienne -->
            <rect x="0" y="590" width="1440" height="170" fill="#1e2923"/>
            <rect x="0" y="590" width="1440" height="6" fill="#475569"/>
            <rect x="0" y="746" width="1440" height="14" fill="#131c17"/>
            <!-- Marquage au sol -->
            <g fill="#e2e8f0" fill-opacity="0.82">
              <rect x="30" y="668" width="84" height="8" rx="4"/>
              <rect x="180" y="668" width="84" height="8" rx="4"/>
              <rect x="330" y="668" width="84" height="8" rx="4"/>
              <rect x="480" y="668" width="84" height="8" rx="4"/>
              <rect x="630" y="668" width="84" height="8" rx="4"/>
              <rect x="780" y="668" width="84" height="8" rx="4"/>
              <rect x="930" y="668" width="84" height="8" rx="4"/>
              <rect x="1080" y="668" width="84" height="8" rx="4"/>
              <rect x="1230" y="668" width="84" height="8" rx="4"/>
              <rect x="1380" y="668" width="84" height="8" rx="4"/>
            </g>

            <!-- Voiture de covoiturage GreenMobility -->
            <g class="story-car" transform="translate(80, 608)">
              <!-- Faisceau des phares (Nuit) -->
              <polygon class="story-headlight-beam" points="222,48 415,12 415,90 222,58" fill="url(#gm-beam-grad)" opacity="0"/>
              <!-- Ombre -->
              <ellipse cx="112" cy="88" rx="102" ry="10" fill="#06160e" fill-opacity="0.5"/>
              <!-- Carrosserie -->
              <path d="M36 42 L68 10 C74 4 82 2 92 2 H148 C158 2 167 7 174 16 L198 42 Z" fill="#0b3b22"/>
              <!-- Vitres -->
              <path d="M50 38 L74 14 C78 10 83 8 89 8 H114 V38 Z" fill="#dbf7e6"/>
              <path d="M122 8 H146 C153 8 159 12 164 18 L184 38 H122 Z" fill="#dbf7e6"/>
              <!-- Passagers étudiants -->
              <circle cx="88" cy="25" r="7" fill="#15803d"/>
              <circle cx="144" cy="25" r="7" fill="#15803d"/>
              <circle cx="164" cy="27" r="6" fill="#0b3b22"/>
              <!-- Bas de caisse #24D26D -->
              <rect x="8" y="38" width="214" height="38" rx="16" fill="#24D26D"/>
              <rect x="20" y="56" width="190" height="4" rx="2" fill="#0b3b22" fill-opacity="0.28"/>
              <!-- Phares & feux arrière -->
              <rect x="208" y="45" width="14" height="10" rx="5" fill="#fef08a"/>
              <rect class="story-taillight" x="8" y="46" width="10" height="11" rx="4" fill="#ef4444" opacity="0.7"/>
              <!-- Roues -->
              <circle cx="58" cy="76" r="17" fill="#0f172a"/>
              <circle cx="58" cy="76" r="8" fill="#e2e8f0"/>
              <circle cx="172" cy="76" r="17" fill="#0f172a"/>
              <circle cx="172" cy="76" r="8" fill="#e2e8f0"/>
            </g>

            <!-- Palmiers premier plan (léger effet parallaxe) -->
            <g class="story-palms-near" fill="#154d36">
              <path d="M170 600 Q178 525 168 475 h10 Q188 525 180 600 Z"/>
              <path d="M173 477 Q132 456 106 478 Q142 476 173 477 Z"/>
              <path d="M173 477 Q144 434 118 442 Q148 456 173 477 Z"/>
              <path d="M173 477 Q212 444 234 468 Q202 468 173 477 Z"/>
              <path d="M173 477 Q218 472 236 500 Q204 486 173 477 Z"/>
            </g>
          </svg>

          <!-- Indicateur de progression & étapes du voyage -->
          <div class="story-hud" aria-label="Progression du trajet du jour à la nuit">
            <div class="story-stages">
              <span class="story-stage active" data-stage="day">☀️ Matin • Départ A1</span>
              <span class="story-stage" data-stage="sunset">🌅 Crépuscule • Sahel</span>
              <span class="story-stage" data-stage="night">🌙 Nuit • Arrivée durable</span>
            </div>
            <div class="story-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <div class="story-progress-fill"></div>
            </div>
          </div>

          <!-- Véritable pied de page révélé en fin de scroll -->
          <footer class="story-revealed-footer">
            <div class="container story-footer-card">
              <div class="story-footer-grid">
                <div>
                  <a href="index.html" class="brand-logo story-footer-brand" aria-label="Accueil GreenMobility">
                    <img src="assets/logodapp%20(1).png" alt="Logo GreenMobility" width="44" height="44">
                    <span>
                      GreenMobility
                      <span class="brand-tagline">Polytechnique Sousse • Mobilité durable</span>
                    </span>
                  </a>
                  <p class="story-footer-desc">
                    Plateforme étudiante de covoiturage et de mobilité durable conçue pour partager les trajets interurbains, réduire les coûts en TND et limiter les émissions de CO₂.
                  </p>
                </div>

                <div>
                  <h3>Navigation</h3>
                  <ul class="story-footer-links">
                    <li><a href="index.html">Accueil</a></li>
                    <li><a href="rechercher.html">Rechercher un trajet</a></li>
                    <li><a href="proposer.html">Proposer un trajet</a></li>
                    <li><a href="reserver.html">Réserver un trajet</a></li>
                    <li><a href="mes-trajets.html">Mes trajets et statistiques</a></li>
                  </ul>
                </div>

                <div>
                  <h3>Contact &amp; Campus</h3>
                  <ul class="story-footer-links">
                    <li>Polytechnique Sousse — Route Ceinture Sahloul</li>
                    <li><a href="mailto:contact@greenmobility.tn">contact@greenmobility.tn</a></li>
                    <li><a href="tel:+21673000000">+216 73 000 000</a></li>
                  </ul>
                  <div class="story-social-links" aria-label="Réseaux sociaux GreenMobility">
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn GreenMobility">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2.02 2.02 0 0 0 3.22 5.52a2.02 2.02 0 0 0 2.03 2.02 2.02 2.02 0 0 0 2.02-2.02A2.02 2.02 0 0 0 5.25 3.5ZM20.44 13.02c0-3.04-1.62-4.46-3.79-4.46-1.75 0-2.53.96-2.97 1.64V8.5h-3.38c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47V19.5h3.38v-6.48Z"/></svg>
                    </a>
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram GreenMobility">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 2A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 16.5 5h-9Zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"/></svg>
                    </a>
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook GreenMobility">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.5-1.46h1.58V4.46c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.88 1.4-3.88 3.98v2.18H8v3h2.38V21h3.12Z"/></svg>
                    </a>
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub GreenMobility">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.36-1.19-3.36-1.19-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>
                    </a>
                  </div>
                </div>
              </div>

              <div class="story-footer-bottom">
                <span>© 2026–2027 GreenMobility — Sujet 02 • Polytechnique Sousse</span>
                <span>Encadré par Dr Jihen Khalfallah • HTML5 / CSS3 / Vanilla JS</span>
              </div>
            </div>
          </footer>
        </div>
      </section>
    `;
  }

  function updateHud(container, progress) {
    const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
    const fill = container.querySelector(".story-progress-fill");
    const track = container.querySelector(".story-progress-track");
    const stages = container.querySelectorAll(".story-stage");

    if (fill) fill.style.width = `${pct}%`;
    if (track) track.setAttribute("aria-valuenow", String(pct));

    const activeStage = progress < 0.36 ? "day" : progress < 0.72 ? "sunset" : "night";
    stages.forEach((st) => {
      st.classList.toggle("active", st.dataset.stage === activeStage);
    });
  }

  function initStoryFooter() {
    const mount = document.getElementById("story-footer-mount");
    if (!mount) return;

    mount.innerHTML = buildFooterMarkup();

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

    if (prefersReducedMotion || !hasGsap) {
      mount.classList.add("story-static-mode");
      updateHud(mount, 1);
      return;
    }

    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    const isMobile = window.innerWidth <= 768;
    const carDistance = isMobile ? 640 : 1040;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: mount.querySelector(".story-scroll-container"),
        start: "top top",
        end: "bottom bottom",
        scrub: 0.85,
        onUpdate: (self) => updateHud(mount, self.progress)
      }
    });

    // Phase 1 (0 -> 0.4): Jour -> Coucher de soleil + mouvement du soleil + parallaxe douce
    tl.to(mount.querySelector(".story-sky-sunset"), { opacity: 1, duration: 0.4, ease: "none" }, 0)
      .to(mount.querySelector(".story-sun"), { x: 250, y: 310, opacity: 0.45, duration: 0.55, ease: "none" }, 0)
      .to(mount.querySelector(".story-clouds-back"), { x: isMobile ? 55 : 120, opacity: 0.45, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-mountains-far"), { x: -35, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-mountains-near"), { x: -65, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-skyline"), { x: -85, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-palms-far"), { x: -110, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-palms-near"), { x: -150, duration: 1, ease: "none" }, 0)
      .to(mount.querySelector(".story-car"), { x: carDistance, duration: 0.92, ease: "none" }, 0);

    // Phase 2 (0.38 -> 0.76): Coucher de soleil -> Nuit + lune, étoiles, phares & lumières de la ville
    tl.to(mount.querySelector(".story-sky-night"), { opacity: 1, duration: 0.38, ease: "none" }, 0.38)
      .to(mount.querySelector(".story-sun"), { y: 420, opacity: 0, duration: 0.25, ease: "none" }, 0.4)
      .to(mount.querySelector(".story-stars"), { opacity: 1, duration: 0.32, ease: "none" }, 0.45)
      .fromTo(
        mount.querySelector(".story-moon"),
        { y: 180, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: "power1.out" },
        0.46
      )
      .to(mount.querySelector(".story-city-lights"), { opacity: 0.92, duration: 0.28, ease: "none" }, 0.48)
      .to(mount.querySelector(".story-headlight-beam"), { opacity: 0.85, duration: 0.24, ease: "none" }, 0.44)
      .to(mount.querySelector(".story-taillight"), { opacity: 1, duration: 0.2, ease: "none" }, 0.44);

    // Phase 3 (0.72 -> 1.0): Révélation du véritable footer GreenMobility
    tl.fromTo(
      mount.querySelector(".story-revealed-footer"),
      { opacity: 0, y: 48, pointerEvents: "none" },
      { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.28, ease: "power2.out" },
      0.72
    );
  }

  document.addEventListener("DOMContentLoaded", initStoryFooter);
})();
