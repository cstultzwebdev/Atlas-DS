export type PageToken = number | 'ellipsis';

/**
 * Pages to show: first, last, the current page ± `siblings`, and an ellipsis for each gap.
 * getPageRange(3, 12, 1) → [1, 2, 3, 4, '…', 12]. Pure, so it is unit-tested on its own.
 */
export function getPageRange(page: number, pageCount: number, siblings = 1): PageToken[] {
  const total = siblings * 2 + 5; // first, last, current, 2 ellipses
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.max(2, page - siblings);
  const end = Math.min(pageCount - 1, page + siblings);
  const out: PageToken[] = [1];
  if (start > 2) out.push(start === 3 ? 2 : 'ellipsis');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < pageCount - 1) out.push(end === pageCount - 2 ? pageCount - 1 : 'ellipsis');
  out.push(pageCount);
  return out;
}
