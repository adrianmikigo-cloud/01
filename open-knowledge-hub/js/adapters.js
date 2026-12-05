import { LICENSES } from './data/licenses.js';
import { fetchWithTimeout, normalizeText, truncate, uid } from './utils.js';

async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetchWithTimeout(url, { headers: { Accept: 'application/json', ...options.headers }, ...options }, 12000);
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Przekroczono czas oczekiwania na API.');
    throw new Error('Brak odpowiedzi. Możliwy jest limit API, blokada CORS lub problem sieci.');
  }
  if (!response.ok) {
    let detail = '';
    try { detail = (await response.text()).slice(0, 180); } catch { /* ignore */ }
    throw new Error(`API zwróciło HTTP ${response.status}.${detail ? ` ${detail}` : ''}`);
  }
  try {
    return await response.json();
  } catch {
    throw new Error('API nie zwróciło prawidłowego JSON.');
  }
}

function spdxLicense(value = '') {
  const id = String(value).toUpperCase().replace(/[^A-Z0-9.-]/g, '');
  const map = {
    MIT: LICENSES.MIT, 'APACHE-2.0': LICENSES.APACHE_2, 'APACHE 2.0': LICENSES.APACHE_2,
    'BSD-2-CLAUSE': LICENSES.BSD_2, 'BSD-3-CLAUSE': LICENSES.BSD_3, ISC: LICENSES.ISC,
    'GPL-3.0': LICENSES.GPL_3, 'GPL-3.0-ONLY': LICENSES.GPL_3, 'GPL-2.0': LICENSES.GPL_3,
    'CC0-1.0': LICENSES.CC0, 'UNLICENSE': LICENSES.PUBLIC_DOMAIN
  };
  return map[id] || { ...LICENSES.UNKNOWN, name: value || 'Licencja nieznana' };
}

function ccLicense(value = '', version = '', url = '') {
  const id = String(value).toLowerCase();
  let base = LICENSES.UNKNOWN;
  if (id.includes('cc0') || id === 'pdm' || id.includes('publicdomain')) base = LICENSES.CC0;
  else if (id.includes('by-sa')) base = LICENSES.CC_BY_SA;
  else if (id.includes('by-nc-nd')) base = { ...LICENSES.CC_BY_NC, commercial: 'no', modification: 'no' };
  else if (id.includes('by-nc-sa')) base = { ...LICENSES.CC_BY_NC, commercial: 'no', redistribution: 'conditional' };
  else if (id.includes('by-nc')) base = LICENSES.CC_BY_NC;
  else if (id.includes('by-nd')) base = LICENSES.CC_BY_ND;
  else if (id.includes('by')) base = LICENSES.CC_BY;
  const suffix = version ? ` ${version}` : '';
  return { ...base, name: base.id === 'UNKNOWN' ? (value || 'Licencja nieznana') : `${base.name.replace(/ 4\.0$/, '')}${suffix}`.trim(), url: url || base.url };
}

function stripHtml(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function resultBase(provider, id, name) {
  return { id: `live-${provider}-${id || uid('item')}`, name, sourceName: provider, provider, live: true, api: true, categories: [], tags: [], status: 'live-result' };
}

const wikipedia = {
  label: 'Wikipedia', category: 'encyclopedias',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: query, gsrlimit: String(limit), prop: 'extracts|pageimages', exintro: '1', explaintext: '1', exsentences: '3', piprop: 'thumbnail', pithumbsize: '480', format: 'json', origin: '*', formatversion: '2' });
    const data = await requestJson(`https://en.wikipedia.org/w/api.php?${params}`);
    return (data.query?.pages || []).map((page) => ({
      ...resultBase('Wikipedia', page.pageid, page.title), description: page.extract || 'Brak opisu w odpowiedzi API.',
      url: `https://en.wikipedia.org/?curid=${page.pageid}`, thumbnail: page.thumbnail?.source || '', author: 'Wikipedia contributors',
      license: { ...LICENSES.CC_BY_SA, scope: 'Tekst artykułu Wikipedia' }, categories: ['encyclopedias', 'knowledge'],
      format: ['HTML', 'JSON'], language: 'en', downloadAllowed: false
    }));
  }
};

