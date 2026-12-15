#!/usr/bin/env python3
"""Kociewie Live: Scrapling-based scraper; all output requires human review."""
import argparse
import hashlib
import html
import json
import os
import re
import sys
import time
import unicodedata
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
from zoneinfo import ZoneInfo

# This also blocks literal private IPs in Scrapling. The scraper additionally
# restricts every request and redirect to the configured source origin.
os.environ.setdefault('SCRAPLING_INTERNAL_REQUESTS', '0')
from protego import Protego
from scrapling.fetchers import Fetcher
from scrapling.parser import Selector

ROOT = Path(__file__).resolve().parent.parent
USER_AGENT = 'KociewieLive/1.0 (+https://adrianmikigo-cloud.github.io/01/www32/; contact via portal)'
MAX_BYTES = 4 * 1024 * 1024
HOST_DELAY = 1.0
DATE_FIELDS = ('startDate', 'startTime', 'endDate', 'endTime')
CONTENT_SCOPE_SELECTORS = (
    '.entry-content', '.event-description', '.tribe-events-single-event-description',
    '[itemprop="description"]', '.post-content', '.article-content', '.event-content',
    'article', 'main', '#content',
)


def clean(value):
    return re.sub(r'\s+', ' ', str(value or '')).strip()


def url_for(value, base):
    if not value or not str(value).strip():
        return ''
    try:
        p = urlsplit(urljoin(base, html.unescape(str(value))))
        if p.scheme == 'http' and p.hostname == urlsplit(base).hostname:
            p = p._replace(scheme='https')
        if p.scheme != 'https' or not p.hostname or p.username or p.password or len(p.geturl()) > 2048:
            return ''
        return urlunsplit((p.scheme, p.netloc, p.path, p.query, ''))
    except ValueError:
        return ''


def origin(url):
    p = urlsplit(url)
    return (p.scheme, p.hostname, p.port or 443)


def text(node):
    return clean(node.get_all_text(separator=' ')) if node else ''


PERIPHERAL_LABEL = re.compile(
    r'breadcrumb|navigation|(^|[-_ ])(?:nav|menu|sidebar|widget|related|recommend|share|social|'
    r'advert|cookie|banner|pagination|popup|modal|comment|newsletter|sponsor|promo|footer|'
    r'skip-link|site-info)([-_ ]|$)', re.I)
PERIPHERAL_TAGS = {'nav', 'header', 'footer', 'aside', 'form'}
PERIPHERAL_ROLES = {'navigation', 'complementary', 'contentinfo'}
BOILERPLATE_LINES = {
    'Przejdź do treści', 'Strona główna', 'Wydarzenia', 'Kalendarz wydarzeń',
    'Menu', 'Szukaj', 'Udostępnij', 'Do pobrania',
}
RELATED_SECTION = re.compile(
    r'^(?:zobacz również|podobne wydarzenia|inne wydarzenia|polecane wydarzenia|'
    r'wydarzenia powiązane|warto zobaczyć|rekomendowane)[:]?$', re.I)


def links_to_other_event(node, base):
    """True for links to another event page, such as a related-event card."""
    anchors = list(node.xpath('ancestor-or-self::a[href]')) + list(node.css('a[href]'))
    for anchor in anchors:
        target = url_for(anchor.attrib.get('href'), base)
        if not target or target == base or origin(target) != origin(base):
            continue
        path = urlsplit(target).path
        if re.match(r'^/(?:wydarzenie|wydarzenia|kalendarz-wydarzen)(?:/|$)|/details/', path, re.I):
            return True
    return False


def is_peripheral(node, boundary=None):
    """True when a node belongs to navigation, a sidebar or related content.

    With a content-root boundary, global layout classes on body/html do not
    leak into the decision. WordPress sites often put ``has-sidebar`` on the
    body even when the event body itself has no sidebar; checking every
    ancestor would then reject every article paragraph.
    """
    ancestors = list(node.xpath('ancestor-or-self::*'))
    if boundary is not None:
        depth = len(boundary.xpath('ancestor-or-self::*'))
        ancestors = ancestors[depth - 1:] if depth else []
    for element in ancestors:
        tag = str(getattr(element, 'tag', '') or '').lower()
        if tag in PERIPHERAL_TAGS:
            return True
        role = clean(element.attrib.get('role', '')).lower()
        if role in PERIPHERAL_ROLES:
            return True
        label = f"{element.attrib.get('class', '')} {element.attrib.get('id', '')}"
        if PERIPHERAL_LABEL.search(label):
            return True
    return False


