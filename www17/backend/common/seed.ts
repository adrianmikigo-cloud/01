import type { DatabaseClient } from './db';
import { hashPassword } from './auth';

export async function seedInitialDatabase(db: DatabaseClient): Promise<void> {
  const existing = await db.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM categories;');
  if (Number(existing.rows[0]?.cnt || 0) > 0) {
    return;
  }

  // 1. Demo Users (Admin + Customer)
  const adminHash = hashPassword('PriceRadarAdmin!2026', 'a1b2c3d4e5f60718');
  const userHash = hashPassword('DemoKlient!2026', '1122334455667788');

  await db.query(
    `INSERT INTO users (id, email, password_hash, role) VALUES
      ('usr-admin-01', 'admin@priceradar.pl', $1, 'ADMIN'),
      ('usr-demo-01', 'jan.kowalski@demo.pl', $2, 'USER')
     ON CONFLICT (email) DO NOTHING;`,
    [adminHash, userHash]
  );

  // 2. All 17 Root Categories + Subcategories (fetched dynamically by UI — never hardcoded!)
  const rootCategories = [
    ['cat-elektronika', null, 'Elektronika', 'elektronika', 'Smartfony, audio, wearables i nowoczesna elektronika użytkowa.', '/images/products/headphones-anc.jpg', 'Cpu', 'Elektronika — Porównanie cen | PriceRadar.pl', 'Sprawdź najniższe ceny elektroniki użytkowej w polskich sklepach.', 1],
    ['cat-telefony', null, 'Telefony', 'telefony', 'Smartfony 5G, telefony flagowe, tablety i akcesoria mobilne.', '/images/products/smartphone-s25.jpg', 'Smartphone', 'Telefony i Smartfony — Porównywarka cen | PriceRadar.pl', 'Porównaj ceny smartfonów Samsung, Apple i innych marek.', 2],
    ['cat-komputery', null, 'Komputery', 'komputery', 'Laptopy ultramobilne, stacje robocze, monitory i podzespoły.', '/images/products/laptop-pro-14.jpg', 'Laptop', 'Komputery i Laptopy — Porównanie cen | PriceRadar.pl', 'Zestawienie ofert laptopów, monitorów i sprzętu IT.', 3],
    ['cat-rtv', null, 'RTV', 'rtv', 'Telewizory OLED i MiniLED, soundbary oraz sprzęt kina domowego.', '/images/products/oled-tv-65.jpg', 'Tv', 'Sprzęt RTV i Telewizory — PriceRadar.pl', 'Porównuj ceny telewizorów 4K OLED, słuchawek i audio.', 4],
    ['cat-agd', null, 'AGD', 'agd', 'Ekspresy ciśnieniowe, roboty sprzątające LiDAR i wyposażenie kuchni.', '/images/products/espresso-machine.jpg', 'Coffee', 'AGD małe i duże — Porównywarka cen | PriceRadar.pl', 'Sprawdź historię cen ekspresów do kawy i robotów sprzątających.', 5],
    ['cat-dom-ogrod', null, 'Dom i ogród', 'dom-i-ogrod', 'Wyposażenie wnętrz, oświetlenie, ceramika ogrodowa i rośliny.', '/images/products/garden-planter-set.jpg', 'Home', 'Dom i ogród — Porównanie ofert | PriceRadar.pl', 'Meble, oświetlenie i akcesoria ogrodowe w najlepszych cenach.', 6],
    ['cat-motoryzacja', null, 'Motoryzacja', 'motoryzacja', 'Wideorejestratory, prostowniki, elektronika pokładowa i akcesoria.', '/images/products/cordless-drill.jpg', 'Car', 'Motoryzacja — Porównywarka cen | PriceRadar.pl', 'Akcesoria samochodowe i warsztatowe.', 7],
    ['cat-sport', null, 'Sport', 'sport', 'Zegarki multisportowe GPS, pulsometry i sprzęt treningowy.', '/images/products/smartwatch-sport.jpg', 'Activity', 'Sport i turystyka — PriceRadar.pl', 'Zegarki sportowe GPS i akcesoria treningowe.', 8],
    ['cat-moda', null, 'Moda', 'moda', 'Odzież z naturalnej wełny merino, obuwie i dodatki.', '/images/products/merino-sweater.jpg', 'Shirt', 'Moda i odzież — PriceRadar.pl', 'Porównuj oferty odzieży i dodatków.', 9],
    ['cat-zdrowie-uroda', null, 'Zdrowie i uroda', 'zdrowie-i-uroda', 'Dermokosmetyki, pielęgnacja twarzy i urządzenia beauty.', '/images/products/dermocosmetics-serum.jpg', 'Sparkles', 'Zdrowie i uroda — PriceRadar.pl', 'Dermokosmetyki i apteczna pielęgnacja w najniższych cenach.', 10],
    ['cat-dzieci', null, 'Dzieci', 'dzieci', 'Wyprawka, foteliki, monitory oddechu i akcesoria dziecięce.', '/images/products/wooden-blocks-set.jpg', 'Baby', 'Dla dzieci — PriceRadar.pl', 'Bezpieczne produkty dla najmłodszych.', 11],
    ['cat-zabawki', null, 'Zabawki', 'zabawki', 'Klocki konstrukcyjne, zabawki drewniane Montessori i edukacyjne.', '/images/products/wooden-blocks-set.jpg', 'Puzzle', 'Zabawki dla dzieci — PriceRadar.pl', 'Porównaj ceny klocków i zabawek edukacyjnych.', 12],
    ['cat-ksiazki', null, 'Książki', 'ksiazki', 'Literatura techniczna, albumy projektowe, czytniki i e-booki.', '/images/products/laptop-pro-14.jpg', 'BookOpen', 'Książki — Porównywarka cen | PriceRadar.pl', 'Sprawdź ceny książek w polskich księgarniach internetowych.', 13],
    ['cat-gry', null, 'Gry', 'gry', 'Konsole nowej generacji, kontrolery bezprzewodowe i gry pudełkowe.', '/images/products/gaming-console.jpg', 'Gamepad2', 'Gry i Konsole — PriceRadar.pl', 'Najlepsze oferty na konsole i gry wideo.', 14],
    ['cat-fotografia', null, 'Fotografia', 'fotografia', 'Aparaty bezlusterkowe pełnoklatkowe, obiektywy jasne i statywy.', '/images/products/mirrorless-camera.jpg', 'Camera', 'Fotografia cyfrowa — PriceRadar.pl', 'Porównaj ceny aparatów bezlusterkowych i optyki.', 15],
    ['cat-narzedzia', null, 'Narzędzia', 'narzedzia', 'Wkrętarki bezszczotkowe 18V, elektronarzędzia i zestawy warsztatowe.', '/images/products/cordless-drill.jpg', 'Wrench', 'Narzędzia i warsztat — PriceRadar.pl', 'Profesjonalne elektronarzędzia akumulatorowe.', 16],
    ['cat-pozostale', null, 'Pozostałe kategorie', 'pozostale', 'Artykuły biurowe, zoologiczne i specjalistyczne.', '/images/products/garden-planter-set.jpg', 'Grid', 'Pozostałe kategorie — PriceRadar.pl', 'Sprawdź oferty specjalne z pozostałych działów.', 17],
    // Subcategories (CZĘŚĆ 7 hierarchy)
    ['cat-sub-smartfony', 'cat-telefony', 'Smartfony', 'smartfony', 'Flagowe i średniopółkowe smartfony 5G z ekranami AMOLED.', '/images/products/smartphone-s25.jpg', 'Smartphone', 'Smartfony 5G — Porównanie cen | PriceRadar.pl', 'Porównaj aktualne ceny smartfonów po kodzie EAN i pamięci.', 20],
    ['cat-sub-tablety', 'cat-telefony', 'Tablety', 'tablety', 'Tablety multimedialne i graficzne.', '/images/products/laptop-pro-14.jpg', 'Tablet', 'Tablety — PriceRadar.pl', 'Oferty tabletów ze sprawdzonych sklepów.', 21],
    ['cat-sub-telewizory', 'cat-rtv', 'Telewizory', 'telewizory', 'Telewizory 4K OLED, QD-OLED i MiniLED 120/144 Hz.', '/images/products/oled-tv-65.jpg', 'Tv', 'Telewizory OLED i 4K — PriceRadar.pl', 'Sprawdź historię cen telewizorów 55, 65 i 77 cali.', 22],
    ['cat-sub-monitory', 'cat-komputery', 'Monitory', 'monitory', 'Monitory 4K dla grafików i graczy.', '/images/products/laptop-pro-14.jpg', 'Monitor', 'Monitory — PriceRadar.pl', 'Porównywarka cen monitorów.', 23],
    ['cat-sub-sluchawki', 'cat-elektronika', 'Słuchawki', 'sluchawki', 'Słuchawki wokółuszne i dokanałowe z aktywną redukcją hałasu ANC.', '/images/products/headphones-anc.jpg', 'Headphones', 'Słuchawki bezprzewodowe ANC — PriceRadar.pl', 'Porównaj oferty słuchawek bezprzewodowych.', 24],
    ['cat-sub-ekspresy', 'cat-agd', 'Ekspresy do kawy', 'ekspresy-do-kawy', 'Automatyczne i kolbowe ekspresy ciśnieniowe z młynkiem stalowym.', '/images/products/espresso-machine.jpg', 'Coffee', 'Ekspresy do kawy — PriceRadar.pl', 'Najniższe ceny ekspresów ciśnieniowych.', 25],
    ['cat-sub-roboty', 'cat-agd', 'Odkurzacze automatyczne', 'odkurzacze-automatyczne', 'Roboty sprzątające z nawigacją laserową LiDAR i stacją opróżniającą.', '/images/products/robot-vacuum.jpg', 'Bot', 'Roboty sprzątające — PriceRadar.pl', 'Porównaj ceny robotów odkurzających.', 26],
    ['cat-sub-meble', 'cat-dom-ogrod', 'Meble i wyposażenie', 'meble', 'Wyposażenie salonu, ogrodu i tarasu.', '/images/products/garden-planter-set.jpg', 'Armchair', 'Meble i wyposażenie domu — PriceRadar.pl', 'Zestawienie ofert wyposażenia domu.', 27]
  ];

  for (const c of rootCategories) {
    await db.query(
      `INSERT INTO categories (id, parent_id, name, slug, description, image_url, icon_name, seo_title, seo_description, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING;`,
      c
    );
  }

  // Source Category Mappings
  const mappings = [
    ['map-01', 'Electronics > Phones > Smartphones', 'cat-sub-smartfony'],
    ['map-02', 'Telefony i Akcesoria / Smartfony 5G', 'cat-sub-smartfony'],
    ['map-03', 'Komputery > Laptopy i Ultrabooki', 'cat-komputery'],
    ['map-04', 'RTV > Telewizory > OLED 4K', 'cat-sub-telewizory'],
    ['map-05', 'Audio > Słuchawki bezprzewodowe ANC', 'cat-sub-sluchawki'],
    ['map-06', 'AGD Małe > Ekspresy ciśnieniowe', 'cat-sub-ekspresy'],
    ['map-07', 'Dom > Sprzątanie > Roboty LiDAR', 'cat-sub-roboty'],
    ['map-08', 'Warsztat > Elektronarzędzia 18V', 'cat-narzedzia']
  ];
  for (const m of mappings) {
    await db.query(
      `INSERT INTO category_source_mappings (id, source_category, category_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING;`,
      m
    );
  }

  // 3. Brands
  const brands = [
    ['brd-samsung', 'Samsung', 'samsung', 'Południowokoreański producent elektroniki użytkowej, smartfonów Galaxy i ekranów OLED.'],
    ['brd-apple', 'Apple', 'apple', 'Producent komputerów MacBook, smartfonów iPhone oraz ekosystemu iOS/macOS.'],
    ['brd-sony', 'Sony', 'sony', 'Japoński lider sprzętu audio ANC, konsol PlayStation i matryc fotograficznych.'],
    ['brd-lg', 'LG Electronics', 'lg', 'Producent matryc i telewizorów OLED evo oraz sprzętu RTV/AGD.'],
    ['brd-delonghi', 'DeLonghi', 'delonghi', 'Włoski producent ciśnieniowych ekspresów do kawy.'],
    ['brd-roborock', 'Roborock', 'roborock', 'Specjalista autonomicznych robotów sprzątających z nawigacją LiDAR.'],
    ['brd-canon', 'Canon', 'canon', 'Producent pełnoklatkowych aparatów bezlusterkowych EOS R i optyki RF.'],
    ['brd-makita', 'Makita', 'makita', 'Profesjonalne elektronarzędzia akumulatorowe systemu LXT 18V.'],
    ['brd-garmin', 'Garmin', 'garmin', 'Zaawansowane zegarki multisportowe GPS z szafirowym szkłem.'],
    ['brd-laroche', 'La Roche-Posay', 'la-roche-posay', 'Francuskie laboratorium dermokosmetyków aptecznych.'],
    ['brd-nordicwood', 'NordicCraft', 'nordiccraft', 'Drewniane zestawy edukacyjne z certyfikatem FSC oraz tekstylia merino.']
  ];
  for (const b of brands) {
    await db.query(
      `INSERT INTO brands (id, name, slug, description) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING;`,
      b
    );
  }

  // 4. Demo Polish Stores (explicitly flagged is_demo = TRUE)
  const stores = [
    ['str-elektropuls', 'ElektroPuls.pl [DEMO]', 'elektropuls-demo', 'https://elektropuls.demo.priceradar.pl', 4.92],
    ['str-mediastrefa', 'MediaStrefa [DEMO]', 'mediastrefa-demo', 'https://mediastrefa.demo.priceradar.pl', 4.86],
    ['str-technova', 'TechNova24 [DEMO]', 'technova24-demo', 'https://technova24.demo.priceradar.pl', 4.89],
    ['str-domomarket', 'DomoMarket [DEMO]', 'domomarket-demo', 'https://domomarket.demo.priceradar.pl', 4.78],
    ['str-fotokadr', 'FotoKadr Pro [DEMO]', 'fotokadr-demo', 'https://fotokadr.demo.priceradar.pl', 4.95],
    ['str-narzedziownia', 'Narzędziownia24 [DEMO]', 'narzedziownia-demo', 'https://narzedziownia.demo.priceradar.pl', 4.84],
    ['str-dermika', 'Dermika Apteka [DEMO]', 'dermika-demo', 'https://dermika.demo.priceradar.pl', 4.91],
    ['str-sklepgracza', 'StrefaGracza [DEMO]', 'strefagracza-demo', 'https://strefagracza.demo.priceradar.pl', 4.81]
  ];
  for (const s of stores) {
    await db.query(
      `INSERT INTO stores (id, name, slug, website_url, rating, is_demo)
       VALUES ($1, $2, $3, $4, $5, TRUE) ON CONFLICT (id) DO NOTHING;`,
      s
    );
  }

  // 5. Affiliate Networks, Programs & Feed Sources
  await db.query(`
    INSERT INTO affiliate_networks (id, name, slug, website, integration_type, env_key_name, configuration) VALUES
      ('net-awin', 'Awin Polska', 'awin', 'https://www.awin.com/pl', 'REST_AND_DATAFEED', 'AWIN_API_TOKEN', '{"region":"PL","currency":"PLN"}'::jsonb),
      ('net-webe', 'webePartners', 'webepartners', 'https://webepartners.pl', 'XML_CSV_API', 'WEBEPARTNERS_API_KEY', '{"format":"XML"}'::jsonb),
      ('net-ceneo', 'Ceneo Program Partnerski', 'ceneo', 'https://partnerzy.ceneo.pl', 'PARTNER_API_XML', 'CENEO_PARTNER_API_KEY', '{"bidMode":"CPC_CPS"}'::jsonb)
    ON CONFLICT (id) DO NOTHING;
  `);

  const programs = [
    ['prg-01', 'net-awin', 'str-elektropuls', 'AWIN-PL-18420', 'CPS', 3.2],
    ['prg-02', 'net-awin', 'str-mediastrefa', 'AWIN-PL-19105', 'CPS', 2.8],
    ['prg-03', 'net-webe', 'str-technova', 'WEBE-PL-4412', 'CPS', 3.5],
    ['prg-04', 'net-webe', 'str-domomarket', 'WEBE-PL-5190', 'CPS', 4.5],
    ['prg-05', 'net-ceneo', 'str-fotokadr', 'CENEO-PP-901', 'CPC', 1.8],
    ['prg-06', 'net-webe', 'str-narzedziownia', 'WEBE-PL-6204', 'CPS', 4.0],
    ['prg-07', 'net-awin', 'str-dermika', 'AWIN-PL-20411', 'CPS', 6.5],
    ['prg-08', 'net-ceneo', 'str-sklepgracza', 'CENEO-PP-988', 'CPS', 2.4]
  ];
  for (const p of programs) {
    await db.query(
      `INSERT INTO affiliate_programs (id, network_id, store_id, program_identifier, commission_model, commission_rate)
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING;`,
      p
    );
  }

  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO feed_sources (id, store_id, network_id, name, source_type, source_url, format, last_checked_at, last_success_at, status) VALUES
      ('feed-xml-elektro', 'str-elektropuls', 'net-awin', 'ElektroPuls XML Product Feed [DEMO]', 'AFFILIATE_FEED', 'sandbox://awin/elektropuls.xml', 'XML', $1, $1, 'ACTIVE'),
      ('feed-csv-technova', 'str-technova', 'net-webe', 'TechNova24 CSV Cennik [DEMO]', 'AFFILIATE_FEED', 'sandbox://webepartners/technova.csv', 'CSV', $1, $1, 'ACTIVE'),
      ('feed-json-domo', 'str-domomarket', 'net-webe', 'DomoMarket REST JSON [DEMO]', 'DIRECT_SHOP_FEED', 'sandbox://direct/domomarket.json', 'JSON', $1, $1, 'ACTIVE'),
      ('feed-api-ceneo', 'str-fotokadr', 'net-ceneo', 'Ceneo Partner API Adapter', 'PARTNER_API', 'https://api.ceneo.pl/partner/v1', 'REST_API', NULL, NULL, 'PENDING_AUTH')
     ON CONFLICT (id) DO NOTHING;`,
    [nowIso]
  );

  // 6. Products + Identifiers + Multi-Store Offers + 12-Month Price History
  interface SeedProduct {
    id: string;
    name: string;
    slug: string;
    model: string;
    brandId: string;
    categoryId: string;
    imageUrl: string;
    ean: string;
    mpn: string;
    popularity: number;
    searches: number;
    description: string;
    specs: Record<string, string>;
    offers: Array<{
      storeId: string;
      programId: string;
      feedId: string | null;
      price: number;
      prevPrice: number | null;
      shipping: number | null;
      availability: string;
      stockStatus: string;
      hoursAgo: number;
      status: 'ACTIVE' | 'STALE' | 'UNAVAILABLE';
    }>;
  }

  const products: SeedProduct[] = [
    {
      id: 'prd-s25-256',
      name: 'Samsung Galaxy S25 5G 12/256GB Navy Titanium',
      slug: 'samsung-galaxy-s25-256gb',
      model: 'SM-S931B/DS',
      brandId: 'brd-samsung',
      categoryId: 'cat-sub-smartfony',
      imageUrl: '/images/products/smartphone-s25.jpg',
      ean: '8806095851234',
      mpn: 'SM-S931BZKDEUE',
      popularity: 990,
      searches: 4820,
      description:
        'Flagowy smartfon 5G z ekranem Dynamic LTPO AMOLED 2X 6.2" 120 Hz, procesorem 3 nm, potrójnym aparatem z teleobiektywem 3x i aluminiowo-tytanową ramką IP68. Dane cenowe w trybie demonstracyjnym [DEMO].',
      specs: {
        Ekran: '6.2" Dynamic AMOLED 2X, 2340×1080, 1–120 Hz',
        'Pamięć RAM / Wbudowana': '12 GB / 256 GB UFS 4.0',
        Aparaty: '50 MP OIS + 12 MP ultraszeroki + 10 MP teleobiektyw 3x',
        Bateria: '4000 mAh, ładowanie 25W + Qi2',
        Łączność: '5G, Wi-Fi 7, Bluetooth 5.4, NFC, eSIM',
        Odporność: 'IP68, Gorilla Glass Victus 2'
      },
      offers: [
        { storeId: 'str-technova', programId: 'prg-03', feedId: 'feed-csv-technova', price: 3649.0, prevPrice: 3999.0, shipping: 0.0, availability: 'Wysyłka w 24h', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 3689.0, prevPrice: 3899.0, shipping: 0.0, availability: 'Dostępny od ręki', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-mediastrefa', programId: 'prg-02', feedId: 'feed-xml-elektro', price: 3749.0, prevPrice: 3999.0, shipping: 14.99, availability: 'W magazynie (3–5 szt.)', stockStatus: 'LOW_STOCK', hoursAgo: 8, status: 'ACTIVE' },
        // Stale >30h offer to demonstrate CZĘŚĆ 12 Price Freshness protection (never shown as current lowest!)
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 3599.0, prevPrice: 3799.0, shipping: 19.9, availability: 'Oczekuje na odświeżenie feedu', stockStatus: 'AVAILABLE', hoursAgo: 34, status: 'STALE' }
      ]
    },
    {
      id: 'prd-macbook-m4',
      name: 'Apple MacBook Pro 14 M4 16GB/512GB Gwiezdna Czerń',
      slug: 'apple-macbook-pro-14-m4-16gb-512gb',
      model: 'MW2U3ZE/A',
      brandId: 'brd-apple',
      categoryId: 'cat-komputery',
      imageUrl: '/images/products/laptop-pro-14.jpg',
      ean: '0195949824112',
      mpn: 'MW2U3ZE/A',
      popularity: 945,
      searches: 3910,
      description:
        'Profesjonalny laptop 14.2" Liquid Retina XDR ProMotion 120 Hz z układem Apple M4, 16 GB zunifikowanej pamięci RAM, dyskiem SSD 512 GB i czasem pracy do 24 godzin [DEMO].',
      specs: {
        Procesor: 'Apple M4 (10 rdzeni CPU, 10 rdzeni GPU)',
        Ekran: '14.2" Liquid Retina XDR Mini-LED 3024×1964 120 Hz',
        Pamięć: '16 GB RAM / 512 GB NVMe SSD',
        Złącza: '3× Thunderbolt 4, HDMI 2.1, czytnik SDXC, MagSafe 3',
        Masa: '1.55 kg'
      },
      offers: [
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 7899.0, prevPrice: 8499.0, shipping: 0.0, availability: 'Wysyłka dzisiaj', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-technova', programId: 'prg-03', feedId: 'feed-csv-technova', price: 7949.0, prevPrice: 8499.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' },
        { storeId: 'str-mediastrefa', programId: 'prg-02', feedId: null, price: 8199.0, prevPrice: 8499.0, shipping: 0.0, availability: 'Dostępny w salonach i online', stockStatus: 'AVAILABLE', hoursAgo: 4, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-lg-oled-c4-65',
      name: 'Telewizor LG OLED65C45LA 65" 4K 144Hz Dolby Vision',
      slug: 'lg-oled65c45la-65-cali-4k',
      model: 'OLED65C45LA',
      brandId: 'brd-lg',
      categoryId: 'cat-sub-telewizory',
      imageUrl: '/images/products/oled-tv-65.jpg',
      ean: '8806096011423',
      mpn: 'OLED65C45LA.AEU',
      popularity: 920,
      searches: 3420,
      description:
        'Telewizor 65" OLED evo 4K z procesorem α9 AI Gen7, odświeżaniem do 144 Hz VRR G-Sync/FreeSync, 4 portami HDMI 2.1 i perfekcyjną czernią [DEMO].',
      specs: {
        Przekątna: '65 cali (164 cm), 4K UHD 3840×2160',
        Matryca: 'OLED evo 120 Hz / 144 Hz VRR',
        HDR: 'Dolby Vision, HDR10, HLG',
        Złącza: '4× HDMI 2.1 (48 Gbps), 3× USB, Wi-Fi 6'
      },
      offers: [
        { storeId: 'str-mediastrefa', programId: 'prg-02', feedId: 'feed-xml-elektro', price: 6199.0, prevPrice: 7299.0, shipping: 0.0, availability: 'Dostawa wniesieniem 48h', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 6249.0, prevPrice: 6999.0, shipping: 49.0, availability: 'W magazynie', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' },
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 6390.0, prevPrice: 7199.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 5, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-sony-xm5',
      name: 'Słuchawki bezprzewodowe Sony WH-1000XM5 ANC Midnight Blue',
      slug: 'sony-wh-1000xm5-anc-midnight-blue',
      model: 'WH-1000XM5L',
      brandId: 'brd-sony',
      categoryId: 'cat-sub-sluchawki',
      imageUrl: '/images/products/headphones-anc.jpg',
      ean: '4548736143036',
      mpn: 'WH1000XM5L.CE7',
      popularity: 905,
      searches: 3180,
      description:
        'Referencyjne słuchawki wokółuszne z 8-mikrofonowym układem aktywnej redukcji hałasu ANC, kodekiem LDAC Hi-Res Audio, Multipoint Bluetooth i 30 h pracy na baterii [DEMO].',
      specs: {
        Typ: 'Wokółuszne zamknięte Bluetooth 5.2 + ANC',
        Kodeki: 'LDAC, AAC, SBC',
        'Czas pracy': 'do 30 h z ANC (3 min ładowania = 3 h odsłuchu)',
        Masa: '250 g'
      },
      offers: [
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 1189.0, prevPrice: 1499.0, shipping: 0.0, availability: 'Wysyłka natychmiast', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-technova', programId: 'prg-03', feedId: 'feed-csv-technova', price: 1199.0, prevPrice: 1399.0, shipping: 9.99, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-sklepgracza', programId: 'prg-08', feedId: null, price: 1249.0, prevPrice: 1449.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 4, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-delonghi-eletta',
      name: 'Ekspres ciśnieniowy DeLonghi Eletta Explore ECAM450.65.S',
      slug: 'delonghi-eletta-explore-ecam450-65-s',
      model: 'ECAM450.65.S',
      brandId: 'brd-delonghi',
      categoryId: 'cat-sub-ekspresy',
      imageUrl: '/images/products/espresso-machine.jpg',
      ean: '8004399023383',
      mpn: '0132217071',
      popularity: 880,
      searches: 2740,
      description:
        'Automatyczny ekspres ciśnieniowy 19 bar z systemami LatteCrema Hot & Cool oraz technologią Cold Extraction do przygotowywania Cold Brew w mniej niż 3 minuty [DEMO].',
      specs: {
        Ciśnienie: '19 bar, stalowy młynek żarnowy (13 stopni)',
        Systemy: 'LatteCrema Hot, LatteCrema Cool, Cold Extraction',
        Liczba_napojow: 'Ponad 50 przepisów gorących i mrożonych',
        Ekran: 'Dotykowy TFT 3.5" + aplikacja Coffee Link'
      },
      offers: [
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 3299.0, prevPrice: 3899.0, shipping: 0.0, availability: 'W magazynie — darmowy kurier', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-mediastrefa', programId: 'prg-02', feedId: 'feed-xml-elektro', price: 3349.0, prevPrice: 3799.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' },
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 3399.0, prevPrice: 3899.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 5, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-roborock-qrevo',
      name: 'Robot sprzątający Roborock Qrevo S Biały ze stacją dokującą',
      slug: 'roborock-qrevo-s-bialy',
      model: 'Qrevo S White',
      brandId: 'brd-roborock',
      categoryId: 'cat-sub-roboty',
      imageUrl: '/images/products/robot-vacuum.jpg',
      ean: '6970995789126',
      mpn: 'RR-QREVOS-WHT',
      popularity: 865,
      searches: 2510,
      description:
        'Robot odkurzająco-mopujący o mocy ssania 7000 Pa z obrotowymi padami mopującymi, nawigacją PreciSense LiDAR i wielofunkcyjną stacją myjącą oraz suszącą mopy ciepłym powietrzem [DEMO].',
      specs: {
        'Moc ssania': '7000 Pa HyperForce',
        Nawigacja: 'PreciSense LiDAR + Reactive Tech omijanie przeszkód',
        Stacja: 'Automatyczne opróżnianie kurzu, mycie i suszenie mopów 45°C',
        Bateria: '5200 mAh (do 180 min pracy)'
      },
      offers: [
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 2299.0, prevPrice: 2899.0, shipping: 0.0, availability: 'Wysyłka w 24h', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-technova', programId: 'prg-03', feedId: 'feed-csv-technova', price: 2349.0, prevPrice: 2799.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 4, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-canon-r6-ii',
      name: 'Aparat bezlusterkowy Canon EOS R6 Mark II Body',
      slug: 'canon-eos-r6-mark-ii-body',
      model: 'EOS R6 Mark II',
      brandId: 'brd-canon',
      categoryId: 'cat-fotografia',
      imageUrl: '/images/products/mirrorless-camera.jpg',
      ean: '4549292200515',
      mpn: '5666C028AA',
      popularity: 830,
      searches: 1920,
      description:
        'Pełnoklatkowy aparat bezlusterkowy 24.2 MP CMOS ze stabilizacją matrycy IBIS do 8 EV, serią zdjęć 40 kl./s i zapisem wideo 4K 60p z nadpróbkowaniem 6K [DEMO].',
      specs: {
        Matryca: 'Pełna klatka CMOS 24.2 MP + DIGIC X',
        Autofokus: 'Dual Pixel CMOS AF II ze śledzeniem oka/obiektów',
        Stabilizacja: '5-osiowa IBIS do 8 stopni EV',
        Wideo: '4K 60p 10-bit Canon Log 3 bez cropa'
      },
      offers: [
        { storeId: 'str-fotokadr', programId: 'prg-05', feedId: null, price: 8999.0, prevPrice: 9899.0, shipping: 0.0, availability: 'Polska dystrybucja — od ręki', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 9149.0, prevPrice: 9799.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-makita-ddhp486',
      name: 'Wiertarko-wkrętarka udarowa Makita DHP486RTJ 18V LXT 2×5.0Ah',
      slug: 'makita-dhp486rtj-18v-2x5ah',
      model: 'DHP486RTJ',
      brandId: 'brd-makita',
      categoryId: 'cat-narzedzia',
      imageUrl: '/images/products/cordless-drill.jpg',
      ean: '0088381739849',
      mpn: 'DHP486RTJ',
      popularity: 810,
      searches: 1740,
      description:
        'Bezszczotkowa wiertarko-wkrętarka udarowa 18V LXT o momencie obrotowym 130 Nm w walizce MAKPAC z dwoma akumulatorami 5.0 Ah i szybką ładowarką DC18RC [DEMO].',
      specs: {
        Napięcie: '18 V LXT (silnik bezszczotkowy BLDC)',
        'Maks. moment obrotowy': '130 Nm (twardy) / 65 Nm (miękki)',
        Zestaw: '2× akumulator BL1850B 5.0Ah + ładowarka DC18RC + MAKPAC'
      },
      offers: [
        { storeId: 'str-narzedziownia', programId: 'prg-06', feedId: null, price: 1589.0, prevPrice: 1799.0, shipping: 0.0, availability: 'Wysyłka dzisiaj', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 1629.0, prevPrice: 1799.0, shipping: 15.99, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 4, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-garmin-fenix8',
      name: 'Zegarek sportowy Garmin Fenix 8 47mm AMOLED Sapphire Titanium',
      slug: 'garmin-fenix-8-47mm-amoled-sapphire',
      model: '010-02904-11',
      brandId: 'brd-garmin',
      categoryId: 'cat-sport',
      imageUrl: '/images/products/smartwatch-sport.jpg',
      ean: '0753759338411',
      mpn: '010-02904-11',
      popularity: 875,
      searches: 2630,
      description:
        'Multisportowy zegarek GPS z ekranem AMOLED 1.4", szafirową soczewką, tytanowym bezelem, wbudowaną latarką LED, mapami TopoActive i funkcjami nurkowymi do 40 m [DEMO].',
      specs: {
        Koperta: '47 mm polimer wzmacniany włóknem + tytanowy bezel',
        Szkło: 'Szafirowe odporne na zarysowania',
        Bateria: 'do 16 dni w trybie smartwatcha, wielopasmowy GPS SatIQ',
        Funkcje: 'Latarka LED, mikrofon/głośnik, EKG/HRV, mapy offline'
      },
      offers: [
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 4199.0, prevPrice: 4699.0, shipping: 0.0, availability: 'Dostępny od ręki', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-technova', programId: 'prg-03', feedId: 'feed-csv-technova', price: 4249.0, prevPrice: 4699.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-ps5-slim',
      name: 'Konsola Sony PlayStation 5 Slim 1TB Digital + Kontroler DualSense',
      slug: 'sony-playstation-5-slim-1tb-digital',
      model: 'CFI-2016B',
      brandId: 'brd-sony',
      categoryId: 'cat-gry',
      imageUrl: '/images/products/gaming-console.jpg',
      ean: '0711719577492',
      mpn: 'CFI-2016B01Y',
      popularity: 910,
      searches: 3560,
      description:
        'Smukła edycja konsoli PlayStation 5 z ultraszybkim dyskiem SSD 1 TB, dźwiękiem Tempest 3D AudioTech oraz haptycznym kontrolerem DualSense [DEMO].',
      specs: {
        Dysk: '1 TB Custom NVMe SSD',
        Obraz: '4K 120 Hz, HDMI 2.1 VRR, Ray Tracing',
        Kontroler: 'DualSense z adaptacyjnymi efektami Trigger'
      },
      offers: [
        { storeId: 'str-sklepgracza', programId: 'prg-08', feedId: null, price: 1849.0, prevPrice: 2149.0, shipping: 0.0, availability: 'Wysyłka w 24h', stockStatus: 'AVAILABLE', hoursAgo: 1, status: 'ACTIVE' },
        { storeId: 'str-mediastrefa', programId: 'prg-02', feedId: 'feed-xml-elektro', price: 1889.0, prevPrice: 2099.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-elektropuls', programId: 'prg-01', feedId: 'feed-xml-elektro', price: 1899.0, prevPrice: 2149.0, shipping: 12.99, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 3, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-laroche-hyalu',
      name: 'La Roche-Posay Hyalu B5 Skoncentrowane Serum Przeciwzmarszczkowe 30 ml',
      slug: 'la-roche-posay-hyalu-b5-serum-30ml',
      model: 'Hyalu B5 30ml',
      brandId: 'brd-laroche',
      categoryId: 'cat-zdrowie-uroda',
      imageUrl: '/images/products/dermocosmetics-serum.jpg',
      ean: '3337875583626',
      mpn: 'MB080100',
      popularity: 790,
      searches: 1620,
      description:
        'Regenerujące serum dermokosmetyczne z dwiema postaciami kwasu hialuronowego, witaminą B5 i madekasozydem [DEMO].',
      specs: {
        Pojemność: '30 ml (butelka z pipetą)',
        Składniki: 'Dwa rodzaje kwasu hialuronowego + Witamina B5 + Madekasozyd',
        Przeznaczenie: 'Skóra wrażliwa, odwodniona, wymagająca regeneracji'
      },
      offers: [
        { storeId: 'str-dermika', programId: 'prg-07', feedId: null, price: 114.9, prevPrice: 154.9, shipping: 9.9, availability: 'Dostępny w aptece wysyłkowej', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' },
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 121.0, prevPrice: 149.0, shipping: 0.0, availability: 'Dostępny', stockStatus: 'AVAILABLE', hoursAgo: 4, status: 'ACTIVE' }
      ]
    },
    {
      id: 'prd-nordic-blocks',
      name: 'Zestaw drewnianych klocków architektonicznych Montessori 120 el. Buk FSC',
      slug: 'klocki-drewniane-montessori-120-fsc',
      model: 'NC-MONT-120',
      brandId: 'brd-nordicwood',
      categoryId: 'cat-zabawki',
      imageUrl: '/images/products/wooden-blocks-set.jpg',
      ean: '5904123880129',
      mpn: 'NC-MONT-120',
      popularity: 740,
      searches: 1180,
      description:
        'Naturalne klocki z litego drewna bukowego z certyfikatem FSC, szlifowane ręcznie i zabezpieczone olejem roślinnym bezpiecznym dla dzieci 2+ [DEMO].',
      specs: {
        Materiał: '100% lite drewno bukowe FSC',
        Liczba_elementow: '120 elementów + bawełniany worek',
        Wiek: '2+ lat (norma EN-71)'
      },
      offers: [
        { storeId: 'str-domomarket', programId: 'prg-04', feedId: 'feed-json-domo', price: 169.0, prevPrice: 219.0, shipping: 0.0, availability: 'Wysyłka 24h', stockStatus: 'AVAILABLE', hoursAgo: 2, status: 'ACTIVE' }
      ]
    }
  ];

  const nowMs = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  // Historical checkpoints across 12 months (360d, 270d, 180d, 120d, 75d, 45d, 21d, 10d, 4d, 0d)
  const historyOffsetsDays = [350, 260, 175, 110, 70, 42, 20, 9, 4, 0];

  let offerCounter = 1;
  let historyCounter = 1;

  for (const p of products) {
    await db.query(
      `INSERT INTO products (id, name, slug, model, brand_id, description, category_id, image_url, specifications, is_demo, popularity_score, search_count, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, TRUE, $10, $11, 'ACTIVE')
       ON CONFLICT (id) DO NOTHING;`,
      [
        p.id,
        p.name,
        p.slug,
        p.model,
        p.brandId,
        p.description,
        p.categoryId,
        p.imageUrl,
        JSON.stringify(p.specs),
        p.popularity,
        p.searches
      ]
    );

    await db.query(
      `INSERT INTO product_identifiers (id, product_id, identifier_type, identifier_value) VALUES
        ($1, $2, 'EAN', $3),
        ($4, $2, 'MPN', $5)
       ON CONFLICT DO NOTHING;`,
      [`id-ean-${p.id}`, p.id, p.ean, `id-mpn-${p.id}`, p.mpn]
    );

    for (const o of p.offers) {
      const offerId = `off-${String(offerCounter).padStart(3, '0')}`;
      offerCounter += 1;

      const updatedIso = new Date(nowMs - o.hoursAgo * 3600 * 1000).toISOString();
      const storeRow = stores.find((s) => s[0] === o.storeId)!;
      const storeBaseUrl = storeRow[3] as string;
      const productUrl = `${storeBaseUrl}/p/${p.slug}`;
      const affiliateUrl = `${storeBaseUrl}/p/${p.slug}?utm_source=priceradar_pl&utm_medium=affiliate&aff_prog=${o.programId}`;

      await db.query(
        `INSERT INTO offers (
          id, product_id, store_id, affiliate_program_id, feed_source_id, external_product_id,
          product_url, affiliate_url, price, previous_price, currency, shipping_price,
          availability, stock_status, match_method, match_confidence, fetched_at, last_seen_at, last_updated_at, status
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, 'PLN', $11,
          $12, $13, 'EAN', 1.000, $14, $14, $14, $15
        ) ON CONFLICT DO NOTHING;`,
        [
          offerId,
          p.id,
          o.storeId,
          o.programId,
          o.feedId,
          `${o.storeId}-${p.mpn}`,
          productUrl,
          affiliateUrl,
          o.price,
          o.prevPrice,
          o.shipping,
          o.availability,
          o.stockStatus,
          updatedIso,
          o.status
        ]
      );

      // Seed authentic, deterministic PRICE_HISTORY rows across 12 months
      const baseHigh = o.prevPrice || Math.round(o.price * 1.12);
      for (let idx = 0; idx < historyOffsetsDays.length; idx += 1) {
        const daysAgo = historyOffsetsDays[idx];
        const recordedIso = new Date(nowMs - daysAgo * dayMs).toISOString();
        const progress = idx / (historyOffsetsDays.length - 1);
        const seasonalWave = Math.sin(idx * 1.3 + offerCounter) * (o.price * 0.022);
        const pointPrice =
          daysAgo === 0
            ? o.price
            : Math.round((baseHigh - (baseHigh - o.price) * progress + seasonalWave) * 100) / 100;

        await db.query(
          `INSERT INTO price_history (id, offer_id, price, shipping_price, currency, recorded_at)
           VALUES ($1, $2, $3, $4, 'PLN', $5) ON CONFLICT DO NOTHING;`,
          [`ph-${String(historyCounter).padStart(4, '0')}`, offerId, pointPrice, o.shipping, recordedIso]
        );
        historyCounter += 1;
      }
    }
  }

  // 7. Seed 2 low-confidence items into product_match_queue for Admin manual verification (CZĘŚĆ 9 & 14)
  await db.query(`
    INSERT INTO product_match_queue (
      id, store_id, external_product_id, raw_title, raw_brand, raw_ean, raw_mpn, raw_price,
      suggested_product_id, match_method, confidence, payload, status
    ) VALUES
      (
        'mq-01', 'str-mediastrefa', 'MS-S25-256-BUNDLE',
        'Smartfon Samsung S25 5G 256GB Navy + Etui Silicone Case [Zestaw DEMO]',
        'Samsung', NULL, NULL, 3799.00,
        'prd-s25-256', 'TEXT_SUGGESTION', 0.680,
        '{"note":"Wykryto słowo Zestaw/Bundle — wymaga ręcznej decyzji administratora (zakaz auto-łączenia zestawów z gołym modelem)."}'::jsonb,
        'PENDING'
      ),
      (
        'mq-02', 'str-sklepgracza', 'SG-XM5-OUTLET',
        'Sony WH-1000XM5 Niebieskie (Zwrot 14-dniowy / Outlet) [DEMO]',
        'Sony', '4548736143036', 'WH1000XM5L.CE7', 999.00,
        'prd-sony-xm5', 'CONDITION_MISMATCH_GUARD', 0.720,
        '{"condition":"USED","note":"Zgodny EAN, ale produkt oznaczony jako Outlet/Używany — skierowano do weryfikacji."}'::jsonb,
        'PENDING'
      )
    ON CONFLICT (id) DO NOTHING;
  `);

  // 8. Seed initial FeedImport log so Dashboard shows real import history
  await db.query(
    `INSERT INTO feed_imports (
      id, feed_source_id, started_at, finished_at, imported_count, updated_count, skipped_count, error_count, status, error_log
    ) VALUES (
      'imp-seed-01', 'feed-xml-elektro', $1, $1, 8, 8, 0, 0, 'SUCCESS', NULL
    ) ON CONFLICT (id) DO NOTHING;`,
    [nowIso]
  );

  // 9. Seed verified [DEMO] product reviews
  await db.query(`
    INSERT INTO product_reviews (id, product_id, author_name, rating, comment) VALUES
      ('rev-01', 'prd-s25-256', 'Marek W. [DEMO]', 5, 'Świetny kompaktowy flagowiec z ekranem 120 Hz. Dzięki wykresowi historii cen na PriceRadar poczekałem na spadek poniżej 3700 zł.'),
      ('rev-02', 'prd-s25-256', 'Katarzyna N. [DEMO]', 5, 'Bateria spokojnie wytrzymuje cały dzień intensywnej pracy, a czytnik ultradźwiękowy działa błyskawicznie.'),
      ('rev-03', 'prd-macbook-m4', 'Tomasz K. [DEMO]', 5, 'Bezszelestna praca przy kompilacji dużych projektów TypeScript i rewelacyjny ekran Mini-LED.'),
      ('rev-04', 'prd-lg-oled-c4-65', 'Piotr Z. [DEMO]', 5, 'Perfekcyjna czerń w filmach HDR i pełne wsparcie HDMI 2.1 144 Hz pod konsolę.'),
      ('rev-05', 'prd-sony-xm5', 'Anna L. [DEMO]', 4, 'Najlepsze ANC w podróży pociągiem, bardzo lekkie i wygodne nauszniki.'),
      ('rev-06', 'prd-delonghi-eletta', 'Michał S. [DEMO]', 5, 'Karafka LatteCrema spienia mleko jednym przyciskiem i łatwo się myje.')
    ON CONFLICT (id) DO NOTHING;
  `);
}