const wikidata = {
  label: 'Wikidata', category: 'encyclopedias',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ action: 'wbsearchentities', search: query, language: 'pl', uselang: 'pl', format: 'json', origin: '*', type: 'item', limit: String(limit) });
    const data = await requestJson(`https://www.wikidata.org/w/api.php?${params}`);
    return (data.search || []).map((item) => ({
      ...resultBase('Wikidata', item.id, item.label || item.id), description: item.description || 'Brak opisu w odpowiedzi API.',
      url: `https://www.wikidata.org/wiki/${item.id}`, author: 'Wikidata contributors', license: LICENSES.CC0,
      categories: ['encyclopedias', 'knowledge'], format: ['JSON', 'RDF'], language: 'multilingual', downloadAllowed: false
    }));
  }
};

const openverse = {
  label: 'Openverse', category: 'images',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ q: query, page_size: String(limit), mature: 'false' });
    const data = await requestJson(`https://api.openverse.org/v1/images/?${params}`);
    return (data.results || []).map((item) => ({
      ...resultBase('Openverse', item.id, item.title || 'Obraz bez tytułu'), description: `Źródło: ${item.source}. Autor: ${item.creator || 'niepodany'}.`,
      url: item.foreign_landing_url, originalUrl: item.url, thumbnail: item.thumbnail || item.url, author: item.creator || 'Niepodany',
      license: ccLicense(item.license, item.license_version, item.license_url), categories: ['images'],
      format: [String(item.filetype || 'image').toUpperCase()], resolution: item.width && item.height ? `${item.width} × ${item.height}` : '',
      downloadAllowed: Boolean(item.url), tags: ['cc', 'image', item.source].filter(Boolean), attribution: item.attribution || ''
    }));
  }
};

const openalex = {
  label: 'OpenAlex', category: 'science',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ search: query, per_page: String(limit), select: 'id,title,publication_year,doi,primary_location,open_access,authorships,type' });
    const data = await requestJson(`https://api.openalex.org/works?${params}`);
    return (data.results || []).map((item) => ({
      ...resultBase('OpenAlex', item.id?.split('/').pop(), item.title || 'Praca bez tytułu'),
      description: `${item.type || 'Publikacja'}${item.publication_year ? ` · ${item.publication_year}` : ''}. ${item.open_access?.is_oa ? 'Open access.' : 'Dostęp zależny od wydawcy.'}`,
      url: item.doi || item.id, originalUrl: item.open_access?.oa_url || item.id, author: (item.authorships || []).slice(0, 3).map((entry) => entry.author?.display_name).filter(Boolean).join(', '),
      license: LICENSES.CC0, categories: ['science'], format: ['JSON', 'HTML'], year: item.publication_year ? String(item.publication_year) : '',
      downloadAllowed: Boolean(item.open_access?.oa_url), tags: ['research', item.type, item.open_access?.is_oa ? 'open-access' : 'restricted'].filter(Boolean)
    }));
  }
};

const crossref = {
  label: 'Crossref', category: 'science',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ query, rows: String(limit), select: 'DOI,title,author,published,URL,type,publisher,abstract' });
    const data = await requestJson(`https://api.crossref.org/works?${params}`);
    return (data.message?.items || []).map((item) => ({
      ...resultBase('Crossref', item.DOI, item.title?.[0] || 'Publikacja bez tytułu'), description: stripHtml(item.abstract || `${item.publisher || ''} ${item.type || ''}`.trim() || 'Brak abstraktu w metadanych Crossref.'),
      url: item.URL || `https://doi.org/${item.DOI}`, author: (item.author || []).map((entry) => `${entry.given || ''} ${entry.family || ''}`.trim()).filter(Boolean).slice(0, 4).join(', '),
      year: item.published?.['date-parts']?.[0]?.[0] ? String(item.published['date-parts'][0][0]) : '', license: { ...LICENSES.OPEN_DATA, scope: 'Metadane publikacji; pełny tekst ma własną licencję' },
      categories: ['science'], format: ['JSON', 'HTML'], downloadAllowed: false, tags: ['doi', item.type || 'publication'].filter(Boolean)
    }));
  }
};

