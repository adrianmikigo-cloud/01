import { getServerConfig } from '../../config/env';
import type { AdapterFetchResult } from '../common/types';

// Official webePartners Polish Affiliate Feed Adapter (CSV / Polish XML schema)
export async function fetchWebePartnersFeed(options: {
  allowDemoSandbox?: boolean;
  feedUrl?: string;
} = {}): Promise<AdapterFetchResult> {
  const cfg = getServerConfig();

  if (!cfg.webepartnersKey) {
    if (!options.allowDemoSandbox) {
      return {
        adapterSlug: 'webepartners',
        mode: 'PENDING_AUTHORIZATION',
        rawContent: '',
        format: 'CSV',
        message:
          'Integracja webePartners oczekuje na autoryzację: wprowadź WEBEPARTNERS_API_KEY w pliku .env.local.'
      };
    }

    const demoCsv = [
      'id;title;brand;model;ean;mpn;category;price;shipping_price;currency;availability;product_url;affiliate_url;image_url',
      'str-technova-SM-S931BZKDEUE;"Samsung Galaxy S25 5G 12/256GB Navy [DEMO WEBE]";Samsung;SM-S931B/DS;8806095851234;SM-S931BZKDEUE;"Telefony i Akcesoria / Smartfony 5G";3619.00;0.00;PLN;"Wysyłka w 24h";https://technova24.demo.priceradar.pl/p/samsung-galaxy-s25-256gb;https://technova24.demo.priceradar.pl/p/samsung-galaxy-s25-256gb?utm_source=priceradar_pl&aff_net=webe_demo;/images/products/smartphone-s25.jpg',
      'str-technova-MW2U3ZE/A;"Apple MacBook Pro 14 M4 16GB/512GB [DEMO WEBE]";Apple;MW2U3ZE/A;0195949824112;MW2U3ZE/A;"Komputery > Laptopy i Ultrabooki";7879.00;0.00;PLN;"Dostępny";https://technova24.demo.priceradar.pl/p/apple-macbook-pro-14-m4-16gb-512gb;https://technova24.demo.priceradar.pl/p/apple-macbook-pro-14-m4-16gb-512gb?utm_source=priceradar_pl&aff_net=webe_demo;/images/products/laptop-pro-14.jpg'
    ].join('\n');

    return {
      adapterSlug: 'webepartners',
      mode: 'DEMO_SANDBOX',
      rawContent: demoCsv,
      format: 'CSV',
      message: 'Pobrano testowy cennik CSV webePartners w trybie demonstracyjnym [DEMO].'
    };
  }

  if (!options.feedUrl) {
    throw new Error('Podaj docelowy URL wygenerowanego feedu XML/CSV z panelu webePartners.');
  }

  const res = await fetch(options.feedUrl, {
    headers: { 'X-Api-Key': cfg.webepartnersKey },
    signal: AbortSignal.timeout(15_000)
  });

  if (!res.ok) {
    throw new Error(`Błąd odpowiedzi webePartners HTTP ${res.status}`);
  }

  return {
    adapterSlug: 'webepartners',
    mode: 'LIVE_API',
    rawContent: await res.text(),
    format: options.feedUrl.endsWith('.csv') ? 'CSV' : 'XML',
    message: 'Pobrano feed z sieci webePartners.'
  };
}
