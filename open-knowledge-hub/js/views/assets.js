import { state } from '../state.js';
import { emptyState, icon, openModal, pageHeader, sectionHeader } from '../ui.js';
import { escapeHtml, formatBytes, formatDate } from '../utils.js';

const PREVIEW_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'video/mp4', 'video/webm', 'text/plain', 'application/json', 'text/csv', 'application/xml']);

function assetIcon(type = '') {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  if (type.startsWith('video/')) return 'video';
  if (type === 'application/pdf') return 'file';
  return 'archive';
}

export function renderAssets() {
  return `${pageHeader('ASSET DOWNLOAD & FILE MANAGER', 'Centrum multimediów', 'Podgląd i zarządzanie własnymi plikami. Zewnętrzne materiały pobieraj tylko z oryginalnego źródła i zgodnie z licencją.', `<button class="button button--primary" data-action="asset-upload">${icon('upload')} Dodaj pliki</button>`)}
    <input id="assetInput" type="file" accept=".jpg,.jpeg,.png,.webp,.svg,.gif,.mp4,.webm,.mp3,.wav,.ogg,.pdf,.txt,.json,.csv,.xml,.zip" multiple hidden />
    <button class="upload-zone" data-action="asset-upload"><span class="upload-zone__icon">${icon('upload', 30)}</span><strong>Przeciągnij lub wybierz pliki</strong><span>JPG · PNG · WEBP · SVG · GIF · MP4 · WEBM · MP3 · WAV · OGG · PDF · TXT · JSON · CSV · XML · ZIP</span><small>Pliki pozostają w IndexedDB tej przeglądarki. Nie są wysyłane na serwer.</small></button>
    ${sectionHeader('Twoja biblioteka plików', `${state.assets.length} plików · ${formatBytes(state.assets.reduce((sum, item) => sum + item.size, 0))}`)}
    ${state.assets.length ? `<div class="asset-grid">${state.assets.map((item) => `<article class="asset-card"><button class="asset-card__preview" data-action="asset-preview" data-asset-id="${item.id}" aria-label="Podgląd ${escapeHtml(item.name)}">${item.type.startsWith('image/') ? `<img src="${URL.createObjectURL(item.blob)}" alt="" loading="lazy" />` : `<span>${icon(assetIcon(item.type), 34)}</span>`}</button><div class="asset-card__body"><strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong><span>${escapeHtml(item.type)} · ${formatBytes(item.size)}</span><small>${formatDate(item.createdAt)}</small></div><div class="asset-card__actions"><button class="icon-button" data-action="asset-preview" data-asset-id="${item.id}" aria-label="Podgląd">${icon('eye', 16)}</button><button class="icon-button" data-action="asset-download" data-asset-id="${item.id}" aria-label="Pobierz">${icon('download', 16)}</button><button class="icon-button" data-action="asset-delete" data-asset-id="${item.id}" aria-label="Usuń">${icon('trash', 16)}</button></div></article>`).join('')}</div>` : emptyState('Biblioteka jest pusta', 'Dodaj własne pliki, aby podglądać je i zarządzać metadanymi.', `<button class="button button--primary" data-action="asset-upload">${icon('upload')} Dodaj pliki</button>`, 'folder')}
    <div class="notice notice--info">${icon('shield', 18)}<p><strong>Zewnętrzne pliki:</strong> hub nie kopiuje całych serwisów. Z karty zasobu użyj linku OFFICIAL WEBSITE lub DOWNLOAD tylko wtedy, gdy źródło jawnie na to pozwala. Pliki zapisane lokalnie nie zmieniają ich licencji.</p></div>`;
}

export async function openAssetPreview(id) {
  const asset = state.assets.find((item) => item.id === id);
  if (!asset) return;
  const url = URL.createObjectURL(asset.blob);
  let body = '';
  if (asset.type.startsWith('image/')) body = `<img class="asset-preview__image" src="${url}" alt="${escapeHtml(asset.name)}" />`;
  else if (asset.type.startsWith('audio/')) body = `<audio controls src="${url}" class="asset-preview__player"></audio>`;
  else if (asset.type.startsWith('video/')) body = `<video controls src="${url}" class="asset-preview__player"></video>`;
  else if (asset.type === 'application/pdf') body = `<iframe class="asset-preview__pdf" src="${url}" title="${escapeHtml(asset.name)}"></iframe>`;
  else if (['text/plain', 'application/json', 'text/csv', 'application/xml'].includes(asset.type)) {
    const text = await asset.blob.text();
    body = `<pre class="code-block asset-preview__text">${escapeHtml(text.slice(0, 30000))}</pre>`;
  } else body = emptyState('Brak podglądu dla tego formatu', 'Plik można pobrać i otworzyć w odpowiednim programie.', '', 'file');
  const dialog = openModal({
    title: asset.name,
    wide: true,
    body: `<div class="asset-preview">${body}<dl class="facts-grid facts-grid--compact"><div><dt>Typ</dt><dd>${escapeHtml(asset.type)}</dd></div><div><dt>Rozmiar</dt><dd>${formatBytes(asset.size)}</dd></div><div><dt>Data dodania</dt><dd>${formatDate(asset.createdAt)}</dd></div><div><dt>Ostatnia modyfikacja</dt><dd>${formatDate(asset.lastModified)}</dd></div></dl></div>`,
    footer: `<button class="button button--ghost" data-action="close-modal">Zamknij</button><button class="button button--primary" data-action="asset-download" data-asset-id="${asset.id}">${icon('download')} Pobierz plik</button>`
  });
  dialog.addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
}

export function downloadAsset(id) {
  const asset = state.assets.find((item) => item.id === id);
  if (!asset) return;
  const url = URL.createObjectURL(asset.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = asset.name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