def first(page, selector):
    nodes = page.css(selector)
    return nodes[0] if nodes else None


def content_scope(page):
    """Return the most specific content root that actually contains prose.

    A comma selector returns matches in document order, so an outer ``#content``
    would otherwise win over the more specific ``.entry-content`` inside it.
    Some themes also expose empty/metadata nodes (``<meta itemprop=description>``)
    or small ticket widgets under names such as ``.event-content``. Skip those
    instead of mistaking them for the article body.
    """
    for selector in CONTENT_SCOPE_SELECTORS:
        node = first(page, selector)
        if node is None:
            continue
        tag = str(getattr(node, 'tag', '') or '').lower()
        if tag in {'meta', 'link', 'script', 'style', 'img'}:
            continue
        if len(text(node)) >= 200:
            return node
    return page


def attr(page, selector, name):
    node = first(page, selector)
    return clean(node.attrib.get(name, '')) if node else ''


def date_parts(value):
    value = clean(value)
    match = re.match(r'^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:,?\s+(?:godz\.?\s*)?(\d{1,2}:\d{2}))?', value, re.I)
    if match:
        d, m, y, t = match.groups()
        try:
            datetime(int(y), int(m), int(d))
            return f'{y}-{int(m):02d}-{int(d):02d}', t.zfill(5) if t else None
        except ValueError:
            return None, None
    match = re.match(r'^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?', value)
    if not match:
        return None, None
    try:
        if re.search(r'(?:Z|[+-]\d\d:?\d\d)$', value):
            d = datetime.fromisoformat(value.replace('Z', '+00:00')).astimezone(ZoneInfo('Europe/Warsaw'))
            return d.date().isoformat(), d.strftime('%H:%M')
        datetime.fromisoformat(match.group(1))
        return match.group(1), match.group(2)
    except ValueError:
        return None, None


def candidate(source, title, url, external_id='', **fields):
    url = url_for(url, source['scrape']['url'])
    external_id = external_id or url or f"{source['id']}:{title}"
    result = dict(candidateId=f"{source['id']}:{external_id}", sourceId=source['id'], sourceName=source['name'],
                  feedUrl=source['scrape']['url'], externalId=external_id, title=clean(title)[:300],
                  description='', sourceUrl=url, publishedAt=None, startDate=None, startTime=None,
                  endDate=None, endTime=None, venue='', reviewStatus='pending')
    result.update(fields)
    return result


def calendar_links(page, base, config):
    matcher = re.compile(config.get('eventPathPattern', r'^/wydarzenie/[^/]+/?$'))
    nxt = re.compile(config.get('nextPathPattern', r'^/kalendarz-wydarzen/page/\d+/?$'))
    title_matcher = re.compile(config['eventTitlePattern'], re.I) if config.get('eventTitlePattern') else None
    links, next_url = {}, ''
    for a in page.css('a[href]'):
        target = url_for(a.attrib.get('href'), base)
        if not target or origin(target) != origin(base):
            continue
        path = urlsplit(target).path
        label = text(a)
        rel = a.attrib.get('rel', '')
        classes = a.attrib.get('class', '').split()
        if (rel == 'next' or 'next' in classes or re.search(r'następ|zobacz więcej|więcej wydarzeń', label + ' ' + a.attrib.get('aria-label', '') + ' ' + a.attrib.get('title', ''), re.I)) and nxt.fullmatch(path):
            next_url = target
        if not matcher.fullmatch(path):
            continue
        # Empty image links are completed by later title links; skip nav labels.
        title = clean(a.attrib.get('title') or label or attr(a, 'img[alt]', 'alt'))
        if re.match(r'^kliknij\b', title, re.I):
            continue
        if title_matcher and not title_matcher.search(title):
            continue
        if target not in links or not links[target]:
            links[target] = title
    return links, next_url


