/**
 * formatters.ts
 * Shared formatting utilities for Hupilo
 */

// ── Currency ───────────────────────────────────────────────────────
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US',
): string {
  if (currency === 'USD') return `$${amount.toFixed(2)}`;
  if (currency === 'ZWL') return `ZWL ${amount.toFixed(2)}`;
  if (currency === 'ZAR') return `R${amount.toFixed(2)}`;
  if (currency === 'BWP') return `P${amount.toFixed(2)}`;
  if (currency === 'GBP') return `£${amount.toFixed(2)}`;
  return `${currency} ${amount.toFixed(2)}`;
}

export const fmt = (n: number) => `$${n.toFixed(2)}`;

// ── Dates ──────────────────────────────────────────────────────────
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function formatDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function todayString(): string {
  return formatDate(new Date());
}

export function parseDateString(s: string): Date | null {
  try {
    return new Date(s);
  } catch {
    return null;
  }
}

export function daysFromNow(dateStr: string): number {
  const target = new Date(dateStr);
  const now    = new Date();
  const diff   = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function relativeTime(dateStr: string): string {
  const days = daysFromNow(dateStr);
  if (days < 0)  return `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

// ── Text ───────────────────────────────────────────────────────────
export function getInitials(name: string): string {
  return name
    .trim()
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function truncate(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1) + '…';
}

export function capitalize(s: string): string {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Credit score ───────────────────────────────────────────────────
export type CreditLabel = 'Good' | 'Fair' | 'Poor';
export function creditInfo(score: number): [CreditLabel, string, string] {
  if (score >= 70) return ['Good', '#2D6A4F', '#E8F5E9'];
  if (score >= 50) return ['Fair', '#B7791F', '#FFFBEB'];
  return ['Poor', '#E63946', '#FFEBEE'];
}

// ── Numbers ────────────────────────────────────────────────────────
export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function roundTo(n: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

export function percentage(part: number, total: number): number {
  if (total === 0) return 0;
  return clamp(Math.round((part / total) * 100), 0, 100);
}
