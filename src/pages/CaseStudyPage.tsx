import { Link } from 'react-router';

import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  VideoPlayer,
} from '@/components/ui';
import {
  AccessibilityIcon,
  ClockIcon,
  ContrastIcon,
  EyeIcon,
  GaugeIcon,
  LayersIcon,
  MoonIcon,
  PackageIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TypeIcon,
  UserIcon,
} from '@/components/ui/icons';
import {
  aiWorkflow,
  decisions,
  hero,
  links,
  meta,
  type MetaIcon,
  type OverrideIcon,
  nextSteps,
  problem,
  type ResultIcon,
  results,
} from '@/features/case-study/content';
import { PipelineDiagram } from '@/features/case-study/PipelineDiagram';
import { Placeholder, Section } from '@/features/case-study/Section';
import { ToolsUsed } from '@/features/case-study/ToolsUsed';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { tokens } from '@/styles/tokens.generated';

// Live numbers straight from the generated tokens, so the page can't overstate them.
const contrastChecks = tokens.contrast.length;
const contrastPassing = tokens.contrast.filter((c) => c.ok).length;
const lowestText = Math.min(...tokens.contrast.filter((c) => c.min === 4.5).map((c) => c.ratio));
const semanticRoles = Object.keys(tokens.semantic.light).length;
const textStyles = Object.keys(tokens.typography).length;

const SCREENS = [
  {
    to: '/explore',
    title: 'Explore',
    note: 'Search + filters synced to the URL; loading, error and empty states all designed.',
  },
  {
    to: '/explore/orientation',
    title: 'Map',
    note: 'Entries link to related entries; related data loads in parallel.',
  },
  {
    to: '/quiz',
    title: 'Quiz',
    note: 'Pure question generator (unit-tested); answers announced to screen readers.',
  },
  {
    to: '/train',
    title: 'Train',
    note: 'Rolls are seeded walks through the GrappleMap graph, chained on the server into one animation.',
  },
];

/** One icon per override, matching what each one is about. */
const OVERRIDE_ICONS = {
  contrast: ContrastIcon,
  type: TypeIcon,
  eye: EyeIcon,
  moon: MoonIcon,
  shield: ShieldCheckIcon,
} satisfies Record<OverrideIcon, unknown>;

const META_ICONS = {
  role: UserIcon,
  timeline: ClockIcon,
  stack: LayersIcon,
  ai: SparklesIcon,
} satisfies Record<MetaIcon, unknown>;

const RESULT_ICONS = {
  a11y: AccessibilityIcon,
  performance: GaugeIcon,
  bundle: PackageIcon,
  coverage: ShieldCheckIcon,
} satisfies Record<ResultIcon, unknown>;

function isDirectVideo(url: string) {
  return /\.(mp4|webm)(\?|$)/i.test(url);
}

