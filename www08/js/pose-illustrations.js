/* ==========================================================================
   ANNA MIKULEWICZ — 24 AUTORSKIE GRAFIKI POZYCJI W JEDNYM TONIE
   (www08/js/pose-illustrations.js)
   Wszystkie ilustracje korzystają ze wspólnych zmiennych tonalnych CSS:
   --pose-bg, --pose-aura, --pose-mat, --pose-prop, --pose-body,
   --pose-garment, --pose-ink, --pose-flow
   Dzięki temu wszystkie 24 pozycje zachowują 100% jednolity charakter
   plastyczny i automatycznie dopasowują się do wybranej palety kolorów.
   ========================================================================== */

"use strict";

(function () {
  function wrapPlate(num, sanskrit, scene, { hideMat = false, wallRight = false } = {}) {
    return `
      <svg class="pose-svg" viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${sanskrit}">
        <rect width="360" height="250" fill="var(--pose-bg)" />
        <!-- Botaniczna aura w tle -->
        <path d="M108 206V108C108 68 140 36 180 36C220 36 252 68 252 108V206Z" fill="var(--pose-aura)" opacity="0.72" />
        <circle cx="180" cy="112" r="64" fill="none" stroke="var(--pose-ink)" stroke-opacity="0.09" stroke-width="1" />
        ${
          wallRight
            ? `<rect x="274" y="24" width="12" height="186" rx="3" fill="var(--pose-prop)" stroke="var(--pose-ink)" stroke-opacity="0.28" stroke-width="1.3" />`
            : ""
        }
        ${
          hideMat
            ? `<line x1="44" y1="208" x2="316" y2="208" stroke="var(--pose-ink)" stroke-opacity="0.2" stroke-width="1.5" />`
            : `<rect x="44" y="202" width="272" height="8" rx="4" fill="var(--pose-mat)" stroke="var(--pose-ink)" stroke-opacity="0.28" stroke-width="1.2" />`
        }
        <!-- Numer tablicy i subtelny znacznik -->
        <text x="20" y="28" fill="var(--pose-ink)" fill-opacity="0.48" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.6">${num}</text>
        <g class="pose-art">${scene}</g>
      </svg>
    `;
  }

  function glowNode(cx, cy, r = 6) {
    return `
      <circle cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="var(--pose-flow)" opacity="0.18" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--pose-flow)" opacity="0.78" />
    `;
  }

  function headWithBun(cx, cy, bunDx = -8, bunDy = -9, r = 13) {
    return `
      <circle cx="${cx + bunDx}" cy="${cy + bunDy}" r="${r * 0.48}" fill="var(--pose-ink)" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--pose-body)" stroke="var(--pose-ink)" stroke-width="1.8" />
      <path d="M${cx - r * 0.72} ${cy - r * 0.28} Q${cx} ${cy - r * 1.05} ${cx + r * 0.72} ${cy - r * 0.2}" fill="none" stroke="var(--pose-ink)" stroke-width="2.6" stroke-linecap="round" />
    `;
  }

  const POSES = {
    /* 01. Pozycja Dziecka — Balasana */
    "child-pose": wrapPlate(
      "01 · BALASANA",
      "Pozycja Dziecka",
      `
        <!-- Wałek pod tułowiem -->
        <rect x="176" y="178" width="76" height="24" rx="12" fill="var(--pose-prop)" stroke="var(--pose-ink)" stroke-opacity="0.28" stroke-width="1.3" />
        <!-- Łydki i uda -->
        <path d="M98 197 H156 Q164 197 156 184 L112 168" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Zaokrąglony grzbiet -->
        <path d="M112 168 C132 142 168 144 198 164" fill="none" stroke="var(--pose-garment)" stroke-width="18" stroke-linecap="round" />
        <!-- Ramiona wyciągnięte w przód -->
        <path d="M194 166 Q230 186 268 196" fill="none" stroke="var(--pose-body)" stroke-width="10.5" stroke-linecap="round" />
        ${headWithBun(212, 168, -6, -11, 12.5)}
        <!-- Łuk oddechu do tylnych żeber -->
        <path d="M118 134 Q158 112 198 134" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round" />
        ${glowNode(156, 152, 5.5)}
      `
    ),

    /* 02. Sukhasana z Anjali Mudra */
    "sukhasana-mudra": wrapPlate(
      "02 · SUKHASANA",
      "Uważny Siad Skrzyżny z Anjali Mudra",
      `
        <!-- Poduszka medytacyjna -->
        <ellipse cx="180" cy="196" rx="52" ry="9" fill="var(--pose-prop)" />
        <!-- Skrzyżowane nogi -->
        <path d="M132 190 Q180 202 228 190" fill="none" stroke="var(--pose-garment)" stroke-width="16" stroke-linecap="round" />
        <path d="M142 184 L180 194 L218 184" fill="none" stroke="var(--pose-ink)" stroke-opacity="0.28" stroke-width="1.6" stroke-linecap="round" />
        <!-- Tułów -->
        <path d="M180 184 V120" fill="none" stroke="var(--pose-garment)" stroke-width="24" stroke-linecap="round" />
        <!-- Ramiona i dłonie przy sercu (Anjali Mudra) -->
        <path d="M166 124 L148 154 L177 146 M194 124 L212 154 L183 146" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M180 135 V153" stroke="var(--pose-ink)" stroke-width="2.2" stroke-linecap="round" />
        ${headWithBun(180, 92, 0, -14, 13.5)}
        <!-- Oś pionowa oddechu -->
        <line x1="180" y1="48" x2="180" y2="70" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="3 4" />
        ${glowNode(180, 143, 6)}
      `
    ),

    /* 03. Krowa–Kot — Marjaryasana–Bitilasana */
    "cat-cow": wrapPlate(
      "03 · MARJARYASANA",
      "Fala Kręgosłupa Krowa–Kot",
      `
        <!-- Uda i podudzia -->
        <path d="M96 196 L132 196 L134 142" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Zaokrąglony kręgosłup kota -->
        <path d="M134 142 Q178 102 222 140" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <!-- Alternatywna linia wdechu (krowa) -->
        <path d="M136 146 Q178 168 220 144" fill="none" stroke="var(--pose-flow)" stroke-width="2" stroke-dasharray="4 4" />
        <!-- Ramiona pod barkami -->
        <path d="M222 140 L226 196" fill="none" stroke="var(--pose-body)" stroke-width="11" stroke-linecap="round" />
        ${headWithBun(236, 152, 9, -8, 12)}
        <!-- Strzałki fali kręgosłupa -->
        <path d="M178 96 V80 M173 85 L178 79 L183 85" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        ${glowNode(178, 122, 5.5)}
      `
    ),

    /* 04. Leżący Motyl na Wałku — Supta Baddha Konasana */
    "reclined-butterfly": wrapPlate(
      "04 · SUPTA BADDHA KONASANA",
      "Leżący Motyl na Wałku",
      `
        <!-- Długi wałek pod plecami -->
        <path d="M84 194 L182 166" stroke="var(--pose-prop)" stroke-width="22" stroke-linecap="round" />
        <!-- Otwarte kolana motyla -->
        <path d="M182 188 Q218 164 252 190 Q222 198 186 192" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Tułów oparty na wałku -->
        <path d="M180 186 L112 162" fill="none" stroke="var(--pose-garment)" stroke-width="18" stroke-linecap="round" />
        <!-- Otwarte ramię -->
        <path d="M136 168 Q154 192 178 198" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(95, 152, -11, -5, 12.5)}
        <!-- Promienie otwarcia klatki piersiowej -->
        <path d="M124 128 Q148 112 174 126" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(146, 168, 6)}
      `
    ),

    /* 05. Nogi na Ścianie — Viparita Karani */
    "legs-up-wall": wrapPlate(
      "05 · VIPARITA KARANI",
      "Nogi Oparte o Ścianę",
      `
        <!-- Wałek pod kością krzyżową -->
        <rect x="228" y="186" width="38" height="16" rx="8" fill="var(--pose-prop)" />
        <!-- Tułów leżący na macie -->
        <path d="M138 192 H248" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <!-- Nogi uniesione pionowo wzdłuż ściany -->
        <path d="M258 188 L262 78" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" />
        <path d="M258 76 H270" fill="none" stroke="var(--pose-body)" stroke-width="9" stroke-linecap="round" />
        <!-- Ramię swobodnie na podłodze -->
        <path d="M168 192 Q188 202 212 198" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(118, 188, -12, -2, 12.5)}
        <!-- Spływ odpływu napięcia w dół -->
        <path d="M240 88 V154 M235 148 L240 155 L245 148" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round" />
        ${glowNode(248, 186, 5.5)}
      `,
      { wallRight: true }
    ),

    /* 06. Pozycja Sfinksa — Salamba Bhujangasana */
    "sphinx-pose": wrapPlate(
      "06 · SALAMBA BHUJANGASANA",
      "Łagodny Sfinks",
      `
        <!-- Nogi i miednica płasko na macie -->
        <path d="M84 195 H188" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" />
        <!-- Uniesienie klatki piersiowej -->
        <path d="M184 194 Q216 184 228 144" fill="none" stroke="var(--pose-garment)" stroke-width="18" stroke-linecap="round" />
        <!-- Przedramiona równolegle na macie -->
        <path d="M226 146 L228 195 H266" fill="none" stroke="var(--pose-body)" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
        ${headWithBun(234, 118, -11, -6, 12.5)}
        <path d="M252 118 Q272 132 268 158" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(224, 156, 5.5)}
      `
    ),

    /* 07. Skręt w Leżeniu — Supta Matsyendrasana */
    "supine-twist": wrapPlate(
      "07 · SUPTA MATSYENDRASANA",
      "Łagodny Skręt w Leżeniu",
      `
        <!-- Ramiona szeroko w kształt litery T -->
        <path d="M98 156 H262" fill="none" stroke="var(--pose-body)" stroke-width="10" stroke-linecap="round" />
        <!-- Tułów -->
        <path d="M180 144 V182" fill="none" stroke="var(--pose-garment)" stroke-width="20" stroke-linecap="round" />
        <!-- Ugięte kolana opadające w bok na poduszkę -->
        <rect x="206" y="182" width="46" height="18" rx="9" fill="var(--pose-prop)" />
        <path d="M180 180 L232 178 L208 196" fill="none" stroke="var(--pose-garment)" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round" />
        ${headWithBun(180, 122, -10, -8, 12.5)}
        <!-- Spirala rozluźnienia kręgosłupa -->
        <path d="M154 168 C168 154 192 192 208 172" fill="none" stroke="var(--pose-flow)" stroke-width="2" stroke-dasharray="3 3" />
        ${glowNode(180, 168, 5.5)}
      `
    ),

    /* 08. Szczęśliwe Dziecko — Ananda Balasana */
    "happy-baby": wrapPlate(
      "08 · ANANDA BALASANA",
      "Szczęśliwe Dziecko",
      `
        <!-- Plecy płasko na macie -->
        <path d="M126 193 H216" fill="none" stroke="var(--pose-garment)" stroke-width="18" stroke-linecap="round" />
        <!-- Uniesione, ugięte nogi -->
        <path d="M210 190 L186 154 L196 108" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M218 190 L204 156 L218 112" fill="none" stroke="var(--pose-body)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Ręce chwytające zewnętrzne krawędzie stóp -->
        <path d="M148 186 L196 110" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(104, 188, -12, -3, 12.5)}
        <!-- Łuk kołysania na boki -->
        <path d="M154 92 Q196 76 236 94" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(196, 188, 5.5)}
      `
    ),

    /* 09. Pozycja Drzewa — Vrksasana */
    "tree-pose": wrapPlate(
      "09 · VRKSASANA",
      "Pozycja Drzewa — Uziemienie i Równowaga",
      `
        <!-- Noga podporowa i stopa na łydce -->
        <path d="M180 200 V132" fill="none" stroke="var(--pose-garment)" stroke-width="13" stroke-linecap="round" />
        <path d="M180 136 L212 158 L184 174" fill="none" stroke="var(--pose-garment)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Tułów -->
        <path d="M180 134 V90" fill="none" stroke="var(--pose-garment)" stroke-width="20" stroke-linecap="round" />
        <!-- Ramiona uniesione jak korona drzewa -->
        <path d="M172 94 Q146 68 168 42 M188 94 Q214 68 192 42" fill="none" stroke="var(--pose-body)" stroke-width="8.5" stroke-linecap="round" />
        ${headWithBun(180, 70, 0, -13, 11.5)}
        <!-- Korzenie uziemienia pod stopą -->
        <path d="M180 204 L166 220 M180 204 V222 M180 204 L194 220" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-linecap="round" />
        ${glowNode(180, 200, 5)}
      `
    ),

    /* 10. Łagodny Pies z Głową w Dół — Adho Mukha Svanasana */
    "downward-dog": wrapPlate(
      "10 · ADHO MUKHA SVANASANA",
      "Łagodny Pies z Głową w Dół na Miękkich Kolanach",
      `
        <!-- Nogi z lekko ugiętymi kolanami -->
        <path d="M108 198 L130 156 L168 106" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Długi odciążony kręgosłup i ramiona -->
        <path d="M168 106 L218 148" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <path d="M216 146 L256 198" fill="none" stroke="var(--pose-body)" stroke-width="10.5" stroke-linecap="round" />
        ${headWithBun(214, 158, -4, 11, 11.5)}
        <!-- Linia wydłużania kręgosłupa -->
        <path d="M158 92 L226 144" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(168, 108, 5.5)}
      `
    ),

    /* 11. Skłon Ragdoll — Uttanasana */
    "ragdoll-fold": wrapPlate(
      "11 · UTTANASANA",
      "Swobodny Skłon na Miękkich Kolanach (Ragdoll)",
      `
        <!-- Stopy i miękko ugięte kolana -->
        <path d="M166 198 L156 154 L172 110" fill="none" stroke="var(--pose-garment)" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Opadający w dół tułów -->
        <path d="M172 110 Q200 116 202 154" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <!-- Splecione łokcie zwisające w dół -->
        <path d="M202 152 L212 184 L192 182" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" />
        ${headWithBun(202, 166, 4, 12, 11.5)}
        <!-- Strzałki spływu napięcia z karku -->
        <path d="M228 136 V186 M223 180 L228 187 L233 180" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round" />
        ${glowNode(184, 118, 5)}
      `
    ),

    /* 12. Śpiący Gołąb — Eka Pada Rajakapotasana Yin */
    "sleeping-pigeon": wrapPlate(
      "12 · KAPOTASANA YIN",
      "Śpiący Gołąb na Poduszce",
      `
        <!-- Poduszka pod klatką i czołem -->
        <rect x="196" y="178" width="72" height="22" rx="11" fill="var(--pose-prop)" />
        <!-- Wyprostowana tylna noga i zgięte przednie biodro -->
        <path d="M78 197 H168 L194 186 L158 196" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Tułów opadający na poduszkę -->
        <path d="M164 184 Q194 162 224 174" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <path d="M220 174 L262 192" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(234, 174, -6, -11, 12)}
        ${glowNode(172, 186, 6)}
      `
    ),

    /* 13. Mostek Wsparty na Kostce — Setu Bandha */
    "supported-bridge": wrapPlate(
      "13 · SETU BANDHA",
      "Mostek Regeneracyjny na Kostce",
      `
        <!-- Kostka jogowa pod kością krzyżową -->
        <rect x="184" y="164" width="24" height="36" rx="4" fill="var(--pose-prop)" stroke="var(--pose-ink)" stroke-opacity="0.3" stroke-width="1.3" />
        <!-- Stopy i ugięte kolana -->
        <path d="M256 198 L236 146 L196 162" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Mostek tułowia spływający do barków -->
        <path d="M196 162 L126 192" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <path d="M138 194 H210" fill="none" stroke="var(--pose-body)" stroke-width="9" stroke-linecap="round" />
        ${headWithBun(104, 190, -12, -2, 12)}
        <path d="M152 140 Q186 122 222 134" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(196, 162, 5.5)}
      `
    ),

    /* 14. Motyl w Skłonie — Baddha Konasana Yin */
    "seated-butterfly": wrapPlate(
      "14 · BADDHA KONASANA",
      "Motyl w Łagodnym Skłonie",
      `
        <rect x="192" y="166" width="38" height="32" rx="14" fill="var(--pose-prop)" />
        <!-- Złączone podeszwy stóp i uda -->
        <path d="M136 194 L214 194" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" />
        <!-- Zaokrąglone plecy w skłonie -->
        <path d="M138 188 C134 140 174 128 202 152" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <path d="M192 146 L218 188" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(208, 158, 4, -12, 12)}
        <path d="M122 136 Q158 106 198 124" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        ${glowNode(154, 146, 5.5)}
      `
    ),

    /* 15. Nawlekanie Igły — Uwolnienie Łopatek */
    "thread-needle": wrapPlate(
      "15 · URDHVA MUKHA PASASANA",
      "Nawlekanie Igły — Rozluźnienie Barków i Łopatek",
      `
        <!-- Biodra wysoko nad kolanami -->
        <path d="M98 197 H144 L148 138" fill="none" stroke="var(--pose-garment)" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Opadający tułów do barku na macie -->
        <path d="M148 138 L214 186" fill="none" stroke="var(--pose-garment)" stroke-width="17" stroke-linecap="round" />
        <!-- Ramię wsunięte pod klatkę i drugie wyciągnięte w przód -->
        <path d="M214 188 L182 198 M216 184 L268 196" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(224, 186, 8, -9, 12)}
        ${glowNode(208, 184, 6)}
      `
    ),

    /* 16. Skłon Boczny w Siadzie — Otwarcie Żeber */
    "seated-side-bend": wrapPlate(
      "16 · PARIVRTTA JANU SIRSASANA",
      "Otwarcie Boku Ciała i Mięśni Międzyżebrowych",
      `
        <!-- Skrzyżowane nogi na macie -->
        <path d="M130 194 Q180 202 230 194" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" />
        <!-- Tułów pochylony w bok -->
        <path d="M178 188 Q182 152 202 124" fill="none" stroke="var(--pose-garment)" stroke-width="21" stroke-linecap="round" />
        <!-- Jedna dłoń podparta na macie, drugie ramię łukiem nad głową -->
        <path d="M196 134 L236 196" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        <path d="M188 122 C168 92 204 68 238 86" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(208, 104, -10, -8, 12)}
        <!-- Łuk oddechu bocznego w żebra -->
        <path d="M154 166 Q152 126 174 102" fill="none" stroke="var(--pose-flow)" stroke-width="2" stroke-dasharray="4 4" />
        ${glowNode(176, 148, 5.5)}
      `
    ),

    /* 17. Niski Wykrok — Uwolnienie Mięśnia Biodrowo-Lędźwiowego (Psoas) */
    "low-lunge": wrapPlate(
      "17 · ANJANEYASANA",
      "Łagodny Niski Wykrok — Uwolnienie Mięśnia Psoas",
      `
        <!-- Koc pod tylnym kolanem -->
        <rect x="118" y="192" width="38" height="9" rx="4" fill="var(--pose-prop)" />
        <!-- Tylna noga i przedni wykrok -->
        <path d="M88 198 H138 L188 158 L232 152 L232 198" fill="none" stroke="var(--pose-garment)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Pionowy tułów i dłonie na sercu -->
        <path d="M188 158 L184 108" fill="none" stroke="var(--pose-garment)" stroke-width="19" stroke-linecap="round" />
        <path d="M184 114 L204 134 L188 136" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" />
        ${headWithBun(184, 84, -11, -6, 12.5)}
        ${glowNode(172, 166, 6)}
      `
    ),

    /* 18. Uścisk Motyla — Stymulacja Bilateralna (Butterfly Hug) */
    "butterfly-hug": wrapPlate(
      "18 · BUTTERFLY HUG",
      "Uścisk Motyla — Somatyczna Stymulacja Bilateralna",
      `
        <!-- Popiersie w spokojnym siadzie -->
        <path d="M132 204 C136 150 154 132 180 132 C206 132 224 150 228 204" fill="var(--pose-garment)" />
        <!-- Skrzyżowane na piersi przedramiona i dłonie pod obojczykami -->
        <path d="M144 196 L202 146 M216 196 L158 146" fill="none" stroke="var(--pose-body)" stroke-width="11" stroke-linecap="round" />
        <path d="M144 196 L202 146 M216 196 L158 146" fill="none" stroke="var(--pose-ink)" stroke-opacity="0.22" stroke-width="1.6" stroke-linecap="round" />
        ${headWithBun(180, 96, 0, -15, 16)}
        <!-- Naprzemienne fale opukiwania L / P -->
        <circle cx="154" cy="144" r="14" fill="none" stroke="var(--pose-flow)" stroke-width="1.7" stroke-dasharray="3 3" />
        <circle cx="206" cy="144" r="14" fill="none" stroke="var(--pose-flow)" stroke-width="1.7" stroke-dasharray="3 3" />
        ${glowNode(154, 144, 4.5)}
        ${glowNode(206, 144, 4.5)}
      `,
      { hideMat: true }
    ),

    /* 19. Oddech Przeponowy 360° (Konstruktywny Odpoczynek) */
    "diaphragm-breath": wrapPlate(
      "19 · ODDECH PRZEPONOWY 360°",
      "Pozycja Konstruktywnego Odpoczynku z Dłońmi na Brzuchu i Sercu",
      `
        <!-- Ugięte kolana oparte o siebie i plecy na macie -->
        <path d="M116 193 H198 L232 144 L264 198" fill="none" stroke="var(--pose-garment)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Dłoń na sercu i dłoń na dolnych żebrach -->
        <path d="M140 186 Q158 168 176 178" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(94, 188, -12, -3, 12.5)}
        <!-- Fale rozszerzania przepony -->
        <path d="M150 156 Q172 140 194 156" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 3" />
        <path d="M142 144 Q172 122 202 144" fill="none" stroke="var(--pose-flow)" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.7" />
        ${glowNode(172, 178, 6)}
      `
    ),

    /* 20. Westchnienie Fizjologiczne (2 Wdechy + Długi Wydech) */
    "physiological-sigh": wrapPlate(
      "20 · WESTCHNIENIE FIZJOLOGICZNE",
      "Podwójny Wdech Nosem i Wydłużony Wydech Ustami",
      `
        <!-- Spokojny profil sylwetki -->
        <path d="M118 206 C122 158 140 138 166 138 C190 138 206 158 210 206" fill="var(--pose-garment)" />
        <circle cx="144" cy="88" r="7" fill="var(--pose-ink)" />
        <circle cx="166" cy="98" r="18" fill="var(--pose-body)" stroke="var(--pose-ink)" stroke-width="1.8" />
        <!-- Dwie krótkie fale wdechu + długa fala wydechu -->
        <path d="M196 86 Q216 76 232 86" fill="none" stroke="var(--pose-ink)" stroke-width="2" stroke-linecap="round" />
        <path d="M202 94 Q222 84 240 94" fill="none" stroke="var(--pose-ink)" stroke-width="2" stroke-linecap="round" />
        <path d="M196 108 C228 108 252 122 286 112" fill="none" stroke="var(--pose-flow)" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round" />
        ${glowNode(166, 156, 6)}
      `,
      { hideMat: true }
    ),

    /* 21. Rozluźnianie Szczęki, Karku i Nerwu Błędnego */
    "jaw-vagus-release": wrapPlate(
      "21 · REGULACJA NERWU BŁĘDNEGO",
      "Orientacja Wzrokowa i Rozluźnienie Szczęki oraz Podpotylicy",
      `
        <path d="M128 206 C132 158 152 140 180 140 C208 140 228 158 232 206" fill="var(--pose-garment)" />
        <!-- Dłonie splecione z tyłu głowy (ćwiczenie Rosenberga) -->
        <path d="M144 152 L120 104 L164 96 M216 152 L240 104 L196 96" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" />
        ${headWithBun(180, 100, 0, -16, 16)}
        <!-- Łuk spokojnego skierowania wzroku w bok -->
        <path d="M138 64 Q180 48 222 64" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 4" />
        <path d="M216 59 L223 64 L215 68" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-linecap="round" />
        ${glowNode(180, 118, 5.5)}
      `,
      { hideMat: true }
    ),

    /* 22. Przyciąganie Kolan do Klatki — Apanasana */
    "knees-to-chest": wrapPlate(
      "22 · APANASANA",
      "Kołysanie Kolan przy Klatce Piersiowej — Masaż Lędźwi",
      `
        <!-- Zaokrąglone plecy na macie -->
        <path d="M122 190 Q168 198 214 184" fill="none" stroke="var(--pose-garment)" stroke-width="18" stroke-linecap="round" />
        <!-- Kolana przyciągnięte do klatki -->
        <path d="M210 182 L168 144 L222 154" fill="none" stroke="var(--pose-garment)" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Ramiona obejmujące golenie -->
        <path d="M138 182 L182 146" fill="none" stroke="var(--pose-body)" stroke-width="10" stroke-linecap="round" />
        ${headWithBun(100, 184, -12, -3, 12.5)}
        <!-- Łuk delikatnego kołysania miednicy -->
        <path d="M148 214 Q180 222 212 214" fill="none" stroke="var(--pose-flow)" stroke-width="1.8" stroke-dasharray="4 3" />
        ${glowNode(176, 190, 5.5)}
      `
    ),

    /* 23. Somatyczne Strzepywanie Napięcia (Shaking & Grounding) */
    "somatic-shaking": wrapPlate(
      "23 · SOMATIC SHAKING",
      "Somatyczne Strzepywanie Napięcia i Miękkie Uziemienie",
      `
        <!-- Lekko ugięte kolana i sprężysta sylwetka stojąca -->
        <path d="M168 198 L162 162 L174 132 M192 198 L198 162 L186 132" fill="none" stroke="var(--pose-garment)" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M180 134 V92" fill="none" stroke="var(--pose-garment)" stroke-width="20" stroke-linecap="round" />
        <!-- Swobodne, rozluźnione ramiona i nadgarstki -->
        <path d="M168 96 Q146 122 142 150 M192 96 Q214 122 218 150" fill="none" stroke="var(--pose-body)" stroke-width="9" stroke-linecap="round" />
        ${headWithBun(180, 70, 0, -13, 12)}
        <!-- Fale wibracji rozładowującej napięcie -->
        <path d="M126 136 Q120 146 126 156 M234 136 Q240 146 234 156" fill="none" stroke="var(--pose-flow)" stroke-width="1.9" stroke-linecap="round" />
        <path d="M142 170 Q136 180 142 190 M218 170 Q224 180 218 190" fill="none" stroke="var(--pose-flow)" stroke-width="1.7" stroke-linecap="round" opacity="0.75" />
        ${glowNode(180, 134, 5)}
      `
    ),

    /* 24. Głęboki Odpoczynek — Savasana z Wałkiem pod Kolanami */
    "savasana-rest": wrapPlate(
      "24 · SAVASANA",
      "Głęboka Integracja i Odpoczynek z Wałkiem pod Kolanami",
      `
        <!-- Wałek pod kolanami i płaska poduszka pod głową -->
        <circle cx="218" cy="186" r="13" fill="var(--pose-prop)" />
        <rect x="78" y="192" width="34" height="8" rx="4" fill="var(--pose-prop)" />
        <!-- Ciało spoczywające na macie -->
        <path d="M114 192 H194 L218 174 L268 196" fill="none" stroke="var(--pose-garment)" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Otwarte dłonie skierowane ku górze -->
        <path d="M138 192 L178 198" fill="none" stroke="var(--pose-body)" stroke-width="9.5" stroke-linecap="round" />
        ${headWithBun(94, 184, -12, -2, 12.5)}
        <!-- Spokojna fala integracji układu nerwowego -->
        <path d="M114 146 Q180 132 246 146" fill="none" stroke="var(--pose-flow)" stroke-width="1.6" stroke-dasharray="4 5" />
        ${glowNode(156, 188, 5.5)}
      `
    ),
  };

  window.AM_POSE_SVGS = {
    get(id) {
      return POSES[id] || POSES["sukhasana-mudra"];
    },
    keys() {
      return Object.keys(POSES);
    },
  };
})();
