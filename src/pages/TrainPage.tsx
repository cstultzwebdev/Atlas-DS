import { useEffect, useRef, useState } from 'react';

import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Popover,
  Progress,
  Slider,
  Switch,
  ToastProvider,
  ToggleGroup,
  useToast,
} from '@/components/ui';
import { InfoIcon } from '@/components/ui/icons';
import { useRoundTimer, type Phase } from '@/features/train/useRoundTimer';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/lib/cn';

const REST_SECONDS = 20;

const phaseCopy: Record<Phase, { label: string; tone: 'neutral' | 'accent' | 'info' | 'success' }> =
  {
    idle: { label: 'Ready', tone: 'neutral' },
    work: { label: 'Work', tone: 'accent' },
    rest: { label: 'Rest', tone: 'info' },
    done: { label: 'Done', tone: 'success' },
  };

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * The Train module doubles as a live demo of the Base UI-backed components:
 * ToggleGroup (rounds), Slider (round length), Switch (sound), Progress (phase),
 * Popover (help), ConfirmDialog/AlertDialog (reset mid-session) and Toast (session complete).
 */
export default function TrainPage() {
  // Toasts are only used here, so their provider loads with this page, not the app shell.
  return (
    <ToastProvider>
      <TrainSession />
    </ToastProvider>
  );
}

function TrainSession() {
  useDocumentTitle('Train');
  const [rounds, setRounds] = useState('5');
  const [workSeconds, setWorkSeconds] = useState(60);
  const [sound, setSound] = useState(true);
  const config = { rounds: Number(rounds), workSeconds, restSeconds: REST_SECONDS };
  const { state, start, pause, reset } = useRoundTimer(config, { sound });
  const { toast } = useToast();
  const copy = phaseCopy[state.phase];
  const inSession = state.phase === 'work' || state.phase === 'rest';
  const phaseLength = state.phase === 'rest' ? REST_SECONDS : workSeconds;

  const prev = useRef(state.phase);
  useEffect(() => {
    if (prev.current !== 'done' && state.phase === 'done') {
      toast({
        title: 'Session complete',
        description: `${rounds} rounds done. Nice work.`,
        tone: 'success',
      });
    }
    prev.current = state.phase;
  }, [state.phase, rounds, toast]);

  return (
    <section aria-labelledby="train-heading" className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 id="train-heading" className="type-display-md">
            Train
          </h1>
          <p className="mt-1 type-body-md text-fg-muted">
            Timed work and rest rounds with audio cues.
          </p>
        </div>
        <Popover
          trigger={
            <Button variant="ghost" size="icon" aria-label="How training works">
              <InfoIcon className="size-5" />
            </Button>
          }
          title="How training works"
          description={`Each round is ${workSeconds}s of work followed by ${REST_SECONDS}s of rest. You'll hear a high tone for work, a low tone for rest.`}
        />
      </div>

      <Card>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span aria-hidden="true" className="type-label text-fg">
              Rounds
            </span>
            <ToggleGroup
              label="Rounds"
              value={rounds}
              onValueChange={setRounds}
              disabled={inSession}
              items={[
                { value: '3', label: '3' },
                { value: '5', label: '5' },
                { value: '8', label: '8' },
              ]}
            />
          </div>
          <Slider
            label="Round length"
            value={workSeconds}
            onValueChange={setWorkSeconds}
            min={30}
            max={180}
            step={15}
            format={{ style: 'unit', unit: 'second', unitDisplay: 'narrow' }}
            disabled={inSession}
          />
          <Switch label="Sound cues" checked={sound} onCheckedChange={setSound} />
        </CardContent>
      </Card>

      <Card elevation="raised">
        <CardContent className="flex flex-col items-center gap-6 py-10">
          <Badge tone={copy.tone} className="px-4 py-1 type-label">
            {copy.label}
            {state.round > 0 && state.phase !== 'done' && ` · Round ${state.round}/${rounds}`}
          </Badge>
          <p
            role="timer"
            aria-live="off"
            className={cn(
              'font-display text-8xl font-bold tracking-tight tabular-nums',
              state.phase === 'work' && 'text-primary',
            )}
          >
            {fmt(state.remaining)}
          </p>
          <Progress
            className="w-full max-w-sm"
            label={`${copy.label} progress`}
            hideLabel
            size="sm"
            value={
              state.phase === 'idle'
                ? 0
                : state.phase === 'done'
                  ? phaseLength
                  : phaseLength - state.remaining
            }
            max={phaseLength}
          />
          <div className="flex gap-3">
            {state.running ? (
              <Button size="lg" variant="secondary" onClick={pause}>
                Pause
              </Button>
            ) : (
              <Button size="lg" onClick={start}>
                {state.phase === 'idle' || state.phase === 'done' ? 'Start' : 'Resume'}
              </Button>
            )}
            {inSession ? (
              <ConfirmDialog
                trigger={
                  <Button size="lg" variant="ghost">
                    Reset
                  </Button>
                }
                title="Reset this session?"
                description="Your current round and progress will be lost."
                confirmLabel="Reset"
                tone="danger"
                onConfirm={reset}
              />
            ) : (
              <Button size="lg" variant="ghost" onClick={reset}>
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