def json_events(page):
    events = []
    def collect(value):
        if isinstance(value, list):
            for child in value:
                collect(child)
        elif isinstance(value, dict):
            kind = value.get('@type', [])
            if any(str(k).endswith('Event') for k in (kind if isinstance(kind, list) else [kind])):
                events.append(value)
            for key in ('@graph', 'mainEntity'):
                collect(value.get(key))
    for script in page.css('script[type="application/ld+json"]'):
        try:
            collect(json.loads(script.text or ''))
        except (ValueError, TypeError):
            pass
    return events


def event_details(page, base):
    events = json_events(page)
    event = next((e for e in events if url_for(e.get('url', ''), base) == base), events[0] if len(events) == 1 else {})
    def label(value):
        if isinstance(value, list): value = value[0] if value else ''
        return clean(value.get('name', '')) if isinstance(value, dict) else clean(value)
    loc = event.get('location') or {}
    if isinstance(loc, list): loc = loc[0] if loc else {}
    loc = loc if isinstance(loc, dict) else {}
    address = loc.get('address') or ''
    if isinstance(address, dict): address = ', '.join(filter(None, [address.get('streetAddress'), address.get('postalCode'), address.get('addressLocality')]))
    offers = event.get('offers') or {}
    if isinstance(offers, list): offers = offers[0] if offers else {}
    offers = offers if isinstance(offers, dict) else {}
    title = label(event.get('name')) or text(first(page, 'main h1, article h1, h1')) or attr(page, 'meta[property="og:title"]', 'content')
    # IDCOM pages use a site-wide h1. Prefer a page's actual event heading.
    if urlsplit(base).hostname == 'kaliska.pl':
        title = text(first(page, 'main h2, #mainContent h2, .event h2')) or title
    scope = content_scope(page)
    block_selector = 'h1, h2, h3, h4, p, li, blockquote, figcaption, dt, dd, address'
    container_xpath = './/div | .//section | .//td | .//p | .//li | .//h1 | .//h2 | .//h3 | .//h4 | .//blockquote | .//figcaption | .//dt | .//dd | .//address'
    def collect_blocks(include_leaf_containers=False):
        values = []
        nodes = list(scope.css(block_selector + (', div, section, td' if include_leaf_containers else '')))
        if include_leaf_containers:
            nodes = [scope, *nodes]
        for node in nodes:
            tag = str(getattr(node, 'tag', '') or '').lower()
            if include_leaf_containers and tag in {'div', 'section', 'td'} and node.xpath(container_xpath):
                continue
            # The detail page is the source of truth, but its navigation,
            # footer, sidebars and "related events" belong to the surrounding
            # website. Limit that check to the selected content root so global
            # body classes such as "has-sidebar" do not erase the article.
            if is_peripheral(node, scope) or links_to_other_event(node, base):
                continue
            value = text(node)
            if not value or value in values:
                continue
            if RELATED_SECTION.fullmatch(value):
                break
            if value in BOILERPLATE_LINES:
                continue
            values.append(value)
        return values
    paragraphs = collect_blocks()
    # Some CMS templates put the lead and ticket links directly in a leaf
    # div (often with <br>) instead of paragraphs. Only use that broader pass
    # for a real content root and when the normal pass looks incomplete.
    scope_length = len(text(scope))
    extracted_length = sum(map(len, paragraphs))
    if (scope is not page and scope_length and extracted_length < 400
            and extracted_length < scope_length * 0.6):
        paragraphs = collect_blocks(include_leaf_containers=True) or paragraphs
    description = '\n\n'.join(paragraphs) or clean(re.sub(r'<[^>]+>', ' ', str(event.get('description') or ''))) or attr(page, 'meta[property="og:description"]', 'content')
    start_value = event.get('startDate') or attr(page, '[itemprop="startDate"], time[datetime]:not([itemprop="datePublished"])', 'datetime') or text(first(page, '.tribe-event-date-start, .event-date'))
    end_value = event.get('endDate') or attr(page, '[itemprop="endDate"]', 'datetime') or text(first(page, '.tribe-event-date-end'))
    start, start_time = date_parts(start_value)
    end, end_time = date_parts(end_value)
    if not start and urlsplit(base).hostname == 'ckswiecie.eu':
        date_in_url = re.search(r'/details/(\d{4}-\d{2}-\d{2})/', urlsplit(base).path)
        if date_in_url:
            for heading in page.css('h3'):
                value = text(heading)
                if re.fullmatch(r'\d{1,2}\.\d{1,2}\.\d{4}(?:\s+\d{1,2}:\d{2})?', value) and date_parts(value)[0] == date_in_url.group(1):
                    start, start_time = date_parts(value)
                    break
    images = []
    def normalized_image(value):
        value = url_for(value, base)
        if value and not re.search(r'(?:^|[\/_.-])(?:logo|avatar|favicon|icon|placeholder|spinner|pixel|emoji)(?:[\/_.-]|$)|\.(?:svg|gif)$', urlsplit(value).path, re.I):
            return value
        return ''
    def add_image(value):
        value = normalized_image(value)
        if value and value not in images:
            images.append(value)
            return value
        return ''

    # The page's representative image is the event image. Only fall back to
    # content thumbnails when the source does not expose one. This avoids
    # picking sidebars, "recommended places" and other unrelated page images.
    primary_image = ''
    primary_image_source = ''
    event_images = event.get('image') or []
    json_ld_images = [(image.get('contentUrl') or image.get('url')) if isinstance(image, dict) else image
                      for image in (event_images if isinstance(event_images, list) else [event_images])]
    meta_images = [node.attrib.get('content', '') for node in page.css(
        'meta[property="og:image"], meta[property="og:image:secure_url"], meta[name="twitter:image"]')]
    content_images = []
    event_path = urlsplit(base).path.rstrip('/')
    def belongs_to_event(node):
        for anchor in node.xpath('ancestor::a[1]'):
            target = url_for(anchor.attrib.get('href'), base)
            if not target:
                continue
            path = urlsplit(target).path.rstrip('/')
            if re.search(r'\.(?:jpe?g|png|webp|avif)$', path, re.I) or path == event_path:
                return True
            return False
        return True
    for node in scope.css('img, a[href]'):
        if is_peripheral(node, scope):
            continue
        if not belongs_to_event(node):
            continue
        if node.tag == 'a':
            value = node.attrib.get('href', '')
            if re.search(r'\.(?:jpe?g|png|webp|avif)(?:[?#]|$)', value, re.I): content_images.append(value)
        else:
            content_images.append(node.attrib.get('data-full-url') or node.attrib.get('data-src') or node.attrib.get('src'))
    for source_name, candidates in (
        ('open-graph', meta_images),
        ('json-ld', json_ld_images),
        ('content', content_images),
    ):
        for candidate_image in candidates:
            value = add_image(candidate_image)
            if value:
                primary_image, primary_image_source = value, source_name
                break
        if primary_image:
            break
    # Keep the primary image first, then the remaining unique candidates.
    for candidate_image in [*json_ld_images, *meta_images, *content_images]:
        add_image(candidate_image)
    price = str(offers.get('price', ''))
    if price: price = clean(price + ' ' + str(offers.get('priceCurrency', '')))
    return dict(title=title, description=description, startDate=start, startTime=start_time, endDate=end, endTime=end_time,
                venue=label(loc) or text(first(page, '.tribe-venue, .event-location')),
                address=clean(address), organizer=label(event.get('organizer')), price=price,
                ticketUrl=url_for(offers.get('url', ''), base), images=images[:12],
                primaryImage=primary_image, primaryImageSource=primary_image_source,
                imageEvidence=f'Pobrano ze strony szczegółowej wydarzenia: {base}', imagesVerified=False)


