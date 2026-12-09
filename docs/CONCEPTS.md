# Concept options

The starter is concept-neutral. Every concept below fits the same four modules (**Explore · Map · Quiz · Train**) and the same `Entry` schema with `related` links. Pick one and rename.

| Concept                      | Explore                 | Map (related)                   | Quiz                 | Train                     | Possible APIs                                           |
| ---------------------------- | ----------------------- | ------------------------------- | -------------------- | ------------------------- | ------------------------------------------------------- |
| **Guitar** (Fretboard Atlas) | Chords, scales          | Circle of fifths, chord ↔ key   | Name the note/chord  | Ear trainer, metronome    | Spotify/Apple Music previews, Web Audio, Web MIDI       |
| **Jiu-jitsu** (Guard Atlas)  | Positions, techniques   | Position → transition graph     | Name the position    | Round/drill timer         | YouTube Data API (technique clips), your own bjjdb data |
| **Night sky**                | Constellations, planets | Sky by season/location          | Identify the star    | Observing session planner | NASA APOD, Open-Meteo (cloud cover), sunrise/sunset     |
| **Coffee**                   | Origins, brew methods   | Flavor wheel                    | Name the flavor note | Brew timer                | Your own CMS (Sanity/Contentful)                        |
| **Cocktails**                | Drinks, spirits         | Family tree (sours, highballs…) | Name the drink       | Batch calculator          | TheCocktailDB                                           |

## How to swap the concept

1. Rename `Entry` / `Category` in `src/features/entries/schemas.ts` and update the mock data.
2. Rename the nav labels in `src/components/layout/AppShell.tsx`.
3. Optional brand shift: point the `primary` / `accent` / `ring` roles in `tokens/semantic.*.json` at another Tailwind ramp (copy its OKLCH values into `tokens/primitives.json`) → `npm run tokens`. The contrast gate tells you if the new accent works.
4. Add the API with `/add-api <provider> <docs-url>` in Claude Code.
