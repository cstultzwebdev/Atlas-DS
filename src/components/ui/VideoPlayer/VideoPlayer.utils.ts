/** 84 → "1:24", 3725 → "1:02:05". */
export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

export interface VideoChapter {
  /** Start, in seconds. */
  time: number;
  title: string;
}

/** Index of the chapter playing at `time` (chapters sorted by start), or -1 before the first. */
export function getActiveChapter(chapters: VideoChapter[], time: number) {
  let active = -1;
  chapters.forEach((c, i) => {
    if (time >= c.time) active = i;
  });
  return active;
}