const archive = {
  label: 'Internet Archive', category: 'archives',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ q: query, 'fl[]': 'identifier,title,creator,date,mediatype,licenseurl', rows: String(limit), page: '1', output: 'json' });
    const data = await requestJson(`https://archive.org/advancedsearch.php?${params}`);
    return (data.response?.docs || []).map((item) => ({
      ...resultBase('Internet Archive', item.identifier, item.title || item.identifier), description: `${item.mediatype || 'Zasób'}${item.creator ? ` · ${Array.isArray(item.creator) ? item.creator.join(', ') : item.creator}` : ''}`,
      url: `https://archive.org/details/${encodeURIComponent(item.identifier)}`, thumbnail: `https://archive.org/services/img/${encodeURIComponent(item.identifier)}`,
      author: Array.isArray(item.creator) ? item.creator.join(', ') : item.creator || '', year: item.date || '', license: ccLicense(item.licenseurl || '', '', item.licenseurl || ''),
      categories: ['archives', item.mediatype === 'texts' ? 'books' : item.mediatype === 'audio' ? 'audio' : item.mediatype === 'movies' ? 'video' : 'images'],
      downloadAllowed: Boolean(item.licenseurl), tags: ['archive', item.mediatype].filter(Boolean)
    }));
  }
};

const openlibrary = {
  label: 'Open Library', category: 'books',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ q: query, limit: String(limit), fields: 'key,title,author_name,first_publish_year,cover_i,language,ebook_access' });
    const data = await requestJson(`https://openlibrary.org/search.json?${params}`);
    return (data.docs || []).map((item) => ({
      ...resultBase('Open Library', item.key, item.title || 'Książka bez tytułu'), description: `${(item.author_name || []).slice(0, 3).join(', ') || 'Autor niepodany'}${item.first_publish_year ? ` · ${item.first_publish_year}` : ''}`,
      url: `https://openlibrary.org${item.key}`, thumbnail: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` : '',
      author: (item.author_name || []).join(', '), year: item.first_publish_year ? String(item.first_publish_year) : '',
      language: (item.language || []).join(', '), license: { ...LICENSES.MIXED, scope: 'Prawa do konkretnego wydania' }, categories: ['books'],
      downloadAllowed: item.ebook_access === 'public', tags: ['book', item.ebook_access].filter(Boolean)
    }));
  }
};

const github = {
  label: 'GitHub', category: 'programming',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ q: query, sort: 'stars', order: 'desc', per_page: String(limit) });
    const data = await requestJson(`https://api.github.com/search/repositories?${params}`, { headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    return (data.items || []).map((item) => ({
      ...resultBase('GitHub', item.id, item.full_name || item.name), description: item.description || 'Brak opisu repozytorium.',
      url: item.html_url, author: item.owner?.login || '', license: spdxLicense(item.license?.spdx_id || ''), categories: ['programming', 'ai'],
      format: ['Git', item.language].filter(Boolean), year: item.created_at?.slice(0, 4) || '', downloadAllowed: false,
      tags: ['github', 'repository', item.language].filter(Boolean), stars: item.stargazers_count
    }));
  }
};

const huggingface = {
  label: 'Hugging Face', category: 'ai',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ search: query, limit: String(limit), sort: 'downloads', direction: '-1', full: 'true' });
    const data = await requestJson(`https://huggingface.co/api/models?${params}`);
    return data.map((item) => {
      const licenseTag = (item.tags || []).find((tag) => tag.startsWith('license:'));
      const license = spdxLicense(item.cardData?.license || licenseTag?.replace('license:', '') || '');
      return {
        ...resultBase('Hugging Face', item.id, item.id), description: `${item.pipeline_tag || 'Model AI'}${item.downloads != null ? ` · ${item.downloads} pobrań` : ''}.`,
        url: `https://huggingface.co/${item.id}`, author: item.author || item.id?.split('/')[0] || '', license,
        categories: ['ai'], format: ['Model', item.library].filter(Boolean), downloadAllowed: Boolean(item.id),
        tags: ['model', item.pipeline_tag, item.library].filter(Boolean)
      };
    });
  }
};

