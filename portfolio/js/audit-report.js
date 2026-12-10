const results = document.getElementById('auditResults');
const summaryNode = document.getElementById('auditSummary');
const updatedNode = document.getElementById('auditUpdated');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'data nieznana';
  return date.toLocaleString('pl-PL', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short',
  });
}

function addMetric(container, value, label) {
  const card = element('div', 'audit-metric');
  card.append(element('strong', '', value));
  card.append(element('span', 'audit-metric__label', label));
  container.append(card);
}

function renderSummary(data) {
  const values = [
    [data.averageScore ?? 0, 'Średnia punktacja'],
    [data.projectsAudited ?? 0, 'Przeskanowane projekty'],
    [data.needsAttention ?? 0, 'Wymaga uwagi'],
    [data.needsRepair ?? 0, 'Wymaga naprawy'],
  ];
  summaryNode.replaceChildren(...values.map(([value, label]) => {
    const card = element('div', 'audit-stat');
    card.append(element('strong', '', value));
    card.append(element('span', '', label));
    return card;
  }));
}

function renderMetrics(parent, metrics) {
  const grid = element('div', 'audit-metrics');
  const entries = [
    ['htmlPages', 'Strony HTML audytowane'],
    ['excludedDevelopmentTemplates', 'Szablony developerskie pominięte'],
    ['cssFiles', 'Pliki CSS'],
    ['javascriptFilesChecked', 'Skrypty JS sprawdzone'],
    ['jsonFilesChecked', 'Pliki JSON sprawdzone'],
    ['brokenLocalReferences', 'Lokalne odwołania niedziałające'],
    ['imagesMissingAlt', 'Obrazy bez alt'],
    ['invalidJsonFiles', 'Niepoprawne pliki JSON'],
    ['cssDelimiterErrors', 'Błędy nawiasów CSS'],
    ['javascriptSyntaxErrors', 'Błędy składni JS'],
    ['secretPatternCandidates', 'Wzorce sekretów do ręcznej weryfikacji'],
  ];
  for (const [key, label] of entries) addMetric(grid, metrics?.[key] ?? 0, label);
  parent.append(grid);
}

function renderFindings(parent, findings) {
  const section = element('section', 'audit-findings');
  section.append(element('h3', '', `Ustalenia (${findings.length})`));
  if (!findings.length) {
    section.append(element('p', 'audit-empty', 'Nie wykryto problemów według sprawdzonych reguł statycznych.'));
    parent.append(section);
    return;
  }
  const list = element('ul');
  for (const finding of findings) {
    const item = element('li', `audit-finding audit-finding--${finding.severity || 'low'}`);
    item.append(element('span', 'audit-finding__meta', `${finding.severity || 'info'} · ${finding.code || 'finding'} · ${finding.file || 'plik nieustalony'}`));
    item.append(element('p', '', finding.summary || 'Wykryto punkt wymagający weryfikacji.'));
    list.append(item);
  }
  section.append(list);
  parent.append(section);
}

function renderProject(project, detailed = false) {
  const article = element('article', 'audit-project');
  const header = element('div', 'audit-project__head');
  const titleGroup = document.createElement('div');
  titleGroup.append(element('h2', '', project.title || project.folder));
  titleGroup.append(element('div', 'audit-project__meta', `/${project.folder}/ · kontrola ${formatDate(project.generatedAt)}`));
  header.append(titleGroup);

  const score = element('div', `audit-project__score audit-status--${project.status || 'attention'}`);
  score.append(document.createTextNode(`${project.score ?? 0}/100`));
  score.append(element('small', '', project.statusLabel || 'Wynik statyczny'));
  header.append(score);
  article.append(header);

  const actions = element('div', 'audit-project__actions');
  const backLink = element('a', '', 'Powrót do portfolio');
  backLink.href = '../';
  actions.append(backLink);
  if (project.url) {
    const siteLink = element('a', '', 'Strona projektu ↗');
    siteLink.href = project.url;
    siteLink.target = '_blank';
    siteLink.rel = 'noopener noreferrer';
    actions.append(siteLink);
  }
  article.append(actions);

  if (detailed) {
    renderMetrics(article, project.metrics);
    renderFindings(article, project.findings || []);
  } else {
    const details = document.createElement('details');
    if (project.status === 'risk') details.open = true;
    const summary = document.createElement('summary');
    summary.textContent = `${(project.findings || []).length} ustaleń · pokaż metryki i szczegóły`;
    details.append(summary);
    renderMetrics(details, project.metrics);
    renderFindings(details, project.findings || []);
    article.append(details);
  }
  return article;
}

function renderList(projects) {
  results.replaceChildren(...projects.map((project) => renderProject(project, false)));
}

async function load() {
  try {
    const response = await fetch('./data/audit-report.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const report = await response.json();
    const projects = Array.isArray(report.projects) ? report.projects : [];
    const summary = report.summary || {};
    renderSummary(summary);
    updatedNode.textContent = `Ostatnia kontrola źródeł: ${formatDate(report.generatedAt)} · ${report.repository || 'repozytorium'}`;

    const scope = element('p', 'audit-scope', `${report.scope || 'Kontrola statyczna.'} ${report.scoring || ''}`);
    const requestedFolder = new URLSearchParams(window.location.search).get('project');
    if (requestedFolder) {
      const project = projects.find((item) => item.folder === requestedFolder);
      if (!project) {
        results.replaceChildren(element('p', 'audit-empty', 'Nie znaleziono raportu dla wskazanego katalogu.'));
      } else {
        results.replaceChildren(renderProject(project, true));
      }
    } else {
      const sorted = [...projects].sort((a, b) => a.score - b.score || a.folder.localeCompare(b.folder));
      renderList(sorted);
    }
    results.append(scope);
  } catch (error) {
    updatedNode.textContent = 'Nie udało się załadować raportu.';
    results.replaceChildren(element('p', 'audit-empty', `Nie można wczytać audit-report.json (${error.message}). Uruchom skrypt audytu lub odśwież po wygenerowaniu danych.`));
  }
}

load();
