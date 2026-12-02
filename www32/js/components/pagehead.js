/** KOCIEWIE LIVE — wspólny nagłówek podstrony z okruszkami i akcjami. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link } from '../core/router.js';

/**
 * @param {{
 *   eyebrow?: string,
 *   title: string,
 *   lead?: string,
 *   breadcrumbs?: Array<{label: string, route?: string}>,
 *   actions?: string,
 *   count?: {value: number|string, label: string},
 *   extra?: string
 * }} options
 */
export function pageHead({ eyebrow = '', title, lead = '', breadcrumbs = [{ label: 'Start', route: '/' }], actions = '', count = null, extra = '' } = {}) {
  const crumbs = [...breadcrumbs, { label: title }];
  return `<header class="page-head">
    <div class="container page-head__inner">
      <nav class="breadcrumbs" aria-label="Ścieżka nawigacji">
        ${crumbs
          .map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            if (isLast) return `<span aria-current="page">${esc(crumb.label)}</span>`;
            return `${index ? icon('chevron-right') : ''}<a href="${crumb.route ? link(crumb.route) : '#'}">${esc(crumb.label)}</a>`;
          })
          .join('')}
      </nav>
      <div class="page-head__row">
        <div class="page-head__text">
          ${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}
          <h1>${esc(title)}</h1>
          ${lead ? `<p class="page-head__lead">${lead}</p>` : ''}
        </div>
        ${
          count
            ? `<div class="page-head__count"><b>${esc(String(count.value))}</b><span>${esc(count.label)}</span></div>`
            : ''
        }
        ${actions ? `<div class="page-head__actions">${actions}</div>` : ''}
      </div>
      ${extra}
    </div>
  </header>`;
}
