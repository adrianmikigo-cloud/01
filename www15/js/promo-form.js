/**
 * OKAZJA LOKALNIE (www15) — Moduł szybkiego dodawania, edytowania i duplikowania promocji (<40 s).
 * Obsługuje: przeciągnij i upuść (Drag & Drop), aparat telefonu (capture="environment"),
 * dodawanie wielu zdjęć z kompresją Canvas, automatyczne wyliczanie rabatu % na żywo,
 * szybkie szablony dat oraz duplikowanie wcześniejszej promocji.
 */

import { CATEGORIES, PROMO_TYPES, getCategoryById } from './demo-shops.js';
import { calcDiscountPercent, formatIsoDateLocal, addDaysIso } from './demo-deals.js';
import { saveDeal, getShops, getAllDealsEnriched } from './storage-service.js';
import { escapeHtml, formatPLN, showToast } from './deal-card.js';

const PRESET_CATEGORY_PHOTOS = {
  spozywcze: ['assets/images/grocery-olive-oils.jpg', 'assets/images/grocery-cheese-honey.jpg', 'assets/images/specialty-coffee-jar.jpg'],
  piekarnia: ['assets/images/bakery-sourdough.jpg', 'assets/images/bakery-croissants.jpg', 'assets/images/bakery-pastries.jpg'],
  'mieso-wedliny': ['assets/images/butcher-sausages.jpg', 'assets/images/butcher-salami.jpg', 'assets/images/butcher-board.jpg'],
  'warzywa-owoce': ['assets/images/produce-crates.jpg', 'assets/images/produce-apples.jpg', 'assets/images/produce-berries.jpg'],
  odziez: ['assets/images/fashion-sweaters-warm.jpg', 'assets/images/fashion-boutique-rack.jpg', 'assets/images/fashion-knitwear.jpg'],
  'dom-ogrod': ['assets/images/garden-terracotta-plants.jpg', 'assets/images/home-ceramics-floral.jpg', 'assets/images/home-tableware-minimal.jpg'],
  elektronika: ['assets/images/electronics-headphones.jpg', 'assets/images/electronics-speaker-desk.jpg'],
  drogeria: ['assets/images/drugstore-bottles.jpg', 'assets/images/drugstore-organic-shelf.jpg', 'assets/images/drugstore-wellness.jpg'],
  'dla-dzieci': ['assets/images/kids-wooden-toys.jpg', 'assets/images/kids-playroom.jpg'],
  zwierzeta: ['assets/images/pets-treats-bowl.jpg', 'assets/images/pets-jar-pouring.jpg'],
  pozostale: ['assets/images/florist-bouquets.jpg', 'assets/images/hardware-paint-tools.jpg']
};

/**
 * Kompresuje plik graficzny z telefonu lub komputera do lekkiego JPEG (max 880px),
 * dzięki czemu zdjęcia mieszczą się bezpiecznie w LocalStorage.
 */
