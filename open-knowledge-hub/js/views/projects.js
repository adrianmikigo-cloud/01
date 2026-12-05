import { state } from '../state.js';
import { CATEGORIES } from '../data/index.js';
import { emptyState, icon, openModal, pageHeader, sectionHeader, sourceCard } from '../ui.js';
import { csvStringify, downloadFile, escapeHtml, formatDate } from '../utils.js';

export function renderProjects(projectId = '') {
  const project = state.projects.find((item) => item.id === projectId);
  if (project) {
    const resources = (project.resourceIds || []).map((id) => state.findResource(id)).filter(Boolean);
    return `${pageHeader('PROJECT WORKSPACE', project.name, project.description || 'Przestrzeń zasobów projektu.', `<button class="button button--ghost" data-action="nav" data-href="#/projects">${icon('arrow')} Wszystkie projekty</button><button class="button button--ghost" data-action="edit-project" data-project-id="${project.id}">${icon('edit')} Edytuj</button><button class="button button--danger" data-action="delete-project" data-project-id="${project.id}">${icon('trash')} Usuń</button><button class="button button--primary" data-action="add-project-resource" data-project-id="${project.id}">${icon('plus')} Dodaj zasób</button>`)}
      <div class="project-hero panel"><div class="project-hero__status"><span class="status-dot status-dot--green"></span>${escapeHtml(project.status || 'Aktywny')}</div><div class="project-hero__facts"><div><span>Kategoria</span><strong>${escapeHtml(project.category || '—')}</strong></div><div><span>Zasoby</span><strong>${resources.length}</strong></div><div><span>Utworzono</span><strong>${formatDate(project.createdAt)}</strong></div><div><span>Aktualizacja</span><strong>${formatDate(project.updatedAt)}</strong></div></div><p>${escapeHtml(project.notes || 'Brak notatek.')}</p></div>
      <div class="project-export-bar"><span>SOURCE REGISTER · rejestr wykorzystanych materiałów</span><div><button class="button button--ghost button--small" data-action="export-project-json" data-project-id="${project.id}">JSON</button><button class="button button--ghost button--small" data-action="export-project-csv" data-project-id="${project.id}">CSV</button><button class="button button--ghost button--small" data-action="export-project-md" data-project-id="${project.id}">Markdown</button><button class="button button--ghost button--small" data-action="export-project-pdf" data-project-id="${project.id}">${icon('print', 15)} PDF / druk</button></div></div>
      ${resources.length ? `<div class="table-wrap panel"><table class="data-table source-register"><thead><tr><th>Zasób</th><th>Autor</th><th>Licencja</th><th>Komercyjnie</th><th>Atrybucja</th><th>Źródło</th><th></th></tr></thead><tbody>${resources.map((item) => `<tr><td><button class="text-link" data-action="resource" data-resource-id="${item.id}">${escapeHtml(item.name)}</button><small class="table-note">${escapeHtml((item.categories || []).join(', '))}</small></td><td>${escapeHtml(item.author || item.publisher || '—')}</td><td>${escapeHtml(item.license?.name || 'Nieznana')}</td><td>${item.license?.commercial === 'yes' ? 'Tak' : item.license?.commercial === 'no' ? 'Nie' : 'Warunkowo'}</td><td>${item.license?.attribution === 'yes' ? 'Tak' : item.license?.attribution === 'no' ? 'Nie' : 'Warunkowo'}</td><td><a class="text-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Otwórz ${icon('external', 13)}</a></td><td><button class="icon-button" data-action="remove-project-resource" data-project-id="${project.id}" data-resource-id="${item.id}" aria-label="Usuń z projektu">${icon('x', 15)}</button></td></tr>`).join('')}</tbody></table></div>` : emptyState('Projekt bez zasobów', 'Dodaj biblioteki, źródła i materiały.', `<button class="button button--primary" data-action="add-project-resource" data-project-id="${project.id}">${icon('plus')} Dodaj zasób</button>`, 'briefcase')}
      ${resources.length ? `<section class="related-section"><h2>Karty zasobów</h2><div class="source-grid">${resources.map(sourceCard).join('')}</div></section>` : ''}`;
  }
  return `${pageHeader('PROJECT WORKSPACE', 'Projekty i rejestry źródeł', 'Przypisuj zasoby do projektów i eksportuj rejestr wykorzystania.', `<button class="button button--primary" data-action="create-project">${icon('plus')} Nowy projekt</button>`)}
    <div class="project-grid">${state.projects.map((item) => `<article class="project-card"><div class="project-card__top"><span class="project-card__icon">${icon('briefcase', 24)}</span><span class="badge badge--${item.status === 'Aktywny' ? 'success' : 'warning'}">${escapeHtml(item.status || 'Aktywny')}</span></div><h2>${escapeHtml(item.name)}</h2><p>${escapeHtml(item.description || 'Brak opisu')}</p><div class="project-card__meta"><span>${escapeHtml(item.category || 'Inne')}</span><span>${(item.resourceIds || []).length} zasobów</span></div><button class="button button--ghost button--small" data-action="nav" data-href="#/projects/${item.id}">Otwórz workspace ${icon('arrow', 15)}</button></article>`).join('')}</div>`;
}

