import type { FreshnessState } from '@/types/domain';

const plnFormatter = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatPln(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Brak wyceny';
  }
  return plnFormatter.format(Number(amount));
}

export function formatDateTimePl(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export function freshnessBadgeStyle(state: FreshnessState): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (state) {
    case 'FRESH':
      return { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', dot: 'bg-emerald-500' };
    case 'NEEDS_REFRESH':
      return { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800', dot: 'bg-blue-500' };
    case 'STALE':
      return { bg: 'bg-amber-50 border-amber-300', text: 'text-amber-900', dot: 'bg-amber-500' };
    default:
      return { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-700', dot: 'bg-slate-400' };
  }
}
