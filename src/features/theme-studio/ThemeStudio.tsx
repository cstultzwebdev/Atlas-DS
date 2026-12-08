import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';

import { Button, Input } from '@/components/ui';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

import { isHex, toHex } from './color';
import {
  BRAND_PALETTES,
  NEUTRAL_PALETTES,
  SCALE_STEPS,
  type BrandName,
  type NeutralName,
  type Scale,
} from './palettes';
import {
  applyTheme,
  buildTheme,
  DEFAULT_THEME,
  loadConfig,
  SOURCE_BRAND,
  type ThemeConfig,
} from './theme';

const BRANDS = Object.keys(BRAND_PALETTES) as BrandName[];
const NEUTRALS = Object.keys(NEUTRAL_PALETTES) as NeutralName[];
const CUSTOM = 'custom';
const title = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

const swatchClass = cn(
  'size-7 rounded-full ring-1 ring-border-strong transition-transform ring-inset',
  'hover:scale-110 data-checked:ring-2 data-checked:ring-fg data-checked:ring-offset-2 data-checked:ring-offset-surface-raised',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
);

interface SwatchGroupProps {
  label: string;
  value: string;
  options: { value: string; label: string; style: CSSProperties }[];
  onValueChange: (value: string) => void;
}

/** A row of color swatches: a Base UI radio group whose radios are the swatches themselves. */
function SwatchGroup({ label, value, options, onValueChange }: SwatchGroupProps) {
  const captionId = useId();
  const current = options.find((o) => o.value === value)?.label;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span id={captionId} className="type-label text-fg">
          {label}
        </span>
        <span className="type-caption text-fg-muted" aria-hidden="true">
          {current}
        </span>
      </div>
      <RadioGroup
        aria-labelledby={captionId}
        value={value}
        onValueChange={(v) => onValueChange(v as string)}
        className="flex flex-wrap gap-2"
      >
        {options.map((o) => (
          <Radio.Root
            key={o.value}
            value={o.value}
            aria-label={o.label}
            title={o.label}
            className={swatchClass}
            style={o.style}
          />
        ))}
      </RadioGroup>
    </div>
  );
}

/** Eleven chips, 50 → 950: the scale the semantic roles now point at. */
function ScaleStrip({ label, scale }: { label: string; scale: Scale }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 type-caption text-fg-muted">{label}</span>
      <div className="flex flex-1 overflow-hidden rounded-sm ring-1 ring-border ring-inset">
        {SCALE_STEPS.map((step) => (
          <span
            key={step}
            title={`${step}: ${scale[step]}`}
            className="h-4 flex-1"
            style={{ backgroundColor: scale[step] }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Theme Studio: pick a brand color and a neutral, and the whole site re-themes live. It edits
 * the semantic `--ds-color-*` variables behind Tailwind's `@theme inline` utilities
 * (`bg-primary`, `text-fg-muted`…), so every component follows without a rebuild.
 * The choice is kept in this browser only.
 */
export function ThemeStudio() {
  const [config, setConfig] = useState<ThemeConfig>(loadConfig);
  const theme = useMemo(() => buildTheme(config), [config]);
  const hexFor = (c: ThemeConfig) =>
    c.brand.kind === 'custom' ? c.brand.hex : toHex(BRAND_PALETTES[c.brand.name][600]);
  // What the hex field shows while typing; applied once it is a full #RRGGBB.
  const [hexDraft, setHexDraft] = useState(() => hexFor(config));
  const [copied, setCopied] = useState(false);

  useEffect(() => applyTheme(config, theme.css), [config, theme.css]);

  const setBrand = (brand: ThemeConfig['brand']) => setConfig((c) => ({ ...c, brand }));
  const setCustom = (hex: string) => {
    setHexDraft(hex.toUpperCase());
    if (isHex(hex)) setBrand({ kind: 'custom', hex: hex.toUpperCase() });
  };

  const failures = theme.contrast.filter((c) => !c.ok);
  const brandValue = config.brand.kind === 'custom' ? CUSTOM : config.brand.name;
  const pickerHex = isHex(hexDraft) ? hexDraft : '#000000';

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(theme.css || '/* Default Atlas theme: no overrides. */');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-5">
      <SwatchGroup
        label="Brand"
        value={brandValue}
        onValueChange={(v) =>
          v === CUSTOM ? setCustom(pickerHex) : setBrand({ kind: 'preset', name: v as BrandName })
        }
        options={[
          ...BRANDS.map((name) => ({
            value: name,
            label: title(name),
            style: { backgroundColor: BRAND_PALETTES[name][500] },
          })),
          {
            value: CUSTOM,
            label: config.brand.kind === 'custom' ? `Custom ${config.brand.hex}` : 'Custom',
            style: {
              background:
                config.brand.kind === 'custom'
                  ? config.brand.hex
                  : 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)',
            },
          },
        ]}
      />

      <div className="flex items-end gap-2">
        <label className="flex flex-col gap-1.5">
          <span className="sr-only">Custom brand color picker</span>
          <input
            type="color"
            value={pickerHex.toLowerCase()}
            onChange={(e) => setCustom(e.target.value)}
            className="h-10 w-12 cursor-pointer rounded-md border border-border-input bg-surface p-1"
          />
        </label>
        <Input
          label="Custom brand color"
          hideLabel
          value={hexDraft}
          onChange={(e) => setCustom(e.target.value.trim())}
          placeholder="#4F46E5"
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          onBlur={() => !isHex(hexDraft) && setHexDraft(hexFor(config))}
          className="flex-1"
        />
      </div>

      <SwatchGroup
        label="Neutral"
        value={config.neutral}
        onValueChange={(v) => setConfig((c) => ({ ...c, neutral: v as NeutralName }))}
        options={NEUTRALS.map((name) => ({
          value: name,
          label: title(name),
          style: {
            background: `linear-gradient(135deg, ${NEUTRAL_PALETTES[name][200]} 50%, ${NEUTRAL_PALETTES[name][700]} 50%)`,
          },
        }))}
      />

      <div className="flex flex-col gap-1.5" aria-hidden="true">
        <ScaleStrip label="Brand" scale={theme.scales.brand} />
        <ScaleStrip label="Neutral" scale={theme.scales.neutral} />
      </div>

      <div
        className={cn(
          'flex gap-2 rounded-md p-3 type-body-sm',
          failures.length
            ? 'bg-warning-subtle text-warning-subtle-fg'
            : 'bg-surface-sunken text-fg ring-1 ring-border-strong ring-inset',
        )}
      >
        {failures.length ? (
          <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
        ) : (
          <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-success" />
        )}
        <div className="flex flex-col gap-1">
          <p>
            {failures.length
              ? `${failures.length} of ${theme.contrast.length} contrast checks fail.`
              : `All ${theme.contrast.length} contrast checks pass in light and dark.`}
          </p>
          {failures.map((f) => (
            <p key={`${f.mode}-${f.fg}-${f.bg}`} className="type-caption">
              {title(f.mode)}: {f.fg} on {f.bg} is {f.ratio}:1 (needs {f.min}:1)
            </p>
          ))}
          {theme.adjustments.map((note) => (
            <p key={note} className="type-caption text-fg-muted">
              {note}
            </p>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={copyCss}>
          {copied ? 'Copied' : 'Copy CSS'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setConfig(DEFAULT_THEME);
            setHexDraft(toHex(BRAND_PALETTES[SOURCE_BRAND][600]));
          }}
        >
          Reset
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'CSS copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}
