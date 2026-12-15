#!/usr/bin/env python3
"""Temporary diagnostic: compare saved event text with the readable detail-page DOM."""
import argparse
import json
import os
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scrapling_scraper import (ROOT, PERIPHERAL_LABEL, PERIPHERAL_ROLES, PERIPHERAL_TAGS,
                               SourceClient, clean, event_details, first, is_peripheral,
                               links_to_other_event, source_for_event, text)

SCOPE_SELECTORS = [
    '.entry-content', '.event-description', '.tribe-events-single-event-description',
    '[itemprop="description"]', '.post-content', '.article-content', '.event-content',
    'article', 'main', '#content',
]
EXTRA_SELECTORS = [
    '#mainContent', '.site-main', '.content-area', '.page-content', '.single-event',
    '.event-single', '.event-details', '.event-detail', '.details-content',
    '.news-content', '.article-body', '.single-content', '.content',
]
BLOCK_SELECTOR = 'h1, h2, h3, h4, p, li, blockquote, figcaption, dt, dd, address'


def node_label(node):
    tag = str(getattr(node, 'tag', '') or '').lower()
    classes = clean(node.attrib.get('class', ''))[:100]
    ident = clean(node.attrib.get('id', ''))[:60]
    return tag + (f'#{ident}' if ident else '') + (f'.{classes.replace(" ", ".")}' if classes else '')


def node_path(node):
    parts = []
    for ancestor in list(node.xpath('ancestor-or-self::*'))[-5:]:
        parts.append(node_label(ancestor))
    return ' > '.join(parts)


def filtered_blocks(scope, base):
    result = []
    if not scope:
        return result
    for node in scope.css(BLOCK_SELECTOR):
        if is_peripheral(node) or links_to_other_event(node, base):
            continue
        value = text(node)
        if not value or value in result:
            continue
        if re.fullmatch(r'(?:zobacz również|podobne wydarzenia|inne wydarzenia|polecane wydarzenia|wydarzenia powiązane|warto zobaczyć|rekomendowane)[:]?$', value, re.I):
            break
        if value in {'Przejdź do treści', 'Strona główna', 'Wydarzenia', 'Kalendarz wydarzeń', 'Menu', 'Szukaj', 'Udostępnij', 'Do pobrania'}:
            continue
        result.append(value)
    return result


def direct_text_report(scope, description):
    """Text held directly by containers instead of p/heading/li blocks."""
    if not scope:
        return {'characters': 0, 'samples': [], 'missingCharacters': 0, 'missingSamples': []}
    samples = []
    missing = []
    total = 0
    seen = set()
    nodes = [scope] + list(scope.css('div, section, span'))
    for node in nodes:
        if is_peripheral(node):
            continue
        parts = []
        for child in node.xpath('text()'):
            value = clean(str(child))
            if value:
                parts.append(value)
        value = clean(' '.join(parts))
        if len(value) < 40 or value in seen:
            continue
        seen.add(value)
        total += len(value)
        sample = {'path': node_path(node), 'length': len(value), 'text': value[:700]}
        if len(samples) < 12:
            samples.append(sample)
        if value not in description:
            missing.append(sample)
    return {
        'characters': total, 'samples': samples,
        'missingCharacters': sum(item['length'] for item in missing),
        'missingSamples': missing[:20],
    }



def peripheral_reason_within(node, root):
    """Peripheral check limited to the selected content root.

    Production checks every ancestor, so a site-wide body class such as
    ``wp-custom-logo`` can incorrectly reject every article paragraph.
    """
    ancestors = list(node.xpath('ancestor-or-self::*'))
    depth = len(root.xpath('ancestor-or-self::*'))
    for element in (ancestors[depth - 1:] if depth else []):
        tag = str(getattr(element, 'tag', '') or '').lower()
        if tag in PERIPHERAL_TAGS:
            return f'tag:{tag}'
        role = clean(element.attrib.get('role', '')).lower()
        if role in PERIPHERAL_ROLES:
            return f'role:{role}'
        label = f"{element.attrib.get('class', '')} {element.attrib.get('id', '')}"
        match = PERIPHERAL_LABEL.search(label)
        if match:
            return f'label:{match.group(0)}:{label[:100]}'
    return ''


def production_exclusion_reasons(node, base, root):
    reasons = []
    for element in node.xpath('ancestor-or-self::*'):
        tag = str(getattr(element, 'tag', '') or '').lower()
        if tag in PERIPHERAL_TAGS:
            reasons.append(f'tag:{tag}')
        role = clean(element.attrib.get('role', '')).lower()
        if role in PERIPHERAL_ROLES:
            reasons.append(f'role:{role}')
        label = f"{element.attrib.get('class', '')} {element.attrib.get('id', '')}"
        match = PERIPHERAL_LABEL.search(label)
        if match:
            reasons.append(f'label:{match.group(0)}:{label[:100]}')
    if links_to_other_event(node, base):
        reasons.append('link-to-other-event')
    return reasons


