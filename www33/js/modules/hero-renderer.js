/* =========================================================================
   8 DISTINCT HERO ARCHITECTURES — REKSIO FIGHT TEAM (www31)
   Every layout renders its own genuine visual composition from CLUB_DATA.
========================================================================= */

function posClass(pos = '') {
  if (pos.includes('18%')) return 'pos-top-18';
  if (pos.includes('20%')) return 'pos-top-20';
  if (pos.includes('22%')) return 'pos-top-22';
  if (pos.includes('24%') || pos.includes('25%')) return 'pos-top-25';
  if (pos.includes('30%')) return 'pos-top-30';
  if (pos.includes('32%')) return 'pos-top-32';
  return 'pos-center';
}

function pic(webp, jpg, alt, cls = '', eager = true) {
  const loadAttr = eager ? 'eager' : 'lazy';
  return `<picture>
    <source srcset="${webp}" type="image/webp" />
    <img src="${jpg}" alt="${alt}" class="${cls}" loading="${loadAttr}" decoding="async" />
  </picture>`;
}

export function renderHeroByLayout(layoutId, data) {
  const h = data.hero;
  const b = data.brand;

  switch (layoutId) {
    /* -------------------------------------------------------------------
       LAYOUT 2 — DARK COMBAT
    ------------------------------------------------------------------- */
    case 'dark-combat':
      return `
        <div class="hero-dc">
          <div class="container hero-dc__grid">
            <div class="hero-dc__panel">
              <div>
                <span class="hero-eyebrow-pill hero-eyebrow-pill--surface">
                  <span class="live-pulse-dot"></span>
                  <span>TRYB COMBAT // LICENCJA PZKB</span>
                </span>
              </div>
              <h1 class="hero-dc__title">
                NIE MA MIĘKKIEJ GRY <span class="hero-dc__slash">//</span><br />
                ${h.headlineImpact}
              </h1>
              <p class="hero-dc__desc">${h.description}</p>
              <div class="hero-cta-row">
                <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                <a href="${h.secondaryCta.href}" class="btn btn--secondary btn--lg">${h.secondaryCta.label}</a>
              </div>
              <div class="hero-dc__telemetry">
                ${h.quickFacts
                  .map(
                    (f) => `<div>
                      <span class="section-kicker">${f.label}</span>
                      <div><strong>${f.value}</strong></div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="hero-dc__visual-stack">
              <div class="hero-dc__frame">
                ${pic('assets/hero-ring.webp', 'assets/hero-ring.jpg', 'Walka w ringu Przemysława Rekowskiego', 'pos-top-25')}
                <div class="photo-badge-strip">
                  <img src="${b.pzkbLogo}" alt="PZKb" />
                  <span>MŚ WAKO 2005 · GROMDA 9 · FIGHT MODE 2 · STOWARZYSZENIE REKSIO FIGHT TEAM</span>
                </div>
              </div>
              <div class="hero-dc__frame">
                ${pic('assets/hero-team.webp', 'assets/hero-team.jpg', 'Drużyna REKSIO Fight Team', 'pos-top-32')}
                <div class="photo-badge-strip">
                  <span>SKARSZEWY (UL. KOŚCIERSKA 11D) &amp; STAROGARD GD. (UL. WODNA 4)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 3 — MODERN SPORT
    ------------------------------------------------------------------- */
    case 'modern-sport':
      return `
        <div class="hero-ms">
          <div class="container hero-ms__bento">
            <div class="hero-ms__main">
              <div>
                <span class="hero-eyebrow-pill hero-eyebrow-pill--surface">
                  <span class="live-pulse-dot"></span>
                  <span>${h.eyebrow}</span>
                </span>
                <h1 class="hero-ms__title">
                  ${b.fullName} — <span class="section-title__accent">${h.headlineImpact}</span>
                </h1>
                <p class="section-subtitle">${h.description}</p>
              </div>
              <div class="hero-cta-row">
                <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                <a href="${h.secondaryCta.href}" class="btn btn--secondary btn--lg">${h.secondaryCta.label}</a>
              </div>
            </div>

            <div class="hero-ms__photo-card">
              ${pic('assets/hero-team.webp', 'assets/hero-team.jpg', 'Drużyna REKSIO Fight Team w Skarszewach', 'pos-top-32')}
              <div class="photo-badge-strip">
                <img src="${b.pzkbLogo}" alt="Logo PZKb" />
                <span>${b.federation}</span>
              </div>
            </div>

            ${data.stats
              .map(
                (st) => `<div class="hero-ms__kpi">
                  <div class="hero-ms__kpi-val">${st.target}${st.suffix}</div>
                  <div class="section-kicker">${st.label}</div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 4 — EDITORIAL MAGAZINE
    ------------------------------------------------------------------- */
    case 'editorial-magazine':
      return `
        <div class="hero-em">
          <div class="container">
            <div class="hero-em__masthead">
              <span class="hero-em__issue">KRONIKA SPORTOWA KOCIEWIA · WYDANIE SPECJALNE PZKB</span>
              <span class="section-kicker">${b.legalName} · ${b.cityLine}</span>
            </div>

            <div class="hero-em__spread">
              <div>
                <h1 class="hero-em__headline">
                  Prawdziwy charakter wykuwa się w ringu. <span class="section-title__accent">REKSIO Fight Team</span> buduje mistrzów na Kociewiu.
                </h1>
                <p class="about-copy__lead">${h.description}</p>
                <blockquote class="hero-em__quote">
                  „Każdy trening przybliża Cię do wersji siebie, której nikt nie zatrzyma” — Skarszewskie Centrum Sportu &amp; Filia Starogard Gdański.
                </blockquote>
                <div class="hero-cta-row">
                  <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                  <a href="#aktualnosci" class="btn btn--secondary btn--lg">Czytaj o wynikach turniejowych</a>
                </div>
              </div>

              <figure class="hero-em__lead-photo">
                ${pic('assets/galeria-mistrzostwa.webp', 'assets/galeria-mistrzostwa.jpg', 'Młodzieżowe Mistrzostwa Polski Low Kick — REKSIO Fight Team', 'pos-top-18')}
                <figcaption class="hero-em__caption">
                  <strong>Fotoreportaż klubowy:</strong> Trenerzy Przemysław „Reksio” Rekowski i Marina Marzena Soczek z medalistą Mistrzostw Polski PZKb.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 5 — IMMERSIVE CINEMATIC
    ------------------------------------------------------------------- */
    case 'immersive-cinematic':
      return `
        <div class="hero-ic">
          <div class="hero-ic__bg">
            ${pic('assets/ring-widok-gora.webp', 'assets/ring-widok-gora.jpg', 'Widok na ring walki Przemysława Rekowskiego', 'pos-center')}
          </div>
          <div class="hero-ic__veil" aria-hidden="true"></div>

          <div class="container hero-ic__content">
            <span class="hero-eyebrow-pill">
              <span class="live-pulse-dot"></span>
              <span>${b.federation}</span>
            </span>
            <h1 class="hero-ic__title">
              ${h.headlineTop}<br />
              <span class="section-title__accent">${h.headlineImpact}</span>
            </h1>
            <p class="hero-ic__desc">${h.description}</p>
            <div class="hero-cta-row">
              <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
              <a href="${h.secondaryCta.href}" class="btn btn--hero-ghost btn--lg">${h.secondaryCta.label}</a>
            </div>
            <div class="hero-ic__chapters">
              <a href="#o-klubie" class="hero-ic__chapter">I · O KLUBIE</a>
              <a href="#trenerzy" class="hero-ic__chapter">II · TRENERZY</a>
              <a href="#treningi" class="hero-ic__chapter">III · DYSCYPLINY</a>
              <a href="#grafik" class="hero-ic__chapter">IV · GRAFIK 17 SESJI</a>
              <a href="#galeria" class="hero-ic__chapter">V · GALERIA</a>
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 6 — URBAN STREET FIGHT
    ------------------------------------------------------------------- */
    case 'urban-street-fight':
      return `
        <div class="hero-usf">
          <div class="container">
            <div class="hero-usf__poster">
              <div>
                <span class="hero-usf__stamp">UNDERGROUND RING SPIRIT · LICENCJA PZKB</span>
                <h1 class="hero-usf__title">
                  ${b.fullName}<br />
                  <span class="section-title__accent">${h.headlineImpact}</span>
                </h1>
                <p class="about-copy__body">${h.description}</p>
                <div class="values-pills">
                  ${data.about.values.map((v) => `<span class="value-pill">#${v}</span>`).join('')}
                </div>
                <div class="hero-cta-row">
                  <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                  <a href="${h.secondaryCta.href}" class="btn btn--secondary btn--lg">${h.secondaryCta.label}</a>
                </div>
              </div>

              <div class="hero-usf__photo-wall">
                <div class="hero-usf__shot hero-usf__shot--wide">
                  ${pic('assets/reksio-akcja-ring.webp', 'assets/reksio-akcja-ring.jpg', 'Akcja w ringu — Przemysław Rekowski', 'pos-top-25')}
                </div>
                <div class="hero-usf__shot">
                  ${pic('assets/reksio-puchar-gromda.webp', 'assets/reksio-puchar-gromda.jpg', 'Trofeum GROMDA', 'pos-top-20')}
                </div>
                <div class="hero-usf__shot">
                  ${pic('assets/druzyna-worki.webp', 'assets/druzyna-worki.jpg', 'Sala treningowa w Skarszewach', 'pos-top-32')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 7 — MINIMAL PRO
    ------------------------------------------------------------------- */
    case 'minimal-pro':
      return `
        <div class="hero-mp">
          <div class="container">
            <div class="hero-mp__top">
              <div>
                <span class="section-kicker">00 — ${b.legalName}</span>
                <h1 class="hero-mp__title">
                  Siła, technika i dyscyplina sportów walki pod okiem mistrzowskiej kadry.
                </h1>
              </div>
              <div>
                <p class="about-copy__body">${h.description}</p>
                <div class="hero-cta-row">
                  <a href="${h.primaryCta.href}" class="btn btn--primary">${h.primaryCta.label}</a>
                  <a href="${h.secondaryCta.href}" class="btn btn--secondary">${h.secondaryCta.label}</a>
                </div>
              </div>
            </div>

            <div class="hero-mp__frame">
              ${pic('assets/hero-team.webp', 'assets/hero-team.jpg', 'Pełny skład REKSIO Fight Team w Skarszewach', 'pos-top-32')}
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 8 — DYNAMIC ARENA
    ------------------------------------------------------------------- */
    case 'dynamic-arena':
      return `
        <div class="hero-da">
          <div class="container">
            <div class="hero-da__scoreboard">
              ${data.stats
                .map(
                  (st) => `<div class="hero-da__score-pill">
                    <span class="section-kicker">${st.label}</span>
                    <strong class="section-title__accent">${st.target}${st.suffix}</strong>
                  </div>`
                )
                .join('')}
            </div>

            <div class="hero-da__arena-card">
              <div class="hero-da__arena-bg">
                ${pic('assets/hero-gala.webp', 'assets/hero-gala.jpg', 'Gala i turniej Puchar DFN w Skarszewskim Centrum Sportu', 'pos-center')}
              </div>
              <div class="hero-da__arena-scrim" aria-hidden="true"></div>
              <div class="hero-da__arena-body">
                <div>
                  <span class="hero-eyebrow-pill">
                    <span class="live-pulse-dot"></span>
                    <span>ARENA WYDARZEŃ &amp; ZAWODÓW PZKB · SKARSZEWY</span>
                  </span>
                  <h1 class="hero-da__title">
                    OD PIERWSZEGO TRENINGU DO ARENY MISTRZÓW — <span class="section-title__accent">${b.fullName}</span>
                  </h1>
                  <p class="hero-fp__desc">${h.description}</p>
                </div>
                <div class="hero-cta-row">
                  <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                  <a href="#aktualnosci" class="btn btn--hero-ghost btn--lg">Wyniki i Turnieje</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

    /* -------------------------------------------------------------------
       LAYOUT 1 — FIGHTER PREMIUM (Default)
    ------------------------------------------------------------------- */
    case 'fighter-premium':
    default:
      return `
        <div class="hero-fp">
          <div class="hero-fp__slides" id="heroSliderStages" aria-hidden="true">
            ${h.slides
              .map(
                (s, idx) => `<div class="hero-fp__slide ${idx === 0 ? 'is-active' : ''}" data-hero-slide="${idx}">
                  ${pic(s.webp, s.jpg, '', posClass(s.pos), idx === 0)}
                </div>`
              )
              .join('')}
          </div>
          <div class="hero-fp__scrim" aria-hidden="true"></div>

          <div class="container hero-fp__inner">
            <div class="hero-fp__grid">
              <div>
                <span class="hero-eyebrow-pill">
                  <span class="live-pulse-dot"></span>
                  <span>${h.eyebrow}</span>
                </span>
                <h1 class="hero-fp__headline">
                  ${h.headlineTop}
                  <span class="hero-fp__headline-accent">${h.headlineImpact}</span>
                  <span>${h.headlineSub}</span>
                </h1>
                <p class="hero-fp__desc">${h.description}</p>
                <div class="hero-cta-row">
                  <a href="${h.primaryCta.href}" class="btn btn--primary btn--lg">${h.primaryCta.label}</a>
                  <a href="${h.secondaryCta.href}" class="btn btn--hero-ghost btn--lg">${h.secondaryCta.label}</a>
                </div>
              </div>

              <div class="hero-fp__showcase">
                <div class="hero-fp__showcase-img">
                  ${pic('assets/reksio-puchar-gromda.webp', 'assets/reksio-puchar-gromda.jpg', 'Przemysław Reksio Rekowski z trofeum GROMDA', 'pos-top-20')}
                </div>
                <div class="hero-fp__showcase-meta">
                  <img src="${b.pzkbLogo}" alt="Polski Związek Kickboxingu" class="hero-fp__pzkb-seal" />
                  <div>
                    <span class="section-kicker">ZAŁOŻYCIEL &amp; GŁÓWNY TRENER</span>
                    <div><strong>Przemysław „Reksio” Rekowski</strong></div>
                    <span class="section-kicker">Brąz MŚ WAKO 2005 · turniej GROMDA 9 · Fight Mode 2</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="hero-fp__thumbs" role="tablist" aria-label="Kadry fotograficzne klubu">
              ${h.slides
                .map(
                  (s, idx) => `<button
                    type="button"
                    class="hero-thumb-btn ${idx === 0 ? 'is-active' : ''}"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    data-hero-thumb="${idx}"
                  >
                    ${pic(s.webp, s.jpg, s.title, posClass(s.pos), false)}
                    <span class="hero-thumb-btn__label">${s.code} · ${s.label}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
  }
}

export function bindHeroSliderController(heroContainer) {
  const slides = heroContainer.querySelectorAll('[data-hero-slide]');
  const thumbs = heroContainer.querySelectorAll('[data-hero-thumb]');
  if (!slides.length || !thumbs.length) return () => {};

  let activeIdx = 0;
  let timerId = null;

  const activate = (nextIdx) => {
    slides[activeIdx].classList.remove('is-active');
    thumbs[activeIdx].classList.remove('is-active');
    thumbs[activeIdx].setAttribute('aria-selected', 'false');

    activeIdx = (nextIdx + slides.length) % slides.length;

    slides[activeIdx].classList.add('is-active');
    thumbs[activeIdx].classList.add('is-active');
    thumbs[activeIdx].setAttribute('aria-selected', 'true');
  };

  const startAuto = () => {
    clearInterval(timerId);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timerId = setInterval(() => activate(activeIdx + 1), 5800);
  };

  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activate(Number(btn.dataset.heroThumb));
      startAuto();
    });
  });

  startAuto();
  return () => clearInterval(timerId);
}
