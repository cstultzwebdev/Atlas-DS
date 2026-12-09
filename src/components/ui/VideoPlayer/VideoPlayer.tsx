import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { Card } from '../Card';
import {
  AlertTriangleIcon,
  CaptionsIcon,
  MaximizeIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
} from '../icons';
import { Spinner } from '../Spinner';

import { formatTime, getActiveChapter, type VideoChapter } from './VideoPlayer.utils';

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  subtitle?: string;
  /** WebVTT captions file. */
  captions?: { src: string; srcLang?: string; label?: string };
  chapters?: VideoChapter[];
  /** Playback speeds the speed button cycles through. Slow motion helps when drilling. */
  speeds?: number[];
  className?: string;
}

const iconBtn =
  'inline-flex size-8 items-center justify-center rounded-md text-media-fg transition-colors hover:bg-media-track focus-visible:outline-2 focus-visible:outline-ring aria-pressed:text-primary';

/**
 * Video player for technique clips: native <video> with token-styled controls.
 * Keys (when the player has focus): Space/K play-pause, ←/→ 5s, J/L 10s, M mute, C captions, F fullscreen.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  subtitle,
  captions,
  chapters,
  speeds = [1, 0.5, 0.25, 1.5],
  className,
}: VideoPlayerProps) {
  const figure = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(speeds[0] ?? 1);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<number>(undefined);

  const v = () => video.current;
  const toggle = () => {
    const el = v();
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  };
  const seek = (t: number) => {
    const el = v();
    if (el) el.currentTime = Math.min(Math.max(0, t), duration || el.duration || 0);
  };
  const nextRate = () => {
    const next = speeds[(speeds.indexOf(rate) + 1) % speeds.length] ?? 1;
    if (v()) v()!.playbackRate = next;
    setRate(next);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void figure.current?.requestFullscreen?.();
  };

  useEffect(() => {
    const track = v()?.textTracks[0];
    if (track) track.mode = captionsOn ? 'showing' : 'hidden';
  }, [captionsOn]);

  const wake = () => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500);
  };
  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const onControl = tag === 'BUTTON' || tag === 'INPUT';
    const key = e.key.toLowerCase();
    const actions: Record<string, () => void> = {
      k: toggle,
      ' ': toggle,
      j: () => seek(time - 10),
      l: () => seek(time + 10),
      arrowleft: () => seek(time - 5),
      arrowright: () => seek(time + 5),
      m: () => v() && (v()!.muted = !v()!.muted),
      c: () => setCaptionsOn((c) => !c),
      f: fullscreen,
    };
    // Let buttons and the seek slider handle their own Space/Enter/arrows.
    if (onControl && [' ', 'enter', 'arrowleft', 'arrowright'].includes(key)) return;
    if (actions[key]) {
      e.preventDefault();
      actions[key]();
      wake();
    }
  };

  const pct = duration ? (time / duration) * 100 : 0;
  const active = chapters ? getActiveChapter(chapters, time) : -1;
  const showChrome = !playing || !idle;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the frame is the player's keyboard-shortcut surface (space, arrows, M, F, C), like any web video player */}
      <figure
        ref={figure}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable so the shortcuts work before any control is focused
        tabIndex={0}
        aria-label={title ?? 'Video player'}
        onKeyDown={onKeyDown}
        onMouseMove={wake}
        onFocus={wake}
        className="group relative aspect-video overflow-hidden rounded-xl bg-media text-media-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- a <track kind="captions"> is rendered below whenever the `captions` prop is set */}
        <video
          ref={video}
          src={src}
          poster={poster}
          playsInline
          preload="metadata"
          crossOrigin={captions ? 'anonymous' : undefined}
          onClick={toggle}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
            wake();
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            setError(false);
          }}
          onWaiting={() => setLoading(true)}
          onPlaying={() => setLoading(false)}
          onCanPlay={() => setLoading(false)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onError={() => {
            setError(true);
            setLoading(false);
          }}
          className="size-full object-contain"
        >
          {captions && (
            <track
              kind="captions"
              src={captions.src}
              srcLang={captions.srcLang ?? 'en'}
              label={captions.label ?? 'English'}
              default
            />
          )}
        </video>

        {/* Title */}
        {(title || subtitle) && (
          <figcaption
            className={cn(
              'pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-0.5 bg-media/60 px-4 py-3 transition-opacity duration-300',
              playing && 'opacity-0',
            )}
          >
            {title && <span className="type-label">{title}</span>}
            {subtitle && <span className="type-caption text-media-muted">{subtitle}</span>}
          </figcaption>
        )}

        {/* Center: play / loading / error */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-16">
          {error ? (
            <div
              role="alert"
              className="pointer-events-auto flex flex-col items-center gap-2 text-center"
            >
              <AlertTriangleIcon className="size-7" />
              <p className="type-label">This video couldn’t load</p>
              <p className="type-body-sm text-media-muted">Check your connection and try again.</p>
              <Button variant="secondary" size="sm" onClick={() => v()?.load()}>
                Try again
              </Button>
            </div>
          ) : loading ? (
            <Spinner size="lg" label="Loading video" className="text-media-fg" />
          ) : (
            !playing && (
              <button
                type="button"
                onClick={toggle}
                aria-label={started ? 'Play' : `Play ${title ?? 'video'}`}
                className="pointer-events-auto inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <PlayIcon className="size-7" />
              </button>
            )
          )}
        </div>

        {/* Controls */}
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-media/60 px-4 py-3 transition-opacity duration-300 group-focus-within:opacity-100',
            showChrome ? 'opacity-100' : 'opacity-0',
          )}
        >
          <div className="relative flex h-3 items-center">
            <div className="absolute inset-x-0 h-1 rounded-full bg-media-track" />
            <div
              className="absolute left-0 h-1 rounded-full bg-primary"
              style={{ width: `${pct}%` }}
            />
            {chapters?.map((c) => (
              <span
                key={c.time}
                aria-hidden
                className="absolute h-1 w-0.5 bg-media"
                style={{ left: `${duration ? (c.time / duration) * 100 : 0}%` }}
              />
            ))}
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={time}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek"
              aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
              className="peer absolute inset-0 w-full cursor-pointer opacity-0"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute size-3 -translate-x-1/2 rounded-full bg-media-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              style={{ left: `${pct}%` }}
            />
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={iconBtn}
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
            </button>
            <button
              type="button"
              className={iconBtn}
              onClick={() => seek(time - 10)}
              aria-label="Back 10 seconds"
            >
              <RotateCcwIcon className="size-5" />
            </button>
            <button
              type="button"
              className={iconBtn}
              onClick={() => v() && (v()!.muted = !v()!.muted)}
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeXIcon className="size-5" /> : <Volume2Icon className="size-5" />}
            </button>
            <span className="ml-1 type-caption tabular-nums">
              {formatTime(time)} / {formatTime(duration)}
            </span>
            <span className="flex-1" />
            <button
              type="button"
              className={cn(iconBtn, 'w-auto px-2 type-label')}
              onClick={nextRate}
              aria-label={`Playback speed ${rate}×`}
            >
              {rate}×
            </button>
            {captions && (
              <button
                type="button"
                className={iconBtn}
                onClick={() => setCaptionsOn((c) => !c)}
                aria-pressed={captionsOn}
                aria-label="Captions"
              >
                <CaptionsIcon className="size-5" />
              </button>
            )}
            <button type="button" className={iconBtn} onClick={fullscreen} aria-label="Fullscreen">
              <MaximizeIcon className="size-5" />
            </button>
          </div>
        </div>
      </figure>

      {chapters && chapters.length > 0 && (
        <Card className="p-2">
          <p aria-hidden className="px-3 pt-2 pb-1 type-caption text-fg-muted uppercase">
            Chapters
          </p>
          <ol aria-label="Chapters" className="flex flex-col gap-1">
            {chapters.map((c, i) => (
              <li key={c.time}>
                <button
                  type="button"
                  onClick={() => {
                    seek(c.time);
                    void v()?.play();
                  }}
                  aria-current={i === active || undefined}
                  className="group/ch flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-ring aria-[current=true]:bg-accent-subtle"
                >
                  <PlayIcon className="size-4 text-primary opacity-0 group-aria-[current=true]/ch:opacity-100" />
                  <span className="w-8 type-caption text-fg-muted tabular-nums group-aria-[current=true]/ch:text-accent-subtle-fg">
                    {formatTime(c.time)}
                  </span>
                  <span className="type-body-sm text-fg group-aria-[current=true]/ch:type-label group-aria-[current=true]/ch:text-accent-subtle-fg">
                    {c.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