export default function CaseStudyPage() {
  useDocumentTitle('Case study');

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-20">
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="flex flex-col gap-6">
        <p className="type-caption tracking-widest text-accent-subtle-fg uppercase">
          {hero.eyebrow}
        </p>
        <h1 className="type-display-lg text-balance">{hero.title}</h1>
        <p className="type-body-lg text-pretty text-fg-muted">{hero.summary}</p>

        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map((m) => {
            const Icon = META_ICONS[m.icon];
            return (
              // A <dl> group may only hold <dt>/<dd>, so the icon lives inside the <dt>.
              <div
                key={m.label}
                className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-5"
              >
                <dt className="flex flex-col gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent-subtle text-accent-subtle-fg">
                    <Icon className="size-5" />
                  </span>
                  <span className="type-caption text-fg-muted uppercase">{m.label}</span>
                </dt>
                <dd className="type-body-sm text-pretty">{m.value}</dd>
              </div>
            );
          })}
        </dl>

        <div className="flex flex-wrap gap-3">
          <Link to={links.liveApp} className={buttonVariants()}>
            Open the app
          </Link>
          <a href={links.storybook} className={buttonVariants({ variant: 'secondary' })}>
            Storybook
          </a>
          <a
            href={links.figma}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'secondary' })}
          >
            Figma file<span className="sr-only"> (opens in a new tab)</span>
          </a>
          {links.repo && (
            <a
              href={links.repo}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'ghost' })}
            >
              Source code<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </header>

      {/* ── Walkthrough video ────────────────────────────── */}
      <Section eyebrow="Animated walkthrough · 1:43" title="Watch it come together">
        {links.video ? (
          isDirectVideo(links.video) ? (
            <VideoPlayer
              src={links.video}
              poster={links.videoPoster ?? undefined}
              title="One token: Figma → code → Storybook"
              subtitle="Animated walkthrough · UI recreated, values from the real build"
              chapters={links.videoChapters}
              captions={links.videoCaptions ? { src: links.videoCaptions } : undefined}
            />
          ) : (
            <iframe
              src={links.video}
              title="Atlas walkthrough video"
              allow="fullscreen; picture-in-picture"
              loading="lazy"
              className="aspect-video w-full rounded-lg border border-border"
            />
          )
        ) : (
          <Placeholder>
            Add a 2-minute Loom or Screen Studio walkthrough: change a token in Figma → run{' '}
            <code className="type-code">/sync-tokens</code> → watch Storybook update. Set{' '}
            <code className="type-code">links.video</code> in content.ts.
          </Placeholder>
        )}
      </Section>

      {/* ── Problem ──────────────────────────────────────── */}
      <Section eyebrow="01" title={problem.heading}>
        <Card>
          <CardContent className="flex flex-col gap-4 type-body-lg text-pretty text-fg-muted">
            {problem.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      {/* ── AI workflow ──────────────────────────────────── */}
      <Section eyebrow="02" title="How I used AI, and where I overrode it">
        <Card className="overflow-hidden">
          <CardContent>
            <p className="type-body-lg text-pretty text-fg-muted">{aiWorkflow.intro}</p>
          </CardContent>
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full text-left type-body-sm">
              <caption className="sr-only">Guardrails around AI-generated work</caption>
              <thead className="bg-surface-sunken text-fg-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 type-label">
                    Guardrail
                  </th>
                  <th scope="col" className="px-4 py-3 type-label">
                    What it catches
                  </th>
                </tr>
              </thead>
              <tbody>
                {aiWorkflow.guardrails.map((g) => (
                  <tr key={g.name} className="border-t border-border">
                    <th scope="row" className="px-4 py-3 font-medium whitespace-nowrap">
                      {g.name}
                    </th>
                    <td className="px-4 py-3 text-fg-muted">{g.catches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <ol className="flex flex-col gap-4">
          {aiWorkflow.overrides.map((o, i) => {
            const Icon = OVERRIDE_ICONS[o.icon];
            return (
              <li key={o.title}>
                <Card>
                  <CardContent className="flex gap-4">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-accent-subtle-fg">
                      <Icon className="size-5" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <Badge tone="accent" className="self-start">
                        Override {i + 1}
                      </Badge>
                      <h3 className="mt-1 type-heading-sm">{o.title}</h3>
                      <p className="type-body-sm text-fg-muted">{o.body}</p>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* ── Approach ─────────────────────────────────────── */}
      <Section eyebrow="03" title="One pipeline, generated end to end">
        <PipelineDiagram />
        <ul className="grid gap-4 sm:grid-cols-2">
          {decisions.map((d) => (
            <li key={d.title}>
              <Card className="h-full">
                <CardHeader className="pb-5">
                  <CardTitle>{d.title}</CardTitle>
                  <CardDescription>{d.body}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Proof: live token stats ──────────────────────── */}
      <Section eyebrow="04" title="The system, by the numbers">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Semantic color roles', value: `${semanticRoles} × 2 modes` },
            { label: 'Text styles (Figma = code)', value: String(textStyles) },
            { label: 'Contrast checks passing', value: `${contrastPassing}/${contrastChecks}` },
            { label: 'Lowest text contrast', value: `${lowestText}:1` },
          ].map((s) => (
            <div
              key={s.label}
              className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-5"
            >
              <dt className="type-caption text-fg-muted">{s.label}</dt>
              <dd className="type-display-md text-fg">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="type-body-sm text-fg-muted">
          These numbers are read from the generated token file at build time, not typed by hand.
        </p>
      </Section>

      {/* ── Figma ────────────────────────────────────────── */}
      <Section eyebrow="05" title="Figma and code stay in lockstep">
        <Card className="overflow-hidden">
          <CardContent>
            <p className="type-body-lg text-pretty text-fg-muted">
              Figma variables carry the same names and CSS code syntax as the code, text styles
              match the <code className="type-code">type-*</code> utilities, and Code Connect maps
              component props so Dev Mode shows the real React snippet.
            </p>
          </CardContent>
          <iframe
            src={links.figmaEmbed}
            title="Atlas components in Figma, light and dark review sheet"
            loading="lazy"
            allowFullScreen
            className="aspect-[16/10] w-full border-t border-border"
          />
        </Card>
      </Section>

      {/* ── Screens ──────────────────────────────────────── */}
      <Section eyebrow="06" title="Four modules, every state designed">
        <ul className="grid gap-4 sm:grid-cols-2">
          {SCREENS.map((s) => (
            <li key={s.to}>
              <Card interactive className="h-full">
                <CardHeader className="pb-5">
                  <CardTitle>
                    <Link to={s.to} className="after:absolute after:inset-0">
                      {s.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>{s.note}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Tools ────────────────────────────────────────── */}
      <Section eyebrow="07" title="Built with">
        <ToolsUsed />
      </Section>

      {/* ── Results ──────────────────────────────────────── */}
      <Section eyebrow="08" title="Results">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {results.map((r) => {
            const Icon = RESULT_ICONS[r.icon];
            return (
              <div
                key={r.label}
                className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-5"
              >
                <dt className="flex flex-col gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent-subtle text-accent-subtle-fg">
                    <Icon className="size-5" />
                  </span>
                  <span className="type-caption text-fg-muted">{r.label}</span>
                </dt>
                <dd className={r.value ? 'type-display-md' : 'type-body-sm text-fg-muted'}>
                  {r.value ?? 'Measuring'}
                </dd>
                {r.note && <dd className="type-caption text-fg-muted">{r.note}</dd>}
              </div>
            );
          })}
        </dl>
      </Section>

      {/* ── Next ─────────────────────────────────────────── */}
      <Section eyebrow="09" title="What’s next">
        <Card>
          <CardContent>
            <ul className="flex list-disc flex-col gap-2 pl-5 type-body-md text-fg-muted marker:text-primary">
              {nextSteps.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </Section>
    </article>
  );
}
