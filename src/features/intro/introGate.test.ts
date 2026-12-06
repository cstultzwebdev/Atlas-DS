import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { INTRO_EXIT_MS, INTRO_SEEN_KEY, shouldShowIntro, useIntroGate } from './introGate';

const store = (seen: boolean) => ({
  getItem: (k: string) => (seen && k === INTRO_SEEN_KEY ? '1' : null),
});

describe('shouldShowIntro', () => {
  it('shows on the site root when not seen this session', () => {
    expect(shouldShowIntro({ pathname: '/', search: '', storage: store(false) })).toBe(true);
  });

  it('skips once seen this session', () => {
    expect(shouldShowIntro({ pathname: '/', search: '', storage: store(true) })).toBe(false);
  });

  it('never blocks deep links', () => {
    expect(shouldShowIntro({ pathname: '/case-study', search: '', storage: store(false) })).toBe(
      false,
    );
    expect(
      shouldShowIntro({ pathname: '/explore/guard', search: '?intro', storage: store(false) }),
    ).toBe(false);
  });

  it('?intro forces it on the root even after it was seen', () => {
    expect(shouldShowIntro({ pathname: '/', search: '?intro', storage: store(true) })).toBe(true);
  });

  it('still shows when storage is unavailable or throws', () => {
    expect(shouldShowIntro({ pathname: '/', search: '', storage: null })).toBe(true);
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(shouldShowIntro({ pathname: '/', search: '', storage: throwing })).toBe(true);
  });
});

describe('useIntroGate', () => {
  const matchMedia = (reduce: boolean) =>
    vi
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (query: string) => ({ matches: reduce && query.includes('reduce') }) as MediaQueryList,
      );

  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fades out, then is gone, and remembers it for the session', () => {
    matchMedia(false);
    const { result } = renderHook(() => useIntroGate({ pathname: '/', search: '' }));
    expect(result.current.phase).toBe('shown');
    expect(document.documentElement.style.overflow).toBe('hidden');

    act(() => result.current.dismiss());
    expect(result.current.phase).toBe('leaving');
    expect(sessionStorage.getItem(INTRO_SEEN_KEY)).toBe('1');

    act(() => vi.advanceTimersByTime(INTRO_EXIT_MS));
    expect(result.current.phase).toBe('gone');
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('open() brings the intro back after it was dismissed', () => {
    matchMedia(true);
    const { result } = renderHook(() => useIntroGate({ pathname: '/explore', search: '' }));
    expect(result.current.phase).toBe('gone');
    act(() => result.current.open());
    expect(result.current.phase).toBe('shown');
    act(() => result.current.dismiss());
    expect(result.current.phase).toBe('gone');
  });

  it('skips the fade with reduced motion', () => {
    matchMedia(true);
    const { result } = renderHook(() => useIntroGate({ pathname: '/', search: '' }));
    act(() => result.current.dismiss());
    expect(result.current.phase).toBe('gone');
  });
});
