import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from scrapling.parser import Selector
import scrapling_scraper as scraper


class ScraplingTest(unittest.TestCase):
    def setUp(self):
        self.sources = json.loads((scraper.ROOT / 'data/sources.json').read_text())
        self.by_id = {source['id']: source for source in self.sources}

    def test_calendar_filters_and_pagination(self):
        source = self.by_id['gmina-kaliska']
        listing = Selector('''<main><a href="/wydarzenia/9703/bieg">Bieg Kaliski</a>
          <a href="/wydarzenia/kategoria/5/strona/1/sport">Sport</a>
          <a href="https://outside.test/wydarzenia/1/obce">Obce</a>
          <a href="/wydarzenia/lista/strona/2?limit=16">zobacz więcej</a></main>''', url=source['url'])
        found, nxt = scraper.calendar_links(listing, source['url'], source['scrape'])
        self.assertEqual(list(found.values()), ['Bieg Kaliski'])
        self.assertEqual(nxt, 'https://kaliska.pl/wydarzenia/lista/strona/2?limit=16')
        bogus = Selector('<a href="dla-mieszkanca.html">Kliknij aby przejść do Dla Mieszkańca.</a>', url='https://starogard.pl/kalendarz-wydarzen/')
        self.assertEqual(scraper.calendar_links(bogus, 'https://starogard.pl/kalendarz-wydarzen/', self.by_id['um-starogard']['scrape'])[0], {})

    def test_details_and_json_ld(self):
        base = 'https://ckswiecie.eu/wydarzenia/kalendarz/details/2026-12-20/854-wyklad'
        page = Selector('''<html><head><meta property="og:image" content="/poster.png"></head><body>
          <main><h1>Wykład</h1><p>Opis wydarzenia.</p><h3>20.12.2026 15:00</h3><aside><p>Reklama</p></aside></main></body></html>''', url=base)
        details = scraper.event_details(page, base)
        self.assertEqual((details['title'], details['startDate'], details['startTime']), ('Wykład', '2026-12-20', '15:00'))
        self.assertEqual(details['images'], ['https://ckswiecie.eu/poster.png'])
        self.assertNotIn('Reklama', details['description'])
        page = Selector('''<html><head>
          <meta property="og:image" content="https://kociewie24.eu/wp-content/uploads/2026/event-poster.jpg">
          </head><body><main><article><h1>Maraton</h1><p>Opis właściwego wydarzenia.</p>
          <div class="entry-content"><img src="/wp-content/uploads/2026/second-photo.jpg"></div>
          <section class="related"><h2>Polecane miejsca</h2><img src="/wp-content/uploads/2020/other-place.jpg"></section>
          </article><aside><img src="/wp-content/uploads/2020/sidebar.jpg"></aside></main></body></html>''', url='https://kociewie24.eu/wydarzenie/maraton/')
        details = scraper.event_details(page, 'https://kociewie24.eu/wydarzenie/maraton/')
        self.assertEqual(details['primaryImage'], 'https://kociewie24.eu/wp-content/uploads/2026/event-poster.jpg')
        self.assertEqual(details['primaryImageSource'], 'open-graph')
        self.assertEqual(details['images'], [
            'https://kociewie24.eu/wp-content/uploads/2026/event-poster.jpg',
            'https://kociewie24.eu/wp-content/uploads/2026/second-photo.jpg',
        ])
        self.assertFalse(details['imagesVerified'])
        page = Selector('''<html><body><main>
          <div class="skip-link">Przejdź do treści</div>
          <div class="breadcrumbs">Wydarzenia</div>
          <article><div class="entry-content"><h1>Koncert</h1><p>Właściwy opis wydarzenia.</p>
          <h2>Program</h2><p>Koncert i spotkanie z wykonawcami.</p>
          <p><a href="/wydarzenie/inne-wydarzenie/">20 urodziny Kulturalni</a></p>
          <h2>Zobacz również</h2><p>Inne wydarzenie z kalendarza.</p></div>
          <div class="main-navigation"><p>Menu serwisu</p></div>
          <div class="site-footer"><p>Portal turystyczny Kociewie24.eu tel. 601 633 292</p></div>
          </article></main></body></html>''', url='https://kociewie24.eu/wydarzenie/test/')
        details = scraper.event_details(page, 'https://kociewie24.eu/wydarzenie/test/')
        self.assertIn('Właściwy opis wydarzenia.', details['description'])
        self.assertIn('Koncert i spotkanie z wykonawcami.', details['description'])
        self.assertNotIn('Inne wydarzenie', details['description'])
        self.assertNotIn('20 urodziny Kulturalni', details['description'])
        self.assertNotIn('Menu serwisu', details['description'])
        self.assertNotIn('Portal turystyczny', details['description'])
        self.assertNotIn('Przejdź do treści', details['description'])
        page = Selector('''<html><head><meta property="og:image" content="https://biletyna.pl/file/get/id/1"></head>
          <body><main><article><h1>Kabaret</h1><a href="/kabaret/Inny/Tczew"><img src="https://biletyna.pl/file/get/id/2"></a>
          <a href="/kabaret/Ten/Tczew"><img src="https://biletyna.pl/file/get/id/3"></a>
          <img src="https://biletyna.pl/file/get/id/4"></article></main></body></html>''',
          url='https://biletyna.pl/kabaret/Ten/Tczew')
        details = scraper.event_details(page, 'https://biletyna.pl/kabaret/Ten/Tczew')
        self.assertEqual(details['images'], [
            'https://biletyna.pl/file/get/id/1',
            'https://biletyna.pl/file/get/id/3',
            'https://biletyna.pl/file/get/id/4',
        ])
        data = '''<script type="application/ld+json">{"@type":"Event", "name":"Koncert", "startDate":"2026-12-12T18:00:00Z", "location":{"name":"Sala", "address":{"addressLocality":"Tczew"}}}</script>'''
        result = scraper.event_details(Selector(data, url=base), base)
        self.assertEqual(result['title'], 'Koncert')
        self.assertEqual((result['startDate'], result['startTime']), ('2026-12-12', '19:00'))
        self.assertEqual((result['venue'], result['address']), ('Sala', 'Tczew'))
        self.assertEqual(result['ticketUrl'], '')

    def test_body_layout_sidebar_does_not_hide_article_paragraphs(self):
        base = 'https://sck.starogard.pl/wydarzenia/koncert-noworoczny/'
        page = Selector('''<html><head>
          <meta property="og:description" content="Krótki opis zakończony […]">
          </head><body class="wp-singular no-sidebar">
          <div id="content"><article><div class="entry-content">
          <p>Pierwszy pełny akapit artykułu z programem wydarzenia i informacjami dla publiczności.</p>
          <p>Drugi akapit z programem wydarzenia, opisem wykonawców i dodatkowymi informacjami organizacyjnymi.</p>
          <p>Trzeci akapit zawiera godziny otwarcia kas, ceny biletów oraz informacje o dostępności miejsc.</p>
          </div></article><section class="shop"><h2>Sklep</h2><p>Produkt spoza artykułu.</p></section>
          </div></body></html>''', url=base)
        details = scraper.event_details(page, base)
        self.assertIn('Pierwszy pełny akapit artykułu z programem', details['description'])
        self.assertIn('Drugi akapit z programem wydarzenia, opisem wykonawców', details['description'])
        self.assertNotIn('[…]', details['description'])
        self.assertNotIn('Sklep', details['description'])
        self.assertNotIn('Produkt spoza artykułu.', details['description'])

    def test_scope_skips_metadata_and_small_ticket_widgets(self):
        base = 'https://biletyna.pl/koncert/Przykladowy/Przykladowy/Tczew'
        article = 'Pełny opis wydarzenia z programem, wykonawcami i informacjami organizacyjnymi. ' * 4
        page = Selector(f'''<html><body><main>
          <div class="event-content">Kup bilet — dostępnych jest jeszcze 50 miejsc.</div>
          <meta itemprop="description" content="Krótki opis">
          <p>{article}</p></main></body></html>''', url=base)
        scope = scraper.content_scope(page)
        self.assertEqual(str(getattr(scope, 'tag', '')).lower(), 'main')
        details = scraper.event_details(page, base)
        self.assertIn('Pełny opis wydarzenia', details['description'])

    def test_leaf_container_fallback_keeps_lead_and_ticket_links(self):
        base = 'https://ckswiecie.eu/wydarzenia/kalendarz/details/2027-01-10/860-spektakl'
        page = Selector('''<html><body><main>
          <h1>Spektakl komediowy</h1>
          <div class="djev_fulltext"><div><span>Zapraszamy na wyjątkowe przedstawienie. Czeka na Państwa pełna emocji historia, znakomita obsada i niezapomniana scenografia.</span><br>
          <span>Bilety dostępne:</span> <a href="https://biletyna.pl/event/view/id/1">biletyna.pl</a></div></div>
          <h3>10.01.2027</h3><h3>Sala Widowiskowa</h3>
          </main></body></html>''', url=base)
        details = scraper.event_details(page, base)
        self.assertIn('Zapraszamy na wyjątkowe przedstawienie.', details['description'])
        self.assertIn('Bilety dostępne:', details['description'])
        self.assertIn('biletyna.pl', details['description'])
        self.assertIn('10.01.2027', details['description'])

    def test_upcoming_uses_end_date_and_warsaw_boundary(self):
        today = '2026-12-15'
        self.assertTrue(scraper.is_upcoming({'startDate': '2026-12-14', 'endDate': '2026-12-19'}, today))
        self.assertTrue(scraper.is_upcoming({'startDate': '2026-12-15'}, today))
        self.assertFalse(scraper.is_upcoming({'startDate': '2026-12-14'}, today))

    def test_ical_rss(self):
        ics = b'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:123\r\nDTSTART;VALUE=DATE:20270410\r\nDTEND;VALUE=DATE:20270412\r\nSUMMARY:Festiwal\r\nURL:https://owidz.pl/wydarzenia/festiwal/\r\nEND:VEVENT\r\nEND:VCALENDAR'
        result = scraper.parse_ical(ics, self.by_id['owidz'])
        self.assertEqual((result[0]['startDate'], result[0]['endDate']), ('2027-04-10', '2027-04-11'))
        rss = b'<rss><channel><item><title>Koncert</title><link>https://mok.pelplin.pl/koncert/</link><guid>abc</guid></item></channel></rss>'
        self.assertEqual(scraper.parse_rss(rss, self.by_id['mok-pelplin'])[0]['candidateId'], 'mok-pelplin:abc')

    def test_source_run_uses_scrapling_robots_and_review(self):
        source = self.by_id['csir-swiecie']
        urls = []
        def fetch(url, **kwargs):
            urls.append(url)
            self.assertFalse(kwargs['follow_redirects'])
            self.assertFalse(kwargs['stealthy_headers'])
            if url.endswith('/robots.txt'): body = b'User-agent: *\nDisallow: /private\n'
            elif url == source['url']: body = b'<a href="/wydarzenie/test/">Spotkanie</a>'
            elif url.endswith('/wydarzenie/test/'): body = b'<main><h1>Spotkanie</h1><p>Opis</p><time datetime="2026-10-23T08:00">23.10</time></main>'
            else: self.fail('unexpected request: ' + url)
            return SimpleNamespace(status=200, headers={}, body=body)
        with tempfile.TemporaryDirectory() as tmp, patch.object(scraper.Fetcher, 'get', side_effect=fetch), patch.object(scraper.time, 'sleep'):
            summary, items = scraper.scrape_source(source, Path(tmp) / 'latest.json')
        self.assertEqual(summary['candidateCount'], 1)
        self.assertIsNone(items[0]['startDate'])
        self.assertIn('startDate', items[0]['missing'])
        self.assertEqual(items[0]['reviewStatus'], 'pending')
        self.assertEqual(len(urls), 3)

    def test_redirects_and_robots_do_not_escape_origin(self):
        source = self.by_id['ck-swiecie']
        client = scraper.SourceClient(source)
        client.robots = scraper.Protego.parse('User-agent: *\nDisallow: /private\n')
        with self.assertRaisesRegex(ValueError, 'robots'):
            client.get('https://ckswiecie.eu/private')
        fake = SimpleNamespace(status=302, headers={'location': 'https://example.com/'}, body=b'')
        with patch.object(scraper.Fetcher, 'get', return_value=fake), patch.object(scraper.time, 'sleep'):
            with self.assertRaisesRegex(ValueError, 'poza'):
                client.get(source['url'])
        self.assertIsNone(scraper.source_for_event({'sourceUrl': 'https://ckswiecie.eu.evil.test/wydarzenie/x'}, self.sources))
        self.assertEqual(scraper.source_for_event({'sourceUrl': 'https://mok.pelplin.pl/wydarzenie-334-orszak_trzech_kroli_2027-szczegoly-10164.html'}, self.sources)['id'], 'mok-pelplin')
        self.assertEqual(scraper.source_for_event({'sourceUrl': 'https://mok.pelplin.pl/aktualnosc-344-35_final_wosp_gramy_razem_w_pelplinie.html'}, self.sources)['id'], 'mok-pelplin')

if __name__ == '__main__':
    unittest.main()