export function compressImageFile(file, maxDim = 880, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku zdjęcia.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Nieprawidłowy format obrazu.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function createPromoFormController({
  mountEl,
  getActiveShopId,
  onSaved
}) {
  let editingId = null;
  let currentImages = [];

  function resetBlankState(shopId) {
    editingId = null;
    const todayIso = formatIsoDateLocal(new Date());
    const shop = getShops().find((s) => s.id === shopId) || getShops()[0];
    const defaultCat = shop?.categoryId || 'spozywcze';
    currentImages = [getCategoryById(defaultCat).image];

    return {
      id: '',
      shopId: shop?.id || 'shop-01',
      title: '',
      regularPrice: '',
      promoPrice: '',
      categoryId: defaultCat,
      promoType: 'oferta-dnia',
      stockQty: 10,
      startDate: todayIso,
      endDate: addDaysIso(2),
      expiryDate: '',
      description: ''
    };
  }

  function render(initialData = null) {
    if (!mountEl) return;
    const shops = getShops();
    const activeShopId = getActiveShopId();
    const state = initialData || resetBlankState(activeShopId);
    if (initialData) {
      editingId = initialData.id || null;
      currentImages = Array.isArray(initialData.images) && initialData.images.length > 0
        ? [...initialData.images]
        : [getCategoryById(state.categoryId).image];
    }

    const previousShopDeals = getAllDealsEnriched().filter((d) => d.shopId === state.shopId);

    mountEl.innerHTML = `
      <form id="quick-promo-form" class="promo-form" novalidate>
        <div class="promo-form__header">
          <div>
            <span class="section-eyebrow">${editingId ? 'Edycja istniejącej promocji' : 'Błyskawiczna publikacja w 30 sekund'}</span>
            <h3 class="promo-form__title">${editingId ? 'Edytuj promocję sklepu' : 'Dodaj nową promocję'}</h3>
          </div>

          <div class="promo-form__quick-copy">
            <label for="pf-duplicate-select" class="sr-only">Skopiuj wcześniejszą promocję</label>
            <select id="pf-duplicate-select" class="ol-input ol-input--sm">
              <option value="">📋 Wypełnij na bazie wcześniejszej oferty...</option>
              ${previousShopDeals
                .slice(0, 12)
                .map(
                  (d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.title.slice(0, 52))} (-${d.discountPercent}%)</option>`
                )
                .join('')}
            </select>
            ${
              editingId
                ? `<button type="button" class="btn btn--ghost btn--xs" id="pf-cancel-edit">Anuluj edycję</button>`
                : ''
            }
          </div>
        </div>

        <div class="promo-form__grid">
          <div class="form-field form-field--span-2">
            <label for="pf-shop">Sklep publikujący ofertę *</label>
            <select id="pf-shop" name="shopId" class="ol-input" required>
              ${shops
                .map(
                  (s) => `
                  <option value="${escapeHtml(s.id)}" ${s.id === state.shopId ? 'selected' : ''}>
                    ${escapeHtml(s.name)} — ${escapeHtml(s.city)} (${escapeHtml(s.address)})
                  </option>
                `
                )
                .join('')}
            </select>
          </div>

          <div class="form-field form-field--span-2">
            <label for="pf-title">Nazwa produktu lub zestawu promocyjnego *</label>
            <input
              type="text"
              id="pf-title"
              name="title"
              class="ol-input"
              placeholder="np. Chleb żytni na zakwasie + 2 drożdżówki z jagodami"
              value="${escapeHtml(state.title)}"
              required
              enterkeyhint="next"
            />
            <span class="field-error" id="pf-err-title" aria-live="polite"></span>
          </div>

          <!-- Zdjęcia: Drag & Drop + Kamera z telefonu + Wiele zdjęć -->
          <div class="form-field form-field--span-2">
            <label>Zdjęcia produktu (możesz dodać kilka zdjęć) *</label>
            <div class="photo-dropzone" id="pf-dropzone" tabindex="0" role="button" aria-label="Przeciągnij zdjęcia produktu lub kliknij, aby wybrać z dysku">
              <div class="photo-dropzone__prompt">
                <strong>📷 Przeciągnij i upuść zdjęcia tutaj</strong>
                <span>lub wybierz wygodną opcję poniżej (obsługa aparatu smartfona i wielu zdjęć)</span>
              </div>
              <div class="photo-dropzone__buttons">
                <label class="btn btn--outline btn--sm photo-upload-label">
                  <span>📱 Zrób zdjęcie telefonem</span>
                  <input type="file" id="pf-camera-input" accept="image/*" capture="environment" hidden />
                </label>
                <label class="btn btn--ghost btn--sm photo-upload-label">
                  <span>🖼️ Wybierz zdjęcia z galerii</span>
                  <input type="file" id="pf-files-input" accept="image/*" multiple hidden />
                </label>
              </div>
            </div>

            <div class="photo-presets-bar">
              <span>Szybkie zdjęcie przykładowe z kategorii:</span>
              <div class="photo-presets-list" id="pf-presets-list"></div>
            </div>

            <div class="uploaded-photos-strip" id="pf-photos-strip" aria-label="Wybrane zdjęcia promocji"></div>
          </div>

          <div class="form-field">
            <label for="pf-regular-price">Cena regularna (zł) *</label>
            <input
              type="number"
              id="pf-regular-price"
              name="regularPrice"
              class="ol-input"
              inputmode="decimal"
              min="0"
              step="0.01"
              placeholder="np. 39.90"
              value="${state.regularPrice !== '' && state.regularPrice !== null ? escapeHtml(state.regularPrice) : ''}"
              required
            />
            <span class="field-error" id="pf-err-reg" aria-live="polite"></span>
          </div>

          <div class="form-field">
            <label for="pf-promo-price">Cena promocyjna (zł) *</label>
            <input
              type="number"
              id="pf-promo-price"
              name="promoPrice"
              class="ol-input"
              inputmode="decimal"
              min="0"
              step="0.01"
              placeholder="np. 19.90 (lub 0 dla darmowej)"
              value="${state.promoPrice !== '' && state.promoPrice !== null ? escapeHtml(state.promoPrice) : ''}"
              required
            />
            <span class="field-error" id="pf-err-promo" aria-live="polite"></span>
          </div>

          <!-- Automatycznie obliczany rabat procentowy na żywo -->
          <div class="form-field form-field--span-2">
            <div class="live-discount-banner" id="pf-live-discount" aria-live="polite">
              <div>
                <span class="live-discount-banner__label">Automatycznie obliczony rabat:</span>
                <strong class="live-discount-banner__value" id="pf-discount-output">0%</strong>
              </div>
              <span class="live-discount-banner__sub" id="pf-savings-output">Wpisz cenę regularną i promocyjną, aby przeliczyć oszczędność klienta.</span>
            </div>
          </div>

          <div class="form-field">
            <label for="pf-category">Kategoria *</label>
            <select id="pf-category" name="categoryId" class="ol-input">
              ${CATEGORIES.map(
                (c) => `<option value="${escapeHtml(c.id)}" ${c.id === state.categoryId ? 'selected' : ''}>${c.icon} ${escapeHtml(c.name)}</option>`
              ).join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="pf-promo-type">Typ promocji *</label>
            <select id="pf-promo-type" name="promoType" class="ol-input">
              ${PROMO_TYPES.map(
                (t) => `<option value="${escapeHtml(t.id)}" ${t.id === state.promoType ? 'selected' : ''}>${escapeHtml(t.label)}</option>`
              ).join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="pf-stock">Ilość dostępnych sztuk / zestawów</label>
            <input
              type="number"
              id="pf-stock"
              name="stockQty"
              class="ol-input"
              inputmode="numeric"
              min="1"
              step="1"
              placeholder="np. 10"
              value="${state.stockQty ?? ''}"
            />
          </div>

          <div class="form-field">
            <label for="pf-expiry">Termin przydatności do spożycia (opcjonalnie)</label>
            <input
              type="date"
              id="pf-expiry"
              name="expiryDate"
              class="ol-input"
              value="${escapeHtml(state.expiryDate || '')}"
            />
          </div>

          <div class="form-field">
            <label for="pf-start">Data rozpoczęcia *</label>
            <input
              type="date"
              id="pf-start"
              name="startDate"
              class="ol-input"
              value="${escapeHtml(state.startDate)}"
              required
            />
          </div>

          <div class="form-field">
            <label for="pf-end">Data zakończenia * <small>(po tej dacie wygaśnie automatycznie)</small></label>
            <input
              type="date"
              id="pf-end"
              name="endDate"
              class="ol-input"
              value="${escapeHtml(state.endDate)}"
              required
            />
            <span class="field-error" id="pf-err-dates" aria-live="polite"></span>
          </div>

          <div class="form-field form-field--span-2">
            <div class="quick-duration-bar">
              <span>Szybki czas trwania:</span>
              <button type="button" class="chip-btn" data-quick-days="0">Tylko dzisiaj</button>
              <button type="button" class="chip-btn" data-quick-days="1">Do jutra</button>
              <button type="button" class="chip-btn" data-quick-days="3">3 dni</button>
              <button type="button" class="chip-btn" data-quick-days="7">Tydzień</button>
              <button type="button" class="chip-btn" data-schedule-future="2">Zaplanuj za 2 dni</button>
            </div>
          </div>

          <div class="form-field form-field--span-2">
            <label for="pf-desc">Krótki opis oferty dla klienta</label>
            <textarea
              id="pf-desc"
              name="description"
              class="ol-input"
              rows="3"
              placeholder="Napisz 1–2 zdania: dlaczego warto wpaść, w jakich godzinach najlepiej odebrać..."
            >${escapeHtml(state.description || '')}</textarea>
          </div>
        </div>

        <div class="promo-form__actions">
          <button type="submit" class="btn btn--primary btn--lg">
            <span>${editingId ? '💾 Zapisz zmiany w promocji' : '🚀 Opublikuj promocję teraz'}</span>
          </button>
          <span class="promo-form__hint">Oferta pojawi się natychmiast na stronie głównej, mapie i w kalendarzu (bez opłat i bez prowizji).</span>
        </div>
      </form>
    `;

    bindFormEvents(state);
  }

  function renderPhotosStrip() {
    const strip = mountEl.querySelector('#pf-photos-strip');
    if (!strip) return;
    strip.innerHTML = currentImages
      .map(
        (src, idx) => `
        <div class="uploaded-photo-item">
          <img src="${escapeHtml(src)}" alt="Zdjęcie produktu ${idx + 1}" width="110" height="82" />
          ${idx === 0 ? '<span class="uploaded-photo-item__main">Główne</span>' : ''}
          ${
            currentImages.length > 1
              ? `<button type="button" class="uploaded-photo-item__remove" data-remove-img="${idx}" aria-label="Usuń zdjęcie ${idx + 1}">✕</button>`
              : ''
          }
        </div>
      `
      )
      .join('');

    strip.querySelectorAll('[data-remove-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-img'));
        if (currentImages.length > 1) {
          currentImages.splice(idx, 1);
          renderPhotosStrip();
        }
      });
    });
  }

  function renderPresetsForCategory(catId) {
    const box = mountEl.querySelector('#pf-presets-list');
    if (!box) return;
    const list = PRESET_CATEGORY_PHOTOS[catId] || PRESET_CATEGORY_PHOTOS.spozywcze;
    box.innerHTML = list
      .map(
        (src, i) => `
        <button type="button" class="preset-thumb-btn" data-add-preset="${escapeHtml(src)}" title="Dodaj to zdjęcie do oferty">
          <img src="${escapeHtml(src)}" alt="Wzór ${i + 1}" width="54" height="40" />
        </button>
      `
      )
      .join('');

    box.querySelectorAll('[data-add-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-add-preset');
        if (src && !currentImages.includes(src)) {
          currentImages.unshift(src);
        } else if (src) {
          currentImages = [src, ...currentImages.filter((x) => x !== src)];
        }
        renderPhotosStrip();
      });
    });
  }

  function updateLiveDiscount() {
    const regEl = mountEl.querySelector('#pf-regular-price');
    const promoEl = mountEl.querySelector('#pf-promo-price');
    const typeEl = mountEl.querySelector('#pf-promo-type');
    const outPct = mountEl.querySelector('#pf-discount-output');
    const outSub = mountEl.querySelector('#pf-savings-output');
    if (!regEl || !promoEl || !outPct || !outSub) return;

    if (typeEl?.value === 'darmowe') {
      promoEl.value = '0';
    }

    const reg = parseFloat(regEl.value);
    const promo = parseFloat(promoEl.value);
    if (typeEl?.value === 'darmowe' || (promo === 0 && reg > 0)) {
      outPct.textContent = '-100% (ZA DARMO)';
      outSub.textContent = reg > 0
        ? `Klient otrzymuje produkt o wartości ${formatPLN(reg)} bezpłatnie!`
        : 'Oferta oznaczona jako całkowicie bezpłatna (0,00 zł).';
      return;
    }

    if (!Number.isFinite(reg) || !Number.isFinite(promo) || reg <= 0) {
      outPct.textContent = '0%';
      outSub.textContent = 'Wpisz cenę regularną i niższą cenę promocyjną.';
      return;
    }

    if (promo >= reg) {
      outPct.textContent = '0%';
      outSub.textContent = 'Uwaga: cena promocyjna powinna być niższa od ceny regularnej.';
      return;
    }

    const pct = calcDiscountPercent(reg, promo);
    const saved = reg - promo;
    outPct.textContent = `-${pct}%`;
    outSub.textContent = `Klient oszczędza ${formatPLN(saved)} na sztuce / zestawie.`;
  }

  async function handleFilesList(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;
    for (const file of files.slice(0, 5)) {
      try {
        const dataUrl = await compressImageFile(file);
        // Jeśli na liście było wyłącznie domyślne zdjęcie przykładowe, zastąp je pierwszym wgranym zdjęciem
        if (currentImages.length === 1 && currentImages[0].startsWith('assets/images/')) {
          currentImages = [dataUrl];
        } else {
          currentImages.push(dataUrl);
        }
      } catch (err) {
        showToast(err.message || 'Błąd przetwarzania zdjęcia', 'error');
      }
    }
    renderPhotosStrip();
    showToast('Zdjęcie dodane do oferty!', 'success');
  }

  function bindFormEvents(state) {
    renderPhotosStrip();
    renderPresetsForCategory(state.categoryId);
    updateLiveDiscount();

    const form = mountEl.querySelector('#quick-promo-form');
    const regEl = mountEl.querySelector('#pf-regular-price');
    const promoEl = mountEl.querySelector('#pf-promo-price');
    const catEl = mountEl.querySelector('#pf-category');
    const typeEl = mountEl.querySelector('#pf-promo-type');
    const startEl = mountEl.querySelector('#pf-start');
    const endEl = mountEl.querySelector('#pf-end');
    const dropzone = mountEl.querySelector('#pf-dropzone');
    const camInput = mountEl.querySelector('#pf-camera-input');
    const filesInput = mountEl.querySelector('#pf-files-input');
    const dupSelect = mountEl.querySelector('#pf-duplicate-select');

    regEl?.addEventListener('input', updateLiveDiscount);
    promoEl?.addEventListener('input', updateLiveDiscount);
    typeEl?.addEventListener('change', () => {
      if (typeEl.value === 'darmowe') {
        if (!regEl.value) regEl.value = '15.00';
        promoEl.value = '0';
      }
      updateLiveDiscount();
    });

    catEl?.addEventListener('change', () => {
      renderPresetsForCategory(catEl.value);
      if (currentImages.length === 1 && currentImages[0].startsWith('assets/images/')) {
        currentImages = [getCategoryById(catEl.value).image];
        renderPhotosStrip();
      }
    });

    camInput?.addEventListener('change', (e) => handleFilesList(e.target.files));
    filesInput?.addEventListener('change', (e) => handleFilesList(e.target.files));

    if (dropzone) {
      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove('is-dragover');
        });
      });
      dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer?.files?.length) {
          handleFilesList(e.dataTransfer.files);
        }
      });
    }

    mountEl.querySelectorAll('[data-quick-days]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const days = Number(btn.getAttribute('data-quick-days')) || 0;
        const todayIso = formatIsoDateLocal(new Date());
        if (startEl) startEl.value = todayIso;
        if (endEl) endEl.value = addDaysIso(days);
      });
    });

    mountEl.querySelector('[data-schedule-future]')?.addEventListener('click', () => {
      if (startEl) startEl.value = addDaysIso(2);
      if (endEl) endEl.value = addDaysIso(6);
      showToast('Ustawiono publikację z wyprzedzeniem (trafi do „Oczekujących”).');
    });

    dupSelect?.addEventListener('change', () => {
      const id = dupSelect.value;
      if (!id) return;
      const found = getAllDealsEnriched().find((d) => d.id === id);
      if (found) {
        render({
          ...found,
          id: '',
          title: `${found.title} (nowa partia)`,
          startDate: formatIsoDateLocal(new Date()),
          endDate: addDaysIso(2)
        });
        showToast('Skopiowano dane wcześniejszej promocji — sprawdź i kliknij Opublikuj!');
      }
    });

    mountEl.querySelector('#pf-cancel-edit')?.addEventListener('click', () => {
      render(null);
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleEl = mountEl.querySelector('#pf-title');
      const errTitle = mountEl.querySelector('#pf-err-title');
      const errReg = mountEl.querySelector('#pf-err-reg');
      const errPromo = mountEl.querySelector('#pf-err-promo');
      const errDates = mountEl.querySelector('#pf-err-dates');

      [errTitle, errReg, errPromo, errDates].forEach((el) => {
        if (el) el.textContent = '';
      });

      const title = String(titleEl?.value || '').trim();
      const promoType = typeEl?.value || 'lokalna-okazja';
      const regVal = parseFloat(regEl?.value);
      const promoVal = promoType === 'darmowe' ? 0 : parseFloat(promoEl?.value);
      const startDate = startEl?.value || formatIsoDateLocal(new Date());
      const endDate = endEl?.value || startDate;

      let hasError = false;
      if (title.length < 3) {
        if (errTitle) errTitle.textContent = 'Podaj czytelną nazwę produktu (min. 3 znaki).';
        hasError = true;
      }
      if (promoType !== 'darmowe' && (!Number.isFinite(regVal) || regVal <= 0)) {
        if (errReg) errReg.textContent = 'Podaj cenę regularną większą od 0 zł.';
        hasError = true;
      }
      if (promoType !== 'darmowe' && (!Number.isFinite(promoVal) || promoVal < 0 || promoVal >= regVal)) {
        if (errPromo) errPromo.textContent = 'Cena promocyjna musi być niższa niż cena regularna.';
        hasError = true;
      }
      if (endDate < startDate) {
        if (errDates) errDates.textContent = 'Data zakończenia nie może być wcześniejsza niż rozpoczęcia.';
        hasError = true;
      }

      if (hasError) {
        mountEl.querySelector('.field-error:not(:empty)')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const saved = saveDeal({
        id: editingId || undefined,
        shopId: mountEl.querySelector('#pf-shop')?.value || getActiveShopId(),
        title,
        images: currentImages,
        regularPrice: Number.isFinite(regVal) ? regVal : 0,
        promoPrice: promoVal,
        categoryId: catEl?.value || 'spozywcze',
        promoType,
        stockQty: mountEl.querySelector('#pf-stock')?.value,
        startDate,
        endDate,
        expiryDate: mountEl.querySelector('#pf-expiry')?.value || '',
        description: mountEl.querySelector('#pf-desc')?.value || '',
        status: 'auto',
        isDemo: false
      });

      showToast(
        editingId
          ? `Zaktualizowano promocję „${saved.title}”!`
          : `Opublikowano promocję „${saved.title}” (-${saved.discountPercent}%)!`,
        'success'
      );

      render(null);
      if (onSaved) onSaved(saved);
    });
  }

  function loadForEdit(deal) {
    render(deal);
    mountEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return {
    render,
    loadForEdit
  };
}