const europepmc = {
  label: 'Europe PMC', category: 'science',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ query, format: 'json', pageSize: String(limit), resultType: 'core' });
    const data = await requestJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?${params}`);
    return (data.resultList?.result || []).map((item) => ({
      ...resultBase('Europe PMC', item.id, item.title || 'Publikacja bez tytułu'), description: truncate(stripHtml(item.abstractText || 'Brak abstraktu w odpowiedzi API.'), 320),
      url: item.fullTextUrlList?.fullTextUrl?.find((entry) => entry.availability === 'Open access')?.url || `https://europepmc.org/article/${item.source}/${item.id}`,
      author: item.authorString || '', year: item.pubYear || '', license: item.isOpenAccess === 'Y' ? { ...LICENSES.OPEN_DATA, scope: 'Otwarty dostęp; licencja artykułu zależy od wydawcy' } : LICENSES.UNKNOWN,
      categories: ['science'], format: ['HTML', 'PDF'], downloadAllowed: item.isOpenAccess === 'Y', tags: ['medicine', item.pubTypeList?.pubType?.[0], item.isOpenAccess === 'Y' ? 'open-access' : 'restricted'].filter(Boolean)
    }));
  }
};

const cleveland = {
  label: 'Cleveland Museum', category: 'images',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ q: query, limit: String(limit), has_image: '1' });
    const data = await requestJson(`https://openaccess-api.clevelandart.org/api/artworks/?${params}`);
    return (data.data || []).map((item) => ({
      ...resultBase('Cleveland Museum', item.id, item.title || 'Dzieło bez tytułu'), description: `${item.creation_date || ''} ${item.creators?.[0]?.description || ''}`.trim() || 'Dzieło z kolekcji Cleveland Museum of Art.',
      url: item.url || 'https://www.clevelandart.org/art/collection/search', thumbnail: item.images?.web?.url || '', author: item.creators?.[0]?.description || '',
      license: item.share_license_status === 'CC0' ? LICENSES.CC0 : { ...LICENSES.UNKNOWN, name: item.share_license_status || 'Licencja nieznana' },
      categories: ['images', 'archives'], format: ['JPG'], year: item.creation_date || '', downloadAllowed: Boolean(item.images?.web?.url && item.share_license_status === 'CC0'), tags: ['museum', 'art']
    }));
  }
};

const npm = {
  label: 'npm', category: 'programming',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ text: query, size: String(limit) });
    const data = await requestJson(`https://registry.npmjs.org/-/v1/search?${params}`);
    return (data.objects || []).map(({ package: item }) => ({
      ...resultBase('npm', item.name, item.name), description: item.description || 'Brak opisu paczki.',
      url: item.links?.homepage || item.links?.npm || `https://www.npmjs.com/package/${item.name}`, author: item.author?.name || item.publisher?.username || '',
      license: spdxLicense(item.license || ''), categories: ['programming'], format: ['npm'], downloadAllowed: false, tags: ['npm', 'javascript'].filter(Boolean), version: item.version
    }));
  }
};

const loc = {
  label: 'Library of Congress', category: 'archives',
  async search(query, limit = 8) {
    const params = new URLSearchParams({ fo: 'json', q: query, c: String(limit) });
    const data = await requestJson(`https://www.loc.gov/photos/?${params}`);
    return (data.results || []).map((item) => ({
      ...resultBase('Library of Congress', item.id, item.title || 'Zasób LOC'), description: truncate(stripHtml(item.description || 'Brak opisu w odpowiedzi API.'), 300),
      url: item.id || '', thumbnail: item.image_url?.[0] || '', author: item.contributor || '', year: item.date || '',
      license: ccLicense(item.rights || '', '', item.rights || ''), categories: ['archives', 'images'], format: ['JPG', 'HTML'], downloadAllowed: false, tags: ['library-of-congress', 'photo']
    }));
  }
};

export const ADAPTERS = Object.fromEntries(Object.entries({ wikipedia, wikidata, openverse, openalex, crossref, archive, openlibrary, github, huggingface, europepmc, cleveland, npm, loc }).map(([key, value]) => [key, value]));

export async function searchExternal(provider, query, limit = 8) {
  const adapter = ADAPTERS[provider];
  if (!adapter) throw new Error('To źródło nie ma zaimplementowanego wyszukiwania klienta.');
  if (!query?.trim()) throw new Error('Wpisz frazę wyszukiwania.');
  const results = await adapter.search(query.trim(), Math.min(Math.max(Number(limit) || 8, 1), 20));
  return results.map((item) => ({ ...item, searchQuery: query.trim() }));
}

export function matchesAny(text, words) {
  const normalized = normalizeText(text);
  return words.some((word) => normalized.includes(normalizeText(word)));
}
