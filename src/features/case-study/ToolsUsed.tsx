import { cn } from '@/lib/cn';

import { CATEGORIES, onBrand, TOOLS, type Tool } from './tools';

/**
 * Logos are user-supplied files in src/assets/logos/ (see the README there).
 * Vite resolves whichever files exist at build time; missing ones fall back to a monogram,
 * so the section never shows a broken image.
 */
const LOGO_URLS = import.meta.glob<string>('/src/assets/logos/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const logoUrl = (file: string) => LOGO_URLS[`/src/assets/logos/${file}`];

function Mark({ tool, size = 'md' }: { tool: Tool; size?: 'sm' | 'md' }) {
  const url = logoUrl(tool.logo);
  const box = size === 'md' ? 'size-10 rounded-md' : 'size-7 rounded-full';
  // Brand tile: the tool's own color behind its mark; the mark color is picked for contrast.
  // Brand hex values are third-party data from tools.ts, never Atlas tokens.
  const brandStyle = tool.brand
    ? { backgroundColor: tool.brand, color: onBrand(tool.brand) }
    : undefined;
  const tile = cn(
    box,
    'grid shrink-0 place-items-center ring-1 ring-border ring-inset',
    !tool.brand && 'bg-surface-sunken text-fg-muted',
  );

  if (url) {
    // CSS mask renders any monochrome SVG in currentColor.
    return (
      <span aria-hidden="true" className={tile} style={brandStyle}>
        <span
          className={cn(size === 'md' ? 'size-6' : 'size-4', 'bg-current')}
          style={{
            maskImage: `url(${url})`,
            WebkitMaskImage: `url(${url})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center',
          }}
        />
      </span>
    );
  }
  const initials = tool.name
    .split(/[\s-]+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(tile, 'font-display font-bold', size === 'md' ? 'text-sm' : 'text-xs')}
      style={brandStyle}
    >
      {initials}
    </span>
  );
}

export function ToolsUsed() {
  const core = TOOLS.filter((t) => t.tier === 'core');
  const supporting = TOOLS.filter((t) => t.tier === 'supporting');

  return (
    <div className="flex flex-col gap-8">
      {/* Core: the "graphic": a logo grid grouped by stage */}
      <div className="grid gap-6 rounded-xl border border-border bg-surface p-6">
        {CATEGORIES.map((cat) => {
          const tools = core.filter((t) => t.category === cat);
          if (!tools.length) return null;
          return (
            <div key={cat} className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:items-start">
              <h3 className="type-caption tracking-widest text-fg-subtle uppercase sm:pt-3">
                {cat}
              </h3>
              <ul className="flex flex-wrap gap-3">
                {tools.map((t) => (
                  <li key={t.name}>
                    <a
                      href={t.href}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        'group flex w-56 items-center gap-3 rounded-lg border border-border bg-bg p-3 text-fg transition-colors',
                        'hover:border-border-strong hover:bg-surface-sunken',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      )}
                    >
                      <Mark tool={t} />
                      <span className="flex min-w-0 flex-col">
                        <span className="type-label">
                          {t.name}
                          <span className="sr-only"> documentation (opens in a new tab)</span>
                        </span>
                        <span className="truncate type-caption text-fg-muted">{t.role}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Supporting: compact chips */}
      <div className="flex flex-col gap-3">
        <h3 className="type-heading-sm text-fg">Also in the toolbox</h3>
        <ul className="flex flex-wrap gap-2">
          {supporting.map((t) => (
            <li key={t.name}>
              <a
                href={t.href}
                target="_blank"
                rel="noreferrer"
                title={t.role}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 type-caption text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Mark tool={t} size="sm" />
                {t.name}
                <span className="sr-only"> documentation (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="type-caption text-fg-muted">
        Product names and logos belong to their owners and are shown only to identify the tools
        used. Full list with docs links:{' '}
        <a
          href="https://github.com/cstultzwebdev/Atlas-DS/blob/main/docs/TOOLS.md"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          docs/TOOLS.md<span className="sr-only"> on GitHub (opens in a new tab)</span>
        </a>
        .
      </p>
    </div>
  );
}
