/**
 * Quiz questions generated from the GrappleMap graph. Pure and seeded: the same kind, family and
 * seed always give the same question, so a question URL can be cached and a test can pin one.
 * Runs in netlify/functions/quiz.ts and in the MSW mock, like the positions API.
 */
import {
  decodePose,
  FAMILIES,
  transitionView,
  type Family,
  type GrappleMapData,
} from './grapplemap';
import { pick, rng, shuffle } from './random';

export const QUIZ_KINDS = ['name-position', 'moves-from', 'where-next', 'which-move'] as const;
export type QuizKind = (typeof QUIZ_KINDS)[number];

export interface QuizFigure {
  label: string;
  pose: number[];
}

export interface QuizOption {
  id: string;
  label: string;
  /** Set when the option is a position, so it can be shown as a picture. */
  pose?: number[];
}

export interface QuizQuestion {
  /** kind:family:seed, stable for a given question. */
  id: string;
  kind: QuizKind;
  prompt: string;
  /** Still pictures to show with the prompt (0–2). */
  figures: QuizFigure[];
  /** A move to play with the prompt. */
  /** `actor`: who makes the move (drawn in the primary colour), when known. */
  animation: { label: string; frames: number[][]; actor: 0 | 1 | null } | null;
  options: QuizOption[];
  answers: string[];
  /** More than one right answer: pick them all, then check. */
  multiple: boolean;
  /** Played after answering, e.g. the move that was the answer. */
  reveal: { label: string; frames: number[][]; actor: 0 | 1 | null } | null;
  /** Explore page to read more. */
  learnMore: { id: string; name: string };
}

export interface QuestionParams {
  kind?: QuizKind;
  family?: Family;
  seed: number;
}

// ── names ────────────────────────────────────────────────────────────────────

/** "side ctrl w/ crossface" → "Side ctrl w/ crossface" (same rule as the UI's displayName). */
const title = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const key = (name: string) => name.trim().toLowerCase().replace(/\s+/g, ' ');
/** Skip placeholders ("...") and one-word moves too generic to quiz on ("sweep", "finish"). */
const quizzableMove = (name: string) => /\s/.test(name.trim()) && !/^\.+/.test(name.trim());
const quizzablePosition = (name: string) => name.trim().length > 2 && !/^\.+/.test(name.trim());

// ── generator ────────────────────────────────────────────────────────────────