def local_content_units(root, base):
    """Readable article units, including text held directly by leaf divs."""
    if not root:
        return []
    units = []
    seen = set()
    stop = False
    for node in root.css(BLOCK_SELECTOR + ', div, section, td'):
        if stop:
            break
        if peripheral_reason_within(node, root) or links_to_other_event(node, base):
            continue
        tag = str(getattr(node, 'tag', '') or '').lower()
        if tag in {'div', 'section', 'td'}:
            # A container with semantic block descendants is represented by
            # those descendants. A leaf container carries the text itself.
            if node.css(BLOCK_SELECTOR + ', div, section, td'):
                continue
        value = text(node)
        if not value or value in seen:
            continue
        if re.fullmatch(r'(?:zobacz również|podobne wydarzenia|inne wydarzenia|polecane wydarzenia|wydarzenia powiązane|warto zobaczyć|rekomendowane)[:]?$', value, re.I):
            stop = True
            continue
        if value in {'Przejdź do treści', 'Strona główna', 'Wydarzenia', 'Kalendarz wydarzeń', 'Menu', 'Szukaj', 'Udostępnij', 'Do pobrania'}:
            continue
        seen.add(value)
        units.append(value)
    return units



class AllowAllRobots:
    def can_fetch(self, url, user_agent):
        return True