def parse_rss(body, source):
    root = ET.fromstring(body)
    candidates = []
    for item in root.iter():
        if item.tag.split('}')[-1] not in ('item', 'entry'): continue
        fields = {}
        for child in item:
            key = child.tag.split('}')[-1]
            value = child.attrib.get('href') if key == 'link' and child.attrib.get('href') else ''.join(child.itertext())
            fields.setdefault(key, value or '')
        url = fields.get('link') or fields.get('guid') or ''
        title = clean(fields.get('title'))
        if not title or not url_for(url, source['scrape']['url']): continue
        published = fields.get('pubDate') or fields.get('published') or fields.get('updated')
        try: published = parsedate_to_datetime(published).isoformat() if published else None
        except (ValueError, TypeError): published = None
        candidates.append(candidate(source, title, url, fields.get('guid') or fields.get('id') or '',
                                    description=clean(re.sub(r'<[^>]+>', ' ', fields.get('description') or fields.get('summary') or '')), publishedAt=published))
    return candidates


def ics_date(value, params=''):
    m = re.match(r'^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$', value)
    if not m: return None, None, False
    y, mo, d, h, minute, sec, utc = m.groups()
    try:
        dt = datetime(int(y), int(mo), int(d), int(h or 0), int(minute or 0), int(sec or 0))
        if utc: dt = dt.replace(tzinfo=timezone.utc).astimezone(ZoneInfo('Europe/Warsaw'))
        all_day = 'VALUE=DATE' in params.upper() or h is None
        return dt.date().isoformat(), None if all_day else dt.strftime('%H:%M'), all_day
    except ValueError: return None, None, False


