import { useTheme } from '@/hooks/useTheme';

import { Button } from '../Button';
import { Tooltip } from '../Tooltip';

const Sun = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
    <circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const Moon = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
    <path
      d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Toggles light/dark. The accessible name says what pressing it will do. */
export function ThemeToggle() {
  const { resolved, setTheme } = useTheme();
  const next = resolved === 'dark' ? 'light' : 'dark';
  return (
    <Tooltip content={`Switch to ${next} theme`} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Switch to ${next} theme`}
        onClick={() => setTheme(next)}
      >
        {resolved === 'dark' ? <Sun /> : <Moon />}
      </Button>
    </Tooltip>
  );
}
