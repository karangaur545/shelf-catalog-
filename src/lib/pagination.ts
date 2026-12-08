export type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * Page numbers to show, e.g. current 3 of 17 -> [1, 2, 3, 4, "ellipsis-end", 17].
 * Always shows first, last, and current ± 1.
 */
export function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: PageItem[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push('ellipsis-start');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push('ellipsis-end');
  items.push(total);
  return items;
}
