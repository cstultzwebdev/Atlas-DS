import { useEffect } from 'react';

/** Sets a per-route <title> so screen readers announce navigation and tabs are distinguishable. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Atlas` : 'Atlas';
  }, [title]);
}
