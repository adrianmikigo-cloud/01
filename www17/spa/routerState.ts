export function getCurrentRoute(): { pathname: string; searchParams: URLSearchParams } {
  if (typeof window === 'undefined') {
    return { pathname: '/', searchParams: new URLSearchParams() };
  }
  const rawHash = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = rawHash.split('?');
  const pathname = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return {
    pathname,
    searchParams: new URLSearchParams(queryPart || '')
  };
}

export function navigateSpa(href: string) {
  if (typeof window === 'undefined') return;
  if (href.startsWith('http://') || href.startsWith('https://')) {
    window.open(href, '_blank', 'noopener,noreferrer');
    return;
  }
  const [withoutAnchor, sectionAnchor] = href.split('#');
  const clean = withoutAnchor || '/';
  const normalized = clean.startsWith('/') ? clean : `/${clean}`;
  window.location.hash = normalized;
  window.dispatchEvent(new Event('priceradar-spa-route'));

  if (sectionAnchor) {
    setTimeout(() => {
      document.getElementById(sectionAnchor)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}
