import { Toast as BaseToast } from '@base-ui/react/toast';
import { useCallback } from 'react';

import type { ToastTone } from './Toast';

/** `const { toast } = useToast(); toast({ title, description, tone })` */
export function useToast() {
  const manager = BaseToast.useToastManager();
  const toast = useCallback(
    ({
      title,
      description,
      tone = 'neutral',
      timeout,
    }: {
      title: string;
      description?: string;
      tone?: ToastTone;
      timeout?: number;
    }) => manager.add({ title, description, type: tone, timeout }),
    [manager],
  );
  return { toast };
}
