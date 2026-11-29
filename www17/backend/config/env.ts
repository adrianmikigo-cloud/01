// Server-only environment & integration readiness resolver.
// Never import this module in client components.

export interface IntegrationCredentialStatus {
  slug: 'awin' | 'webepartners' | 'ceneo';
  name: string;
  envVars: string[];
  configured: boolean;
  status: 'AUTHORIZED' | 'PENDING_AUTHORIZATION';
  setupHint: string;
}

export function getServerConfig() {
  return {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://priceradar.pl',
    databaseUrl: process.env.DATABASE_URL || '',
    sessionSecret:
      process.env.AUTH_SESSION_SECRET || 'priceradar-dev-local-hmac-secret-do-not-use-in-prod-2026',
    meilisearchHost: process.env.MEILISEARCH_HOST || '',
    meilisearchApiKey: process.env.MEILISEARCH_API_KEY || '',
    redisUrl: process.env.REDIS_URL || '',
    awinToken: process.env.AWIN_API_TOKEN || '',
    awinPublisherId: process.env.AWIN_PUBLISHER_ID || '',
    webepartnersKey: process.env.WEBEPARTNERS_API_KEY || '',
    ceneoApiKey: process.env.CENEO_PARTNER_API_KEY || '',
    ceneoPartnerId: process.env.CENEO_PARTNER_ID || '',
    useMemoryDb: process.env.PRICERADAR_TEST_MEMORY_DB === '1'
  };
}

export function getIntegrationCredentialsReport(): IntegrationCredentialStatus[] {
  const cfg = getServerConfig();
  return [
    {
      slug: 'awin',
      name: 'Awin Publisher & Product Datafeed API',
      envVars: ['AWIN_API_TOKEN', 'AWIN_PUBLISHER_ID'],
      configured: Boolean(cfg.awinToken && cfg.awinPublisherId),
      status: cfg.awinToken && cfg.awinPublisherId ? 'AUTHORIZED' : 'PENDING_AUTHORIZATION',
      setupHint:
        'Wprowadź AWIN_API_TOKEN oraz AWIN_PUBLISHER_ID w pliku .env.local (panel Awin -> API Credentials). Bez klucza dostępny jest wyłącznie jawnie oznaczony tryb testowy [DEMO].'
    },
    {
      slug: 'webepartners',
      name: 'webePartners API / Feed XML Wydawcy',
      envVars: ['WEBEPARTNERS_API_KEY'],
      configured: Boolean(cfg.webepartnersKey),
      status: cfg.webepartnersKey ? 'AUTHORIZED' : 'PENDING_AUTHORIZATION',
      setupHint:
        'Wprowadź WEBEPARTNERS_API_KEY w pliku .env.local (panel wydawcy webePartners -> Eksport ofert XML/CSV/API). Do czasu autoryzacji adapter pozostaje w trybie oczekującym.'
    },
    {
      slug: 'ceneo',
      name: 'Ceneo Program Partnerski & Partner API',
      envVars: ['CENEO_PARTNER_API_KEY', 'CENEO_PARTNER_ID'],
      configured: Boolean(cfg.ceneoApiKey && cfg.ceneoPartnerId),
      status: cfg.ceneoApiKey && cfg.ceneoPartnerId ? 'AUTHORIZED' : 'PENDING_AUTHORIZATION',
      setupHint:
        'Po uzyskaniu dostępu w Programie Partnerskim Ceneo uzupełnij CENEO_PARTNER_API_KEY oraz CENEO_PARTNER_ID w .env.local.'
    }
  ];
}
