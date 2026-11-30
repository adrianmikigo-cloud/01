import { navigateSpa } from '../routerState';

export function useRouter() {
  return {
    push: (href: string) => navigateSpa(href),
    replace: (href: string) => navigateSpa(href),
    refresh: () => window.dispatchEvent(new Event('priceradar-spa-route')),
    back: () => window.history.back()
  };
}

export function notFound(): never {
  throw new Error('NOT_FOUND');
}
