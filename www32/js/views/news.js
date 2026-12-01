/** KOCIEWIE LIVE — aktualności redakcyjne i zapowiedzi. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { news, newsById, eventBySlug, getSiteUrl } from '../core/data.js';
import { newsCard, picture, eventCard } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { formatDate } from '../core/format.js';
import { refreshReveals } from '../core/motion.js';
import { render as renderNotFound } from './notfound.js';

export function renderIndex(root, ctx) {
  const items = news();
  const tags = [...new Set(items.flatMap((item) => item.tags || []))];
  const page = document.createElement('div');
  page.className = 'view view--news';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Redakcja',
      title: 'Aktualności i zapowiedzi',
      lead: 'Krótkie teksty o tym, co dzieje się w regionie. Każdy materiał wskazuje źródło i powiązane wydarzenie — bez przepisywania komunikatów organizatorów.',
      count: { value: items.length, label: items.length === 1 ? 'materiał' : 'materiałów' },
    })}
    <div class="container">
      <div class="news-tags" role="group" aria-label="Filtruj aktualności po tagu">
        <button type="button" class="chip is-active" data-news-tag="">Wszystkie</button>
        ${tags.map((tag) => `<button type="button" class="chip" data-news-tag="${esc(tag)}">${esc(tag)}</button>`).join('')}
      </div>
      <div class="news-grid news-grid--wide" data-news-grid>
        ${items.map((item) => newsCard(item)).join('')}
      </div>
      <p class="empty-state empty-state--sm" data-news-empty hidden>Brak materiałów z tym tagiem.</p>
      <aside class="callout">
        <div>
          <span class="eyebrow">Zasady redakcyjne</span>
          <h2>Informacja + link do źródła</h2>
          <p>Nie kopiujemy treści organizatorów w całości. Piszemy własne, krótkie zapowiedzi i zawsze linkujemy do oryginalnego ogłoszenia. Jeśli zauważysz błąd — zgłoś go przez formularz kontaktowy.</p>
        </div>
        <a class="btn btn--primary" href="${link('/zrodla')}">Katalog źródeł ${icon('arrow-right')}</a>
      </aside>
    </div>`;

  const grid = page.querySelector('[data-news-grid]');
  const empty = page.querySelector('[data-news-empty]');
  page.addEventListener('click', (event) => {
    const button = event.target.closest('[data-news-tag]');
    if (!button) return;
    page.querySelectorAll('[data-news-tag]').forEach((chip) => chip.classList.toggle('is-active', chip === button));
    const tag = button.dataset.newsTag;
    let shown = 0;
    grid.querySelectorAll('.news-card').forEach((card) => {
      const match = !tag || card.textContent.includes(tag);
      card.hidden = !match;
      if (match) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  });

  setDocumentMeta({
    title: 'Aktualności i zapowiedzi z Kociewia | KOCIEWIE LIVE',
    description: 'Lokalne aktualności, zapowiedzi wydarzeń i informacje redakcyjne z Kociewia. Każdy materiał ze źródłem.',
    canonical: `${getSiteUrl()}index.html#/aktualnosci`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Aktualności z Kociewia',
      url: `${getSiteUrl()}index.html#/aktualnosci`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}

export function renderDetail(root, ctx) {
  const id = ctx.params?.id || ctx.segments?.[1] || '';
  const item = newsById(id);
  if (!item) return renderNotFound(root, ctx);

  const related = item.eventId ? eventBySlug(item.eventId) : null;
  const others = news().filter((entry) => entry.id !== item.id).slice(0, 3);
  const page = document.createElement('div');
  page.className = 'view view--article';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: `${item.typeLabel || 'Aktualność'} · ${formatDate(item.addedAt)}`,
      title: item.title,
      lead: item.lead,
      breadcrumbs: [
        { label: 'Start', route: '/' },
        { label: 'Aktualności', route: '/aktualnosci' },
      ],
    })}
    <div class="container">
      <article class="article">
        <figure class="article__figure">
          ${picture(item.image, item.title, { eager: true, sizes: '(max-width: 900px) 92vw, 60vw' })}
          <figcaption>${esc(item.sourceName)} · materiał poglądowy / plakat organizatora</figcaption>
        </figure>
        <div class="article__body">
          ${(item.body || []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
          <div class="article__tags">${(item.tags || []).map((tag) => `<span class="chip chip--static">${esc(tag)}</span>`).join('')}</div>
          <div class="detail-source">
            ${icon('database')}
            <span>Źródło materiału:</span>
            <a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.sourceName)} ${icon('external')}</a>
          </div>
          <p class="detail-note">Materiał redakcyjny przygotowany na podstawie komunikatu organizatora. Daty, godziny i ceny mogą ulec zmianie — wiążące są informacje w źródle.</p>
        </div>
      </article>

      ${
        related
          ? `<section class="article-related" aria-labelledby="relatedEventTitle">
              <div class="section-head section-head--compact">
                <div class="section-head__text">
                  <span class="eyebrow">Powiązane wydarzenie</span>
                  <h2 id="relatedEventTitle">Sprawdź szczegóły</h2>
                </div>
                <div class="section-head__actions"><a class="btn btn--outline btn--sm" href="${link(`/wydarzenie/${related.slug}`)}">Otwórz kartę ${icon('arrow-right')}</a></div>
              </div>
              <div class="card-grid card-grid--2">${eventCard(related, { variant: 'premium' })}</div>
            </section>`
          : ''
      }

      ${
        others.length
          ? `<section aria-labelledby="moreNewsTitle">
              <div class="section-head section-head--compact">
                <div class="section-head__text">
                  <span class="eyebrow">Czytaj dalej</span>
                  <h2 id="moreNewsTitle">Więcej aktualności</h2>
                </div>
              </div>
              <div class="news-grid">${others.map((entry) => newsCard(entry)).join('')}</div>
            </section>`
          : ''
      }
    </div>`;

  setDocumentMeta({
    title: `${item.title} | KOCIEWIE LIVE`,
    description: item.lead,
    canonical: `${getSiteUrl()}index.html#/aktualnosci/${item.id}`,
    image: `${getSiteUrl()}${item.image}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: item.title,
      description: item.lead,
      datePublished: item.addedAt,
      inLanguage: 'pl-PL',
      image: [`${getSiteUrl()}${item.image}`],
      author: { '@type': 'Organization', name: 'KOCIEWIE LIVE' },
      publisher: { '@type': 'Organization', name: 'KOCIEWIE LIVE' },
      sourceOrganization: { '@type': 'Organization', name: item.sourceName, url: item.sourceUrl },
      mainEntityOfPage: `${getSiteUrl()}index.html#/aktualnosci/${item.id}`,
    },
  });
  refreshReveals(page);
  return undefined;
}