def parse_ical(body, source):
    lines = re.sub(r'\r?\n[ \t]', '', body.decode('utf-8', 'replace')).splitlines()
    out, event = [], None
    for line in lines:
        if line.upper() == 'BEGIN:VEVENT': event = {}
        elif line.upper() == 'END:VEVENT' and event is not None:
            def val(key): return event.get(key, ('', ''))[1].replace('\\n', '\n').replace('\\N', '\n').replace('\\,', ',').replace('\\;', ';').replace('\\\\', '\\')
            start, st, _ = ics_date(val('DTSTART'), event.get('DTSTART', ('', ''))[0])
            end, et, all_day = ics_date(val('DTEND'), event.get('DTEND', ('', ''))[0])
            if end and all_day: end = (datetime.fromisoformat(end) - timedelta(days=1)).date().isoformat()
            link = val('URL') or source['scrape']['url']
            if val('SUMMARY') and url_for(link, source['scrape']['url']):
                out.append(candidate(source, val('SUMMARY'), link, val('UID'), description=val('DESCRIPTION'), startDate=start, startTime=st, endDate=end or start, endTime=et, venue=val('LOCATION')))
            event = None
        elif event is not None and ':' in line:
            key, value = line.split(':', 1)
            name, _, params = key.partition(';')
            event.setdefault(name.upper(), (params, value))
    return out


class SourceClient:
    def __init__(self, source):
        self.base = source['scrape']['url']
        if origin(self.base) != origin(source['url']) or urlsplit(self.base).scheme != 'https' or not source['scrape'].get('requiresManualReview'):
            raise ValueError('Nieprawidłowa konfiguracja źródła.')
        self.last = 0
        self.robots = None

    def get(self, url, kind='html', redirects=0):
        if not url or origin(url) != origin(self.base) or urlsplit(url).scheme != 'https' or urlsplit(url).username or urlsplit(url).password:
            raise ValueError('Adres poza źródłem HTTPS.')
        if redirects > 3: raise ValueError('Przekroczono limit przekierowań.')
        if kind != 'robots' and (not self.robots or not self.robots.can_fetch(url, USER_AGENT)):
            raise ValueError('Blokada robots.txt.')
        delay = HOST_DELAY - (time.monotonic() - self.last)
        if delay > 0: time.sleep(delay)
        self.last = time.monotonic()
        # Source sites occasionally exceed the short per-request timeout.
        # Retry transient network failures without ever leaving the approved origin.
        response = Fetcher.get(url, timeout=20, retries=2, follow_redirects=False, impersonate=None,
                               stealthy_headers=False, headers={'User-Agent': USER_AGENT, 'Accept': '*/*'})
        status = response.status
        if 300 <= status < 400:
            location = response.headers.get('location') or response.headers.get('Location')
            if not location: raise ValueError(f'Przekierowanie HTTP {status} bez adresu.')
            return self.get(url_for(location, url), kind, redirects + 1)
        if kind == 'robots' and status == 404: return b'', response.headers
        if not 200 <= status < 300: raise ValueError(f'HTTP {status}')
        data = response.body
        if len(data) > MAX_BYTES: raise ValueError(f'Odpowiedź przekracza limit {MAX_BYTES} bajtów.')
        return data, response.headers

    def load_robots(self):
        data, _ = self.get(urljoin(self.base, '/robots.txt'), 'robots')
        self.robots = Protego.parse(data.decode('utf-8', 'replace'))


