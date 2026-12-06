import type { ComponentProps, ReactNode } from 'react';

import { ChevronRightIcon, HomeIcon } from '../icons';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Omit on the last item: it is the current page. */
  href?: string;
}

export interface BreadcrumbProps extends ComponentProps<'nav'> {
  items: BreadcrumbItem[];
  /** Show a home icon before the first crumb. */
  showHome?: boolean;
}

/** Bootstrap `breadcrumb` / PrimeNG `Breadcrumb`. The last item gets `aria-current="page"`. */
export function Breadcrumb({ items, showHome = true, className, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-2 type-body-sm">
        {showHome && (
          <li className="flex items-center gap-2" aria-hidden="true">
            <HomeIcon className="size-4 text-fg-muted" />
            <ChevronRightIcon className="size-4 text-fg-subtle" />
          </li>
        )}
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="type-label text-fg">
                  {item.label}
                </span>
              ) : (
                <>
                  <a
                    href={item.href}
                    className="rounded-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {item.label}
                  </a>
                  <ChevronRightIcon className="size-4 text-fg-subtle" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
