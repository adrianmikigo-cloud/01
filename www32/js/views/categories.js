/** KOCIEWIE LIVE — katalog kategorii i widok pojedynczej kategorii. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import {
  categories,
  categoryById,
  categoryCounts,
  queryEvents,
  getSiteUrl,
} from '../core/data.js';
import { eventCard } from '../components/cards.js';
import { categoryTile } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { render as renderNotFound } from './notfound.js';
import { refreshReveals } from '../core/motion.js';

export function renderIndex(root, ctx) {
  const counts = categoryCounts();
  const groups = new Map();
  [...categories()]
    .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
    .forEach((category) => {
      const group = category.group || 'Pozostałe';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(category);
    });

  const page = document.createElement('div');
  page.className = 'view view--categories';
  root.replaceChildren(page);
  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Katalog',
      title: 'Kategorie wydarzeń',
      lead: 'Szesnaście kategorii opisujących życie kulturalne i społeczne Kociewia. Każda prowadzi do przefiltrowanej listy wydarzeń.',
      count: { value: categories().length, label: 'kategorii' },
      actions: `<a class="btn btn--outline btn--sm" href="${link('/wydarzenia')}">Wszystkie wydarzenia ${icon('arrow-right')}</a>`,
    })}
    <div class="container">
      ${[...groups.entries()]
        .map(
          ([group, items]) => `<section class="cat-group" aria-labelledby="group-${esc(group.replace(/\s+/g, '-'))}">
            <div class="section-head section-head--compact">
              <div class="section-head__text">
                <span class="eyebrow">${esc(group)}</span>
                <h2 id="group-${esc(group.replace(/\s+/g, '-'))}">${esc(group)}</h2>
              </div>
            </div>
            <div class="cat-tiles">${items.map((category) => categoryTile(category, counts[category.id] || 0)).join('')}</div>
          </section>`,
        )
        .join('')}
      <aside class="callout">
        <div>
          <span class="eyebrow">Jak to działa</span>
          <h2>Jedno wydarzenie, kilka kategorii</h2>
          <p>Wydarzenie może należeć do kilku kategorii (np. jarmark jest jednocześnie imprezą rodzinną i wydarzeniem kulturalnym). Liczniki pokazują wydarzenia nadchodzące i trwające — archiwum jest oddzielone.</p>
        </div>
        <a class="btn btn--primary" href="${link('/wydarzenia', { data: 'archiwum' })}">Archiwum wydarzeń ${icon('arrow-right')}</a>
      </aside>
    </div>`;

  setDocumentMeta({
    title: 'Kategorie wydarzeń w Kociewiu | KOCIEWIE LIVE',
    description: 'Koncerty, teatr, sport, jarmarki, warsztaty i wydarzenia rodzinne — przeglądaj kategorie wydarzeń w Kociewiu.',
    canonical: `${getSiteUrl()}index.html#/kategorie`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Kategorie wydarzeń w Kociewiu',
      url: `${getSiteUrl()}index.html#/kategorie`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}

export function renderDetail(root, ctx) {
  const id = ctx.params?.id || ctx.segments?.[1] || '';
  const category = categoryById(id);
  if (!category) return renderNotFound(root, ctx);

  const events = queryEvents({ kategoria: id }).items;
  const counts = categoryCounts();
  const page = document.createElement('div');
  page.className = 'view view--category';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: category.group || 'Kategoria',
      title: `${category.label} w Kociewiu`,
      lead: esc(category.description || `Wydarzenia z kategorii ${category.label} w regionie Kociewia.`),
      breadcrumbs: [
        { label: 'Start', route: '/' },
        { label: 'Kategorie', route: '/kategorie' },
      ],
      count: { value: events.length, label: events.length === 1 ? 'wydarzenie' : 'wydarzeń' },
      actions: `<a class="btn btn--primary btn--sm" href="${link('/wydarzenia', { kategoria: id })}">Filtruj i sortuj ${icon('filter')}</a>`,
    })}
    <div class="container">
      <div class="category-banner" style="--cat-color:${esc(category.color)}">
        <span class="category-banner__icon">${icon(category.icon)}</span>
        <div>
          <span class="eyebrow">Kategoria</span>
          <h2>${esc(category.label)}</h2>
          <p>${esc(category.description || '')}</p>
        </div>
        <span class="category-banner__count">${counts[id] || 0}<small>nadchodzących</small></span>
      </div>
      ${
        events.length
          ? `<div class="card-grid card-grid--3 section" data-reveal-root>${events
              .slice(0, 24)
              .map((event, index) => eventCard(event, { eager: index < 3 }))
              .join('')}</div>`
          : `<div class="empty-state"><h3>Brak nadchodzących wydarzeń w tej kategorii</h3><p>Kategoria istnieje w bazie, ale nie ma teraz zaplanowanych wydarzeń. Sprawdź archiwum lub inne kategorie.</p><div class="empty-state__actions"><a class="btn btn--primary" href="${link('/wydarzenia', { kategoria: id, data: 'archiwum' })}">Archiwum kategorii</a><a class="btn btn--outline" href="${link('/kategorie')}">Inne kategorie</a></div></div>`
      }
      ${
        events.length > 24
          ? `<div class="results-more"><a class="btn btn--outline" href="${link('/wydarzenia', { kategoria: id })}">Pozostałe ${events.length - 24} wydarzeń ${icon('arrow-right')}</a></div>`
          : ''
      }
      <nav class="cat-siblings" aria-label="Inne kategorie">
        ${[...categories()]
          .filter((item) => item.id !== id)
          .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
          .slice(0, 8)
          .map((item) => `<a class="chip" href="${link(`/kategoria/${item.id}`)}"><i style="--dot:${esc(item.color)}"></i>${esc(item.label)}</a>`)
          .join('')}
        <a class="chip" href="${link('/kategorie')}">Wszystkie kategorie ${icon('arrow-right')}</a>
      </nav>
    </div>`;

  setDocumentMeta({
    title: `${category.label} w Kociewiu — wydarzenia | KOCIEWIE LIVE`,
    description: `${category.description || category.label} — ${events.length} nadchodzących wydarzeń w Kociewiu. Daty, miejsca i linki do źródeł.`,
    canonical: `${getSiteUrl()}index.html#/kategoria/${id}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${category.label} w Kociewiu`,
      url: `${getSiteUrl()}index.html#/kategoria/${id}`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}