def scrape_source(source, output, event=None):
    client = SourceClient(source)
    client.load_robots()
    url, config = config_url(source), source['scrape']
    if event:
        items = [candidate(source, event.get('title', ''), event['sourceUrl'])]
        items[0].update(eventSlug=event.get('slug', ''), catalogEventId=event.get('id', ''), updateExistingEvent=bool(event.get('id')))
    elif config['adapter'] == 'calendar':
        links, visited, current = {}, set(), url
        while current and current not in visited and len(visited) < 5 and len(links) < 50:
            visited.add(current)
            body, _ = client.get(current)
            found, current = calendar_links(Selector(body, url=current), current, config)
            for link, title in found.items():
                if link not in links or not links[link]: links[link] = title
        if not links: raise ValueError('Nie znaleziono linków do wydarzeń w kalendarzu.')
        items = [candidate(source, title, link) for link, title in list(links.items())[:50]]
    else:
        body, _ = client.get(url, 'feed')
        items = (parse_ical if config['adapter'] == 'ical' else parse_rss)(body, source)
    page_count = 0
    for item in items:
        try:
            if not item['sourceUrl'] or item['sourceUrl'] == url: raise ValueError('Brak linku do szczegółów.')
            if page_count >= 50: raise ValueError('Limit 50 stron na źródło.')
            page_count += 1
            body, _ = client.get(item['sourceUrl'])
            details = event_details(Selector(body, url=item['sourceUrl']), item['sourceUrl'])
            if config.get('ignoreSourceDates'):
                for key in DATE_FIELDS: details[key] = None
            for key, value in details.items():
                if value and (key in ('description', 'title') or not item.get(key)): item[key] = value
            item['downloads'] = []
            for index, image_url in enumerate(item.get('images', [])[:3]):
                try:
                    data, headers = client.get(image_url, 'image')
                    content_type = (headers.get('content-type') or headers.get('Content-Type') or '').split(';')[0].lower()
                    ext = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif'}.get(content_type)
                    if not ext: raise ValueError('Nieobsługiwany format grafiki.')
                    stem = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', source['id']).encode('ascii', 'ignore').decode().lower()).strip('-')
                    digest = hashlib.sha256(item['sourceUrl'].encode()).hexdigest()[:16]
                    name = f'{stem}-{digest}-{index+1}.{ext}'
                    (output.parent / 'images').mkdir(parents=True, exist_ok=True)
                    (output.parent / 'images' / name).write_bytes(data)
                    item['downloads'].append({'url': image_url, 'file': f'images/{name}'})
                except Exception as exc:
                    item['downloads'].append({'url': image_url, 'error': str(exc)})
        except Exception as exc:
            item['detailError'] = str(exc)
        if event:
            for key in ('description', 'venue', 'address', 'organizer', 'price', 'ticketUrl', *DATE_FIELDS):
                if not item.get(key) and event.get(key) is not None: item[key] = event[key]
        item['title'] = item.get('title') or urlsplit(item['sourceUrl']).path
        item['missing'] = [k for k in ('startDate', 'venue', 'description', 'images') if not item.get(k)]
    failures = sum(bool(x.get('detailError')) for x in items)
    summary = dict(sourceId=source['id'], sourceName=source['name'], feedUrl=url, adapter=config['adapter'],
                   fetchedAt=datetime.now(timezone.utc).isoformat(), candidateCount=len(items), detailFailures=failures)
    if items and failures == len(items): summary['error'] = 'Nie udało się pobrać żadnej strony szczegółów.'
    return summary, items


def config_url(source): return source['scrape']['url']


def is_upcoming(event, today):
    return (event.get('endDate') or event.get('startDate') or '') >= today


