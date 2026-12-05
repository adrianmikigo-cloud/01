(function () {
  const slides = window.FLOW_SLIDES || [];
  let idx = 0;
  let mode = "present"; // "present" | "study" | "split"

  const slideBox = document.getElementById("slideBox");
  const studyBox = document.getElementById("studyBox");
  const stage = document.getElementById("stage");
  const counter = document.getElementById("counter");
  const modeBtns = document.querySelectorAll("[data-mode]");

  function render() {
    const s = slides[idx];
    if (!s) return;

    slideBox.innerHTML = `
      <div class="tag">${s.tag} · ${s.time}</div>
      <div class="slide-grid">
        <div>
          <h1>${s.title}</h1>
          <p class="subtitle">${s.subtitle}</p>
          ${s.intro ? `<p style="margin:0 0 12px;line-height:1.55;">${s.intro}</p>` : ""}
          <ul>${s.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
          ${s.example ? `<div style="margin-top:14px;padding:10px 14px;border-radius:8px;background:var(--soft);font-size:0.93rem;"><strong>Przykład w praktyce:</strong> ${s.example}</div>` : ""}
        </div>
        <div class="media"><img src="${s.img}" alt="${s.imgAlt}" /></div>
      </div>
    `;

    const g = s.guide;
    studyBox.innerHTML = `
      <div class="study-head">Materiał do nauki prezentera · Slajd ${s.id} / ${slides.length}</div>
      <div class="study-item"><strong>1. Treść slajdu:</strong> ${s.title} — ${s.subtitle}</div>
      <div class="study-item"><strong>2. Rozszerzone wyjaśnienie:</strong> ${g.explanation}</div>
      <div class="study-item"><strong>3. Co prezenter powinien wiedzieć:</strong> ${g.presenterKnow}</div>
      <div class="study-item"><strong>4. Najważniejsze pojęcia:</strong> ${g.concepts}</div>
      <div class="study-item"><strong>5. Przykład z jogi:</strong> ${g.yogaExample}</div>
      <div class="study-item"><strong>6. Przykład z życia codziennego:</strong> ${g.lifeExample}</div>
      <div class="study-item speech"><strong>7. Co dokładnie powiedzieć (${s.time}):</strong> „${g.speech}”</div>
      <div class="study-item"><strong>8. Możliwe pytania i odpowiedzi:</strong> ${g.qa}</div>
      <div class="study-item takeaway"><strong>9. Najważniejszy wniosek:</strong> ${g.takeaway}</div>
    `;

    counter.textContent = `Slajd ${idx + 1} / ${slides.length} · ${s.time}`;
    stage.setAttribute("data-view", mode);
    modeBtns.forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  }

  window.deckNext = () => { if (idx < slides.length - 1) { idx++; render(); } };
  window.deckPrev = () => { if (idx > 0) { idx--; render(); } };
  window.deckMode = (m) => { mode = m; render(); };
  window.deckFS = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
  };

  document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === " ") window.deckNext();
    if (e.key === "ArrowLeft") window.deckPrev();
  });

  render();
})();