export function createQuiz(data: GrappleMapData) {
  type Pos = GrappleMapData['positions'][number];
  type Move = {
    t: GrappleMapData['transitions'][number];
    reversed: boolean;
    from: string;
    to: string;
  };

  const byId = new Map(data.positions.map((p) => [p.id, p]));
  const nameOf = (id: string) => byId.get(id)?.name ?? '';
  const named = data.positions.filter((p) => p.named && quizzablePosition(p.name));
  const isNamed = new Set(named.map((p) => p.id));

  // Every playable direction of every move between two named positions.
  const moves: Move[] = [];
  for (const t of data.transitions) {
    if (!quizzableMove(t.name)) continue;
    const dirs = t.properties.includes('bidirectional') ? [false, true] : [false];
    for (const reversed of dirs) {
      const [from, to] = reversed ? [t.to.id, t.from.id] : [t.from.id, t.to.id];
      if (from !== to && isNamed.has(from) && isNamed.has(to))
        moves.push({ t, reversed, from, to });
    }
  }
  const movesFrom = new Map<string, Move[]>();
  for (const m of moves) movesFrom.set(m.from, [...(movesFrom.get(m.from) ?? []), m]);
  const allMoveNames = [...new Set(moves.map((m) => key(m.t.name)))];
  const moveLabel = new Map(moves.map((m) => [key(m.t.name), title(m.t.name.trim())]));

  const inFamily = (p: Pos | undefined, family?: Family) => !!p && (!family || p.family === family);
  const pose = (id: string) => decodePose(byId.get(id)!.pose);
  const figure = (id: string): QuizFigure => ({ label: title(nameOf(id)), pose: pose(id) });
  const view = (m: Move) => transitionView(m.t, m.reversed, 'from', nameOf);

  const pickFrames = (v: { frames: number[][]; actor: 0 | 1 | null }) => ({
    frames: v.frames,
    actor: v.actor,
  });

  /** Up to n positions for distractors: same family first, distinct names, not excluded. */
  function similarPositions(target: Pos, n: number, exclude: Set<string>, rand: () => number) {
    const seen = new Set([key(target.name), ...[...exclude].map((id) => key(nameOf(id)))]);
    const out: Pos[] = [];
    for (const pool of [named.filter((p) => p.family === target.family), named]) {
      for (const p of shuffle(pool, rand)) {
        if (out.length >= n) return out;
        if (exclude.has(p.id) || seen.has(key(p.name))) continue;
        seen.add(key(p.name));
        out.push(p);
      }
    }
    return out;
  }

  /** Up to n move names, from `preferred` first, never one in `exclude`. */
  function otherMoveNames(
    n: number,
    exclude: Set<string>,
    preferred: string[],
    rand: () => number,
  ) {
    const out: string[] = [];
    for (const pool of [shuffle(preferred, rand), shuffle(allMoveNames, rand)]) {
      for (const name of pool) {
        if (out.length >= n) return out;
        if (exclude.has(name) || out.includes(name)) continue;
        out.push(name);
      }
    }
    return out;
  }

  const builders: Record<
    QuizKind,
    (family: Family | undefined, rand: () => number) => Omit<QuizQuestion, 'id' | 'kind'> | null
  > = {
    /** A still: which position is it? */
    'name-position': (family, rand) => {
      const answer = pick(
        named.filter((p) => inFamily(p, family)),
        rand,
      );
      if (!answer) return null;
      const options = shuffle(
        [answer, ...similarPositions(answer, 3, new Set([answer.id]), rand)],
        rand,
      );
      return {
        prompt: 'Which position is this?',
        figures: [{ label: 'Mystery position', pose: pose(answer.id) }],
        animation: null,
        options: options.map((p) => ({ id: p.id, label: title(p.name) })),
        answers: [answer.id],
        multiple: false,
        reveal: null,
        learnMore: { id: answer.id, name: title(answer.name) },
      };
    },

    /** A position: click every move you can do from here. */
    'moves-from': (family, rand) => {
      const candidates = named.filter(
        (p) =>
          inFamily(p, family) &&
          new Set((movesFrom.get(p.id) ?? []).map((m) => key(m.t.name))).size >= 2,
      );
      const position = pick(candidates, rand);
      if (!position) return null;
      const own = new Set((movesFrom.get(position.id) ?? []).map((m) => key(m.t.name)));
      const right = shuffle([...own], rand).slice(0, Math.min(3, own.size));
      // Plausible wrong answers: moves out of positions of the same family.
      const nearby = moves
        .filter((m) => byId.get(m.from)?.family === position.family)
        .map((m) => key(m.t.name));
      const wrong = otherMoveNames(6 - right.length, own, nearby, rand);
      const options = shuffle([...right, ...wrong], rand);
      return {
        prompt: `Click the ${right.length} moves you can do from ${title(position.name)}.`,
        figures: [figure(position.id)],
        animation: null,
        options: options.map((n) => ({ id: n, label: moveLabel.get(n)! })),
        answers: right,
        multiple: true,
        reveal: null,
        learnMore: { id: position.id, name: title(position.name) },
      };
    },

    /** A move plays: where does it end up? Options are pictures. */
    'where-next': (family, rand) => {
      // Needs enough frames to show the start of the move without giving away the end.
      const move = pick(
        moves.filter((m) => m.t.frames.length >= 3 && inFamily(byId.get(m.from), family)),
        rand,
      );
      if (!move) return null;
      const end = byId.get(move.to)!;
      const { frames: played, actor } = view(move);
      // Other places the same start leads to are the most tempting wrong answers.
      const sameName = new Set(
        (movesFrom.get(move.from) ?? [])
          .filter((m) => key(m.t.name) === key(move.t.name))
          .map((m) => m.to),
      );
      const siblings = shuffle(
        [...new Set((movesFrom.get(move.from) ?? []).map((m) => m.to))].filter(
          (id) => !sameName.has(id) && id !== move.from,
        ),
        rand,
      ).slice(0, 2);
      const exclude = new Set([move.from, ...sameName, ...siblings]);
      const fill = similarPositions(end, 3 - siblings.length, exclude, rand).map((p) => p.id);
      const options = shuffle([move.to, ...siblings, ...fill], rand);
      return {
        prompt: `${title(move.t.name.trim())} from ${title(nameOf(move.from))}: where does it end up?`,
        figures: [],
        animation: {
          label: `The start of ${title(move.t.name.trim())}`,
          frames: played.slice(0, Math.max(2, Math.ceil(played.length * 0.6))),
          actor,
        },
        options: options.map((id) => ({ id, label: title(nameOf(id)), pose: pose(id) })),
        answers: [move.to],
        multiple: false,
        reveal: { label: title(move.t.name.trim()), frames: played, actor },
        learnMore: { id: move.to, name: title(nameOf(move.to)) },
      };
    },

    /** Two stills, start and end: which move connects them? */
    'which-move': (family, rand) => {
      const move = pick(
        moves.filter((m) => inFamily(byId.get(m.from), family)),
        rand,
      );
      if (!move) return null;
      const connecting = new Set(
        moves.filter((m) => m.from === move.from && m.to === move.to).map((m) => key(m.t.name)),
      );
      const fromHere = (movesFrom.get(move.from) ?? []).map((m) => key(m.t.name));
      const wrong = otherMoveNames(3, connecting, fromHere, rand);
      const right = key(move.t.name);
      const options = shuffle([right, ...wrong], rand);
      return {
        prompt: `Which move takes you from ${title(nameOf(move.from))} to ${title(nameOf(move.to))}?`,
        figures: [figure(move.from), figure(move.to)],
        animation: null,
        options: options.map((n) => ({ id: n, label: moveLabel.get(n)! })),
        answers: [right],
        multiple: false,
        reveal: { label: title(move.t.name.trim()), ...pickFrames(view(move)) },
        learnMore: { id: move.from, name: title(nameOf(move.from)) },
      };
    },
  };

  return {
    question({ kind, family, seed }: QuestionParams): QuizQuestion | null {
      const rand = rng(seed);
      const k = kind ?? pick(QUIZ_KINDS, rand)!;
      const q = builders[k](family, rand);
      return q && { id: `${k}:${family ?? 'all'}:${seed}`, kind: k, ...q };
    },
  };
}

export type Quiz = ReturnType<typeof createQuiz>;

export function parseQuestionParams(search: URLSearchParams): QuestionParams | { error: string } {
  const kind = search.get('kind') ?? undefined;
  const family = search.get('family') ?? undefined;
  const seed = Number(search.get('seed') ?? NaN);
  if (kind && !(QUIZ_KINDS as readonly string[]).includes(kind)) {
    return { error: `Unknown kind "${kind}". Use one of: ${QUIZ_KINDS.join(', ')}.` };
  }
  if (family && !(FAMILIES as readonly string[]).includes(family)) {
    return { error: `Unknown family "${family}". Use one of: ${FAMILIES.join(', ')}.` };
  }
  if (!Number.isInteger(seed) || seed < 0) return { error: 'seed must be a non-negative integer.' };
  return { kind: kind as QuizKind | undefined, family: family as Family | undefined, seed };
}