export function openProjectForm(project = null) {
  const item = project || { name: '', description: '', category: '', status: 'Planowany', notes: '' };
  openModal({
    title: project ? 'Edytuj projekt' : 'Nowy projekt',
    body: `<form data-form="project-form" data-project-id="${project?.id || ''}"><div class="form-grid"><label><span>Nazwa *</span><input name="name" value="${escapeHtml(item.name)}" required maxlength="100" /></label><label><span>Kategoria</span><select name="category"><option value="">Inne</option>${CATEGORIES.map((category) => `<option value="${category.name}" ${item.category === category.name ? 'selected' : ''}>${category.name}</option>`).join('')}</select></label><label><span>Status</span><select name="status">${['Planowany', 'Aktywny', 'Wstrzymany', 'Zakończony'].map((status) => `<option ${item.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></label><label class="form-grid__full"><span>Opis</span><textarea name="description" rows="3" maxlength="400">${escapeHtml(item.description)}</textarea></label><label class="form-grid__full"><span>Notatki / dokumentacja</span><textarea name="notes" rows="4" maxlength="1000">${escapeHtml(item.notes)}</textarea></label></div><button class="button button--primary" type="submit">${icon('save')} Zapisz projekt</button></form>`
  });
}

export function openProjectResourcePicker(projectId) {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  const available = state.allResources().filter((item) => !project.resourceIds.includes(item.id));
  openModal({
    title: `Dodaj zasób do ${project.name}`,
    body: available.length ? `<form data-form="project-resource-form" data-project-id="${project.id}"><label><span>Zasób</span><select name="resourceId" required>${available.map((item) => `<option value="${item.id}">${escapeHtml(item.name)} — ${escapeHtml(item.license?.short || 'Unknown')}</option>`).join('')}</select></label><button class="button button--primary" type="submit">${icon('plus')} Przypisz do projektu</button></form>` : emptyState('Wszystko już dodane', '', '', 'check')
  });
}

export function projectMarkdown(project) {
  const resources = (project.resourceIds || []).map((id) => state.findResource(id)).filter(Boolean);
  return `# SOURCE REGISTER — ${project.name}\n\n- Opis: ${project.description || '—'}\n- Kategoria: ${project.category || '—'}\n- Status: ${project.status || '—'}\n- Wygenerowano: ${new Date().toISOString()}\n\n## Notatki\n\n${project.notes || 'Brak notatek.'}\n\n## Wykorzystane źródła\n\n| Zasób | Autor | Licencja | Komercyjnie | Atrybucja | Źródło |\n|---|---|---|---|---|---|\n${resources.map((item) => `| ${item.name.replace(/\|/g, '\\|')} | ${(item.author || item.publisher || '—').replace(/\|/g, '\\|')} | ${item.license?.name || 'Nieznana'} | ${item.license?.commercial || 'unknown'} | ${item.license?.attribution || 'unknown'} | ${item.url} |`).join('\n')}\n\n## Atrybucje\n\n${resources.map((item) => `- ${item.name}: ${item.license?.name || 'wymaga weryfikacji'}${item.license?.url ? ` (${item.license.url})` : ''}`).join('\n')}\n`;
}

export function exportProject(projectId, format = 'json') {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  const resources = (project.resourceIds || []).map((id) => state.findResource(id)).filter(Boolean);
  const filename = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (format === 'csv') downloadFile(`${filename}-source-register.csv`, csvStringify(resources.map((item) => ({ name: item.name, author: item.author || item.publisher || '', license: item.license?.name || '', commercial: item.license?.commercial || '', attribution: item.license?.attribution || '', url: item.url, notes: item.notes || '' })), ['name', 'author', 'license', 'commercial', 'attribution', 'url', 'notes']), 'text/csv;charset=utf-8');
  else if (format === 'md') downloadFile(`${filename}-source-register.md`, projectMarkdown(project), 'text/markdown;charset=utf-8');
  else downloadFile(`${filename}-workspace.json`, JSON.stringify({ ...project, resources }, null, 2));
}

export function printProject(projectId) {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  const resources = (project.resourceIds || []).map((id) => state.findResource(id)).filter(Boolean);
  const popup = window.open('', '_blank');
  if (!popup) throw new Error('Przeglądarka zablokowała okno drukowania.');
  popup.document.write(`<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>SOURCE REGISTER — ${escapeHtml(project.name)}</title><style>body{font:14px/1.5 system-ui;color:#111;max-width:1100px;margin:40px auto;padding:0 24px}h1{font-size:28px}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #ccc;padding:8px;text-align:left;vertical-align:top}th{background:#f3f4f6}.muted{color:#555}@media print{body{margin:0}}</style></head><body><h1>SOURCE REGISTER — ${escapeHtml(project.name)}</h1><p>${escapeHtml(project.description || '')}</p><p class="muted">Status: ${escapeHtml(project.status || '—')} · Wygenerowano: ${escapeHtml(new Date().toLocaleString('pl-PL'))}</p><h2>Notatki</h2><p>${escapeHtml(project.notes || 'Brak notatek.')}</p><table><thead><tr><th>Zasób</th><th>Autor</th><th>Licencja</th><th>Komercyjnie</th><th>Atrybucja</th><th>Źródło</th></tr></thead><tbody>${resources.map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.author || item.publisher || '—')}</td><td>${escapeHtml(item.license?.name || 'Nieznana')}</td><td>${escapeHtml(item.license?.commercial || 'unknown')}</td><td>${escapeHtml(item.license?.attribution || 'unknown')}</td><td>${escapeHtml(item.url)}</td></tr>`).join('')}</tbody></table><script>window.onload=()=>window.print()<\/script></body></html>`);
  popup.document.close();
}
