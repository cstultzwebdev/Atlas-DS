import { describe, expect, it } from 'vitest';

import { formatTime, getActiveChapter } from './VideoPlayer.utils';

describe('formatTime', () => {
  it('formats minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(9)).toBe('0:09');
    expect(formatTime(84)).toBe('1:24');
    expect(formatTime(600)).toBe('10:00');
  });

  it('adds hours when needed', () => {
    expect(formatTime(3725)).toBe('1:02:05');
  });

  it('treats unknown or negative durations as zero', () => {
    expect(formatTime(Number.NaN)).toBe('0:00');
    expect(formatTime(-1)).toBe('0:00');
  });
});

describe('getActiveChapter', () => {
  const chapters = [
    { time: 0, title: 'Grip' },
    { time: 45, title: 'Break the posture' },
    { time: 120, title: 'Finish' },
  ];

  it('returns the chapter that has started', () => {
    expect(getActiveChapter(chapters, 0)).toBe(0);
    expect(getActiveChapter(chapters, 44.9)).toBe(0);
    expect(getActiveChapter(chapters, 45)).toBe(1);
    expect(getActiveChapter(chapters, 200)).toBe(2);
  });

  it('returns -1 before the first chapter', () => {
    expect(getActiveChapter([{ time: 10, title: 'Late start' }], 3)).toBe(-1);
  });
});