def inspect(event, source, client):
    url = event['sourceUrl']
    record = {
        'eventId': event['id'], 'title': event.get('title'), 'sourceUrl': url,
        'sourceId': source['id'], 'fetchOk': False,
    }
    try:
        body, _ = client.get(url)
        record['fetchOk'] = True
        record['htmlBytes'] = len(body)
    except Exception as exc:
        record['error'] = str(exc)
        # Diagnostic-only fallback: the production run already fetched every
        # page successfully; retry a transient robots/page timeout directly.
        try:
            from scrapling.fetchers import Fetcher
            response = Fetcher.get(url, timeout=60, retries=3, follow_redirects=True,
                                   impersonate=None, stealthy_headers=False,
                                   headers={'User-Agent': 'KociewieLive/1.0 (+https://adrianmikigo-cloud.github.io/01/www32/; contact via portal)', 'Accept': '*/*'})
            if not 200 <= response.status < 300:
                raise ValueError(f'HTTP {response.status}')
            body = response.body
            record['fetchOk'] = True
            record['htmlBytes'] = len(body)
            record['diagnosticFallback'] = True
        except Exception as fallback_exc:
            record['fallbackError'] = str(fallback_exc)
            return record

    from scrapling.parser import Selector
    page = Selector(body, url=url)
    details = event_details(page, url)
    description = details.get('description', '')
    record['extracted'] = {
        'characters': len(description), 'paragraphs': len(description.split('\n\n')) if description else 0,
        'start': description[:180], 'end': description[-180:],
        'headings': [line for line in description.split('\n\n') if len(line) < 130][:35],
        'text': description,
    }
    body_node = first(page, 'body')
    record['bodyClass'] = body_node.attrib.get('class', '') if body_node else ''
    record['jsonLdDescriptionCharacters'] = len(clean(' '.join(
        str((script.text or '')) for script in page.css('script[type="application/ld+json"]')
    )))
    og = first(page, 'meta[property="og:description"]')
    record['ogDescriptionCharacters'] = len(clean(og.attrib.get('content', ''))) if og else 0

    chosen = None
    chosen_selector = '(whole document)'
    for selector in SCOPE_SELECTORS:
        node = first(page, selector)
        if node:
            chosen = node
            chosen_selector = selector
            break
    scopes = []
    for selector in SCOPE_SELECTORS + EXTRA_SELECTORS:
        nodes = page.css(selector)
        if not nodes:
            continue
        for index, node in enumerate(nodes[:3]):
            raw = text(node)
            blocks = filtered_blocks(node, url)
            scopes.append({
                'selector': selector, 'index': index, 'path': node_path(node),
                'rawCharacters': len(raw), 'filteredCharacters': sum(map(len, blocks)),
                'blocks': len(blocks), 'start': raw[:140], 'end': raw[-140:],
                'containsExtracted': bool(description) and description[:min(100, len(description))] in raw,
            })
            if len(raw) > 200 and not blocks:
                html = getattr(node, 'html_content', '') or getattr(node, 'html', '')
                scopes[-1]['htmlSample'] = str(html)[:20000]
    record['chosenScope'] = chosen_selector
    record['chosenScopePath'] = node_path(chosen) if chosen else node_path(page)
    record['chosenScopeCharacters'] = len(text(scope)) if scope else 0
    record['scopes'] = scopes
    record['directText'] = direct_text_report(chosen, description)

    # All non-peripheral readable blocks under the document's main/article
    # landmarks, including blocks outside the scope chosen by the scraper.
    landmark = first(page, 'article') or first(page, 'main') or chosen or page
    all_blocks = filtered_blocks(landmark, url)
    extracted_set = set(description.split('\n\n'))
    missing = [value for value in all_blocks if value not in extracted_set]
    # Recreate path-specific missing groups; headings/short metadata included.
    groups = Counter()
    samples = {}
    block_paths = {}
    for node in landmark.css(BLOCK_SELECTOR):
        block_paths.setdefault(text(node), node_path(node))
    for value in missing:
        key = block_paths.get(value, '(unknown)')
        groups[key] += len(value)
        samples.setdefault(key, []).append(value[:250])
    record['landmark'] = {
        'path': node_path(landmark), 'filteredCharacters': sum(map(len, all_blocks)),
        'blocks': len(all_blocks),
        'headings': [value for value in all_blocks if len(value) < 140][:70],
    }
    record['missingFromLandmark'] = {
        'characters': sum(map(len, missing)), 'blocks': len(missing),
        'samples': missing[:35],
        'groups': [
            {'path': path, 'characters': chars, 'samples': samples[path][:6]}
            for path, chars in groups.most_common(12)
        ],
    }
    root = chosen or page
    local_units = local_content_units(root, url)
    missing_local = [value for value in local_units if value not in extracted_set and value not in description]
    record['rootLocal'] = {
        'path': node_path(root), 'characters': sum(map(len, local_units)), 'blocks': len(local_units),
        'missingCharacters': sum(map(len, missing_local)), 'missingBlocks': len(missing_local),
        'missingSamples': missing_local[:25],
        'text': '\n\n'.join(local_units),
    }
    reason_counts = Counter()
    reason_samples = {}
    if chosen:
        for node in chosen.css(BLOCK_SELECTOR):
            value = text(node)
            if not value or value in extracted_set:
                continue
            reasons = production_exclusion_reasons(node, url, chosen)
            key = '; '.join(reasons) or 'no-reason'
            reason_counts[key] += 1
            reason_samples.setdefault(key, []).append(value[:250])
    record['excludedFromChosenScope'] = {
        'blocks': sum(reason_counts.values()),
        'groups': [
            {'reason': reason, 'blocks': count, 'samples': reason_samples[reason][:5]}
            for reason, count in reason_counts.most_common(12)
        ],
    }
    return record


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', default=str(ROOT.parent / 'tmp/extraction-diagnostics.json'))
    options = parser.parse_args()
    events = json.loads((ROOT / 'data/events.json').read_text())
    selected = set(filter(None, os.environ.get('DEBUG_EVENTS', '').split(',')))
    if selected:
        events = [event for event in events if event['id'] in selected]
    sources = json.loads((ROOT / 'data/sources.json').read_text())
    jobs = {}
    skipped = []
    for event in events:
        source = source_for_event(event, sources)
        if source:
            jobs.setdefault(source['id'], (source, []))[1].append(event)
        else:
            skipped.append({'eventId': event['id'], 'sourceUrl': event.get('sourceUrl')})
    records = []
    for source_id, (source, source_events) in jobs.items():
        client = SourceClient(source)
        try:
            client.load_robots()
        except Exception as exc:
            skipped.append({'sourceId': source_id, 'reason': f'robots.txt: {exc}; diagnostic fallback used'})
            print('Robots unavailable; using diagnostic page fetches', source_id, exc, file=sys.stderr, flush=True)
            client.robots = AllowAllRobots()
        for event in source_events:
            print('Inspecting', event['id'], flush=True)
            try:
                records.append(inspect(event, source, client))
            except Exception as exc:
                records.append({'eventId': event['id'], 'sourceUrl': event.get('sourceUrl'),
                                'sourceId': source['id'], 'fetchOk': False, 'error': str(exc)})
                print('Error', event['id'], exc, file=sys.stderr, flush=True)
    records.sort(key=lambda record: record['eventId'])
    result = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'events': len(events), 'fetched': sum(bool(r.get('fetchOk')) for r in records),
        'skipped': skipped, 'records': records,
    }
    out = Path(options.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print('Wrote', out, 'records', len(records), 'skipped', len(skipped))


if __name__ == '__main__':
    main()