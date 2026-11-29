import { getServerConfig } from '../../config/env';
import type { AdapterFetchResult } from '../common/types';

// Ceneo Partner Program & XML Feed Adapter
// Remains strictly in PENDING_AUTHORIZATION until partner credentials are supplied.
export async function fetchCeneoPartnerFeed(options: {
  allowDemoSandbox?: boolean;
  feedUrl?: string;
} = {}): Promise<AdapterFetchResult> {
  const cfg = getServerConfig();

  if (!cfg.ceneoApiKey || !cfg.ceneoPartnerId) {
    if (!options.allowDemoSandbox) {
      return {
        adapterSlug: 'ceneo',
        mode: 'PENDING_AUTHORIZATION',
        rawContent: '',
        format: 'XML',
        message:
          'Integracja Ceneo Partner API wymaga autoryzacji: uzupełnij CENEO_PARTNER_API_KEY oraz CENEO_PARTNER_ID po akceptacji w Programie Partnerskim.'
      };
    }

    const demoCeneoXml = `<?xml version="1.0" encoding="utf-8"?>
<offers xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" version="1">
  <o id="str-fotokadr-5666C028AA" url="https://fotokadr.demo.priceradar.pl/p/canon-eos-r6-mark-ii-body" aff_url="https://fotokadr.demo.priceradar.pl/p/canon-eos-r6-mark-ii-body?utm_source=priceradar_pl&amp;aff_net=ceneo_demo" price="8899.00" avail="1" stock="6">
    <cat><![CDATA[Fotografia]]></cat>
    <name><![CDATA[Aparat bezlusterkowy Canon EOS R6 Mark II Body [DEMO CENEO XML]]]></name>
    <imgs><main url="/images/products/mirrorless-camera.jpg"/></imgs>
    <attrs>
      <a name="Producent"><![CDATA[Canon]]></a>
      <a name="Kod_producenta"><![CDATA[5666C028AA]]></a>
      <a name="EAN"><![CDATA[4549292200515]]></a>
      <a name="Koszt_dostawy"><![CDATA[0.00]]></a>
    </attrs>
  </o>
</offers>`;

    return {
      adapterSlug: 'ceneo',
      mode: 'DEMO_SANDBOX',
      rawContent: demoCeneoXml,
      format: 'XML',
      message: 'Przetworzono przykładowy arkusz XML zgodny ze specyfikacją Ceneo [DEMO].'
    };
  }

  if (!options.feedUrl) {
    throw new Error('Brak skonfigurowanego adresu feedu XML partnera Ceneo.');
  }

  const res = await fetch(options.feedUrl, {
    headers: {
      Authorization: `Bearer ${cfg.ceneoApiKey}`,
      'X-Partner-Id': cfg.ceneoPartnerId
    },
    signal: AbortSignal.timeout(15_000)
  });

  if (!res.ok) {
    throw new Error(`Błąd Ceneo Partner API HTTP ${res.status}`);
  }

  return {
    adapterSlug: 'ceneo',
    mode: 'LIVE_API',
    rawContent: await res.text(),
    format: 'XML',
    message: 'Pobrano dane z Ceneo Partner API.'
  };
}
