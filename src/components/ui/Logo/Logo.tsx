import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export interface LogoProps extends Omit<ComponentProps<'svg'>, 'className' | 'children'> {
  /**
   * Accessible name. Leave it out when visible text already names the logo
   * (e.g. "Atlas" next to it): the mark is then hidden from assistive tech.
   */
  label?: string;
  className?: string;
}

/**
 * The Atlas mark (same geometry as public/favicon.svg), drawn inline so its colors are
 * semantic tokens: the tile is `primary` and the globe is `primary-fg`. It follows light/dark
 * mode and any Theme Studio brand, and primary-fg on primary is held to 4.5:1 by the token
 * gate, so the mark stays legible whatever the brand.
 */
export function Logo({ label, className, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <g className="stroke-primary-fg" fill="none">
        <circle cx="16" cy="16" r="9" strokeWidth="2" />
        <path d="M16 7v18M7 16h18" strokeWidth="1.5" strokeLinecap="round" opacity=".5" />
      </g>
      <circle cx="16" cy="16" r="3" className="fill-primary-fg" />
    </svg>
  );
}
