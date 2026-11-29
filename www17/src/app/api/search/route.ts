import { NextRequest, NextResponse } from 'next/server';
import {
  getSearchAutocomplete,
  searchCatalogProducts
} from '@backend/modules/search/searchService';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sp.get('q') || '';

  if (sp.get('autocomplete') === '1') {
    const suggestions = await getSearchAutocomplete(q);
    return NextResponse.json(suggestions);
  }

  const minPrice = sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined;
  const maxPrice = sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined;
  const page = sp.get('page') ? Number(sp.get('page')) : 1;
  const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : 9;
  const sort = (sp.get('sort') || undefined) as
    | 'relevance'
    | 'price_asc'
    | 'price_desc'
    | 'popularity'
    | 'biggest_drop'
    | undefined;

  const data = await searchCatalogProducts({
    q,
    categorySlug: sp.get('category') || undefined,
    brandSlug: sp.get('brand') || undefined,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    freeShippingOnly: sp.get('freeShipping') === '1',
    sort,
    page,
    pageSize
  });

  return NextResponse.json(data);
}