def source_for_event(event, sources):
    url = event.get('sourceUrl', '')
    try:
        parsed = urlsplit(url)
        if parsed.scheme != 'https' or re.search(r'\.(?:pdf|xml|ics|rss|zip)$', parsed.path, re.I): return None
        for source in sources:
            config = source.get('scrape', {})
            if config.get('enabled') and origin(url) == origin(config['url']) and re.fullmatch(config.get('eventPathPattern', r'^/(?:wydarzenie|wydarzenia)/[^/]+/?$'), parsed.path): return source
    except (ValueError, KeyError, re.error): pass
    return None


def main(argv=None):
    parser = argparse.ArgumentParser(description='Scrapling: pobieranie do ręcznej moderacji')
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--source')
    group.add_argument('--event')
    group.add_argument('--catalog-details', action='store_true')
    parser.add_argument('--upcoming-only', action='store_true',
                        help='Przy --catalog-details pomija wydarzenia, które zakończyły się przed dzisiejszą datą w Warszawie.')
    parser.add_argument('--out', default=str(ROOT / 'data/scrape-inbox/latest.json'))
    options = parser.parse_args(argv)
    if options.upcoming_only and not options.catalog_details:
        parser.error('--upcoming-only wymaga trybu --catalog-details.')
    output = Path(options.out).resolve()
    sources = json.loads((ROOT / 'data/sources.json').read_text())
    events = json.loads((ROOT / 'data/events.json').read_text()) if options.event or options.catalog_details else []
    runs, items, skipped = [], [], []
    if options.event:
        slug = options.event.rstrip('/').split('/wydarzenie/')[-1]
        if not re.fullmatch(r'[a-z0-9-]+', slug): raise ValueError('Podaj slug lub link do wydarzenia w portalu.')
        event = next((e for e in events if e.get('slug') == slug), None)
        if not event: raise ValueError('Nie znaleziono wydarzenia w events.json.')
        source = source_for_event(event, sources)
        if not source: raise ValueError('Źródło wydarzenia nie ma aktywnego adaptera.')
        jobs = [(source, event)]
    elif options.catalog_details:
        jobs = []
        today = datetime.now(ZoneInfo('Europe/Warsaw')).date().isoformat()
        selected = [event for event in events if not options.upcoming_only or is_upcoming(event, today)]
        for event in selected:
            source = source_for_event(event, sources)
            if source: jobs.append((source, event))
            else: skipped.append(dict(eventId=event.get('id'), title=event.get('title'), sourceUrl=event.get('sourceUrl'), reason='Link nie pasuje do aktywnego źródła ani wzorca strony wydarzenia.'))
    else:
        jobs = [(s, None) for s in sources if s.get('scrape', {}).get('enabled') and (not options.source or s['id'] == options.source)]
        if not jobs: raise ValueError('Brak aktywnego źródła scrapera.')
    for source, event in jobs:
        try:
            summary, batch = scrape_source(source, output, event)
            runs.append(summary)
            items.extend(batch)
            print(f"{source['id']}: {len(batch)} kandydatów; błędy szczegółów: {summary['detailFailures']}", flush=True)
        except Exception as exc:
            runs.append(dict(sourceId=source['id'], sourceName=source['name'], feedUrl=config_url(source), candidateCount=0, error=str(exc)))
            if event: skipped.append(dict(eventId=event.get('id'), title=event.get('title'), sourceUrl=event.get('sourceUrl'), reason=str(exc)))
            print(f"{source['id']}: {exc}", file=sys.stderr, flush=True)
    items = list({item['candidateId']: item for item in items}.values())
    result = dict(generatedAt=datetime.now(timezone.utc).isoformat(), reviewRequired=True, autoPublish=False, runs=runs, candidates=items)
    if options.catalog_details:
        result.update(mode='catalog-details', eventsScanned=len(selected), detailPageCount=len(items),
                      detailFailures=sum(bool(c.get('detailError')) for c in items), skippedEvents=skipped,
                      upcomingOnly=options.upcoming_only, catalogEventCount=len(events))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return 1 if not options.catalog_details and any(run.get('error') for run in runs) else 0


if __name__ == '__main__':
    try: sys.exit(main())
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
