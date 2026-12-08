import { Button, Popover } from '@/components/ui';
import { PaletteIcon } from '@/components/ui/icons';

import { ThemeStudio } from './ThemeStudio';

/**
 * Header button that opens the Theme Studio. AppShell lazy-loads this module (with the
 * engine and palettes) after first render, so it adds nothing to the first download.
 */
export function ThemeStudioMenu() {
  return (
    <Popover
      title="Site colors"
      description="Pick a brand color and a neutral; the whole site re-themes live. Saved in this browser only."
      className="max-h-[calc(100dvh-5rem)] w-80 overflow-y-auto"
      trigger={
        <Button variant="ghost" size="icon" aria-label="Customize site colors">
          <PaletteIcon className="size-5" />
        </Button>
      }
    >
      <ThemeStudio />
    </Popover>
  );
}
