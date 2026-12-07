import { useCallback, useEffect, useReducer, useRef } from 'react';

export type Phase = 'idle' | 'work' | 'rest' | 'done';

export interface TimerConfig {
  rounds: number;
  workSeconds: number;
  restSeconds: number;
}

export interface TimerState {
  phase: Phase;
  round: number;
  remaining: number;
  running: boolean;
}

type Action = { type: 'start' } | { type: 'pause' } | { type: 'reset' } | { type: 'tick' };

/** Pure reducer — all timer logic is unit-testable without fake timers or React. */
export function timerReducer(config: TimerConfig) {
  return (state: TimerState, action: Action): TimerState => {
    switch (action.type) {
      case 'start':
        if (state.phase === 'done' || state.phase === 'idle') {
          return { phase: 'work', round: 1, remaining: config.workSeconds, running: true };
        }
        return { ...state, running: true };
      case 'pause':
        return { ...state, running: false };
      case 'reset':
        return initialState(config);
      case 'tick': {
        if (!state.running) return state;
        if (state.remaining > 1) return { ...state, remaining: state.remaining - 1 };
        if (state.phase === 'work') {
          if (state.round >= config.rounds)
            return { ...state, phase: 'done', remaining: 0, running: false };
          return { ...state, phase: 'rest', remaining: config.restSeconds };
        }
        return { ...state, phase: 'work', round: state.round + 1, remaining: config.workSeconds };
      }
    }
  };
}

export const initialState = (config: TimerConfig): TimerState => ({
  phase: 'idle',
  round: 0,
  remaining: config.workSeconds,
  running: false,
});

function beep(frequency: number) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
    osc.onended = () => void ctx.close();
  } catch {
    /* audio unavailable */
  }
}

export function useRoundTimer(config: TimerConfig, { sound = true }: { sound?: boolean } = {}) {
  const [state, dispatch] = useReducer(timerReducer(config), config, initialState);
  const prevPhase = useRef(state.phase);

  // Settings changed while idle → show the new length immediately.
  useEffect(() => {
    if (state.phase === 'idle' || state.phase === 'done') dispatch({ type: 'reset' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.rounds, config.workSeconds, config.restSeconds]);

  useEffect(() => {
    if (!state.running) return;
    const id = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(id);
  }, [state.running]);

  // Audio cue on every phase change (unless muted).
  const soundRef = useRef(sound);
  soundRef.current = sound;
  useEffect(() => {
    if (prevPhase.current !== state.phase && soundRef.current) {
      if (state.phase === 'work') beep(880);
      if (state.phase === 'rest') beep(440);
      if (state.phase === 'done') beep(660);
    }
    prevPhase.current = state.phase;
  }, [state.phase]);

  return {
    state,
    start: useCallback(() => dispatch({ type: 'start' }), []),
    pause: useCallback(() => dispatch({ type: 'pause' }), []),
    reset: useCallback(() => dispatch({ type: 'reset' }), []),
  };
}
