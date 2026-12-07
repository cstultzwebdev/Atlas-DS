import type { Meta, StoryObj } from '@storybook/react-vite';

import { tokens } from '@/styles/tokens.generated';

/**
 * Foundations are rendered straight from the generated token file — so this page can never
 * drift from what the components actually use.
 */
const meta = {
  title: 'Foundations',
  parameters: { layout: 'padded', a11y: { test: 'todo' } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SemanticColors: Story = {
  render: () => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Object.keys(tokens.semantic.light).map((name) => (
        <div
          key={name}
          className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
        >
          <div
            className="size-12 shrink-0 rounded-md ring-1 ring-border ring-inset"
            style={{ background: `var(--ds-color-${name})` }}
          />
          <div className="min-w-0">
            <p className="type-label text-fg">{name}</p>
            <p className="truncate type-code text-xs text-fg-muted">
              {tokens.semanticRefs.light[name as keyof typeof tokens.semanticRefs.light]}
            </p>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Palette: Story = {
  render: () => {
    const groups = new Map<string, [string, string][]>();
    for (const [name, value] of Object.entries(tokens.primitives)) {
      const [group] = name.split('-');
      groups.set(group!, [...(groups.get(group!) ?? []), [name, value]]);
    }
    return (
      <div className="flex flex-col gap-4">
        {[...groups].map(([group, swatches]) => (
          <div key={group}>
            <p className="mb-2 type-label capitalize">{group}</p>
            <div className="flex flex-wrap gap-1">
              {swatches.map(([name, value]) => (
                <div key={name} className="w-16">
                  <div
                    className="h-12 rounded-md ring-1 ring-border ring-inset"
                    style={{ background: value }}
                  />
                  <p className="mt-1 type-caption text-fg-muted">{name.split('-')[1] ?? ''}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  },
};

export const Typography: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      {Object.entries(tokens.typography).map(([name, t]) => (
        <div
          key={name}
          className="grid gap-1 border-b border-border pb-4 sm:grid-cols-[12rem_1fr] sm:items-baseline"
        >
          <p className="type-code text-fg-muted">
            type-{name}
            <br />
            <span className="type-caption">
              {t.fontSize}/{t.lineHeight} · {t.fontWeight}
            </span>
          </p>
          <p className={`type-${name}`}>The quick brown fox maps the atlas</p>
        </div>
      ))}
    </div>
  ),
};

export const Contrast: Story = {
  name: 'Contrast report',
  render: () => (
    <table className="w-full type-body-sm">
      <thead>
        <tr className="text-left text-fg-muted">
          <th className="py-2">Mode</th>
          <th>Foreground</th>
          <th>Background</th>
          <th>Ratio</th>
          <th>Min</th>
        </tr>
      </thead>
      <tbody>
        {tokens.contrast.map((r) => (
          <tr key={`${r.mode}-${r.fg}-${r.bg}`} className="border-t border-border">
            <td className="py-2 capitalize">{r.mode}</td>
            <td className="type-code">{r.fg}</td>
            <td className="type-code">{r.bg}</td>
            <td className="tabular-nums">{r.ratio}:1</td>
            <td className="text-fg-muted tabular-nums">{r.min}:1</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
