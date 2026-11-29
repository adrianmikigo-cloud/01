import { getServerConfig } from '../../config/env';
import type { AdapterFetchResult } from '../common/types';

// Official Awin Publisher API v1 & Product Datafeed Adapter
// Docs reference: https://wiki.awin.com/index.php/Publisher_API
export async function fetchAwinProductFeed(options: {
  allowDemoSandbox?: boolean;
  feedUrl?: string;
} = {}): Promise<AdapterFetchResult> {
  const cfg = getServerConfig();

  if (!cfg.awinToken || !cfg.awinPublisherId) {
    if (!options.allowDemoSandbox) {
      return {
        adapterSlug: 'awin',
        mode: 'PENDING_AUTHORIZATION',
        rawContent: '',
        format: 'XML',
        message:
          'Integracja Awin oczekuje na autoryzację: uzupełnij AWIN_API_TOKEN oraz AWIN_PUBLISHER_ID w .env.local.'
      };
    }

    // Explicit [DEMO] sandbox XML in official Awin <datafeed><prod> structure
    const demoXml = `<?xml version="1.0" encoding="UTF-8"?>
<datafeed>
  <prod id="str-elektropuls-SM-S931BZKDEUE" currency="PLN">
    <text><name>Samsung Galaxy S25 5G 12/256GB Navy Titanium [DEMO AWIN]</name></text>
    <brand><brand_name>Samsung</brand_name></brand>
    <ean>8806095851234</ean>
    <mpn>SM-S931BZKDEUE</mpn>
    <cat><aw_cat>Electronics &gt; Phones &gt; Smartphones</aw_cat></cat>
    <price><buynow>3629.00</buynow><delivery>0.00</delivery></price>
    <in_stock>1</in_stock>
    <uri>
      <mLink>https://elektropuls.demo.priceradar.pl/p/samsung-galaxy-s25-256gb</mLink>
      <awTrack>https://elektropuls.demo.priceradar.pl/p/samsung-galaxy-s25-256gb?utm_source=priceradar_pl&amp;aff_net=awin_demo</awTrack>
      <mImage>/images/products/smartphone-s25.jpg</mImage>
    </uri>
  </prod>
  <prod id="str-elektropuls-WH1000XM5L.CE7" currency="PLN">
    <text><name>Słuchawki bezprzewodowe Sony WH-1000XM5 ANC Midnight Blue [DEMO AWIN]</name></text>
    <brand><brand_name>Sony</brand_name></brand>
    <ean>4548736143036</ean>
    <mpn>WH1000XM5L.CE7</mpn>
    <cat><aw_cat>Audio &gt; Słuchawki bezprzewodowe ANC</aw_cat></cat>
    <price><buynow>1169.00</buynow><delivery>0.00</delivery></price>
    <in_stock>1</in_stock>
    <uri>
      <mLink>https://elektropuls.demo.priceradar.pl/p/sony-wh-1000xm5-anc-midnight-blue</mLink>
      <awTrack>https://elektropuls.demo.priceradar.pl/p/sony-wh-1000xm5-anc-midnight-blue?utm_source=priceradar_pl&amp;aff_net=awin_demo</awTrack>
      <mImage>/images/products/headphones-anc.jpg</mImage>
    </uri>
  </prod>
</datafeed>`;

    return {
      adapterSlug: 'awin',
      mode: 'DEMO_SANDBOX',
      rawContent: demoXml,
      format: 'XML',
      message: 'Pobrano testowy feed XML Awin w trybie demonstracyjnym [DEMO].'
    };
  }

  const endpoint =
    options.feedUrl ||
    `https://productdata.awin.com/datafeed/download/apikey/${encodeURIComponent(cfg.awinToken)}/language/pl/format/xml`;

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${cfg.awinToken}` },
    signal: AbortSignal.timeout(15_000)
  });

  if (!response.ok) {
    throw new Error(`Błąd odpowiedzi Awin Datafeed HTTP ${response.status}`);
  }

  return {
    adapterSlug: 'awin',
    mode: 'LIVE_API',
    rawContent: await response.text(),
    format: 'XML',
    message: 'Pobrano produkcyjny feed z sieci Awin.'
  };
}
