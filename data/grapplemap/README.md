# GrappleMap data

`GrappleMap.txt` is the database from [GrappleMap](https://github.com/Eelis/GrappleMap) by Eelis van der Weegen and contributors: no-gi grappling positions and transitions, recorded as two 3D stick figures.

- **License:** public domain ("All authors involved in the creation of the contents of this package have agreed to release their respective contributions into the Public Domain.")
- **Copied from:** commit `032c8f91809786b7b784852abd07cf3e10c0ea35` (2020-03-14), unchanged.
- **Scope:** the author describes it as a no-gi map; gi-specific techniques are left out. It draws on wrestling, BJJ, judo, sambo and others.

## Format

Each entry is a name (`\n` marks line breaks), optional `tags:`, `ref:` and `properties:` lines, then one or more frames. A frame is four indented lines of base-62 text: 2 players × 23 joints × x, y, z, two characters per coordinate, millimetres, x and z offset by 2 m. One frame = a position; more than one = a transition.

## Build

`npm run grapplemap` (scripts/build-grapplemap.mjs) turns it into `src/features/positions/server/grapplemap.generated.json`, matching each transition's first and last frame to a named position the way GrappleMap's own loader does (turn, shift, mirror, swap players). Unmatched ends become unnamed positions. `npm run grapplemap:check` fails if the JSON is stale.
