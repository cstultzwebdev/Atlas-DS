import { describe, expect, it } from 'vitest';

import { getPageRange } from './Pagination.utils';

describe('getPageRange', () => {
  it('lists every page when they all fit', () => {
    expect(getPageRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('collapses the far side into an ellipsis', () => {
    expect(getPageRange(3, 12)).toEqual([1, 2, 3, 4, 'ellipsis', 12]);
  });

  it('collapses both sides in the middle', () => {
    expect(getPageRange(6, 12)).toEqual([1, 'ellipsis', 5, 6, 7, 'ellipsis', 12]);
  });

  it('shows a page instead of an ellipsis that would hide a single page', () => {
    expect(getPageRange(4, 12)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 12]);
    expect(getPageRange(10, 12)).toEqual([1, 'ellipsis', 9, 10, 11, 12]);
  });

  it('respects siblings', () => {
    expect(getPageRange(10, 20, 2)).toEqual([1, 'ellipsis', 8, 9, 10, 11, 12, 'ellipsis', 20]);
  });
});
