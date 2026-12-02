/**
 * DATA — lädt alle Inhalte aus /data (JSON), damit Inhalte und Code getrennt
 * bleiben. Ein Fehler in einer Datei darf die Seite nicht komplett blockieren.
 */
const FILES = {
  company: 'data/company.json',
  menu: 'data/menu.json',
  reviews: 'data/reviews.json',
  faq: 'data/faq.json',
  gallery: 'data/gallery.json'
};

const load = async (url) => {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
};

export const loadData = async () => {
  const entries = await Promise.all(
    Object.entries(FILES).map(async ([key, url]) => {
      try {
        return [key, await load(url)];
      } catch (err) {
        console.error('Daten konnten nicht geladen werden:', err);
        return [key, null];
      }
    })
  );
  const data = Object.fromEntries(entries);
  if (!data.company) throw new Error('Kerninhalte (company.json) fehlen');
  return data;
};
