# ADR 0003: Base UI for interactive behavior, our tokens for everything visual

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

The Figma library has 12 components that aren't in code yet, and the hardest ones (Select, Dialog, Tooltip, Toast, Tabs) are mostly _behavior_: focus trapping, roving focus, type-ahead, collision-aware positioning, portals, ARIA wiring. Writing those from scratch is slow and risky; adopting a styled kit (MUI, Chakra) would throw away the token system.

## Options considered

| Option                         | For                                                                                                                                                              | Against                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Base UI** (`@base-ui/react`) | Unstyled; from the Radix / Floating UI / MUI authors; stable since v1.0 (Dec 2025); shadcn/ui's default primitive layer since July 2026; funded full-time by MUI | Newer than Radix, so there are fewer existing apps and posts about it |
| Radix Primitives               | Most widely deployed; huge ecosystem                                                                                                                             | Release pace slowed after the acquisition; the momentum has moved     |
| React Aria Components          | Deepest a11y + i18n; Adobe-backed                                                                                                                                | More verbose, hooks-first API                                         |
| Hand-rolled                    | Full control                                                                                                                                                     | Months of a11y edge cases                                             |

## Decision

- **Base UI owns behavior; we own the look.** Each `components/ui/*` component wraps Base UI parts and styles them with our semantic Tailwind classes.
- **States are styled through Base UI's data attributes** with Tailwind `data-*` variants (`data-checked:bg-primary`, `data-highlighted:bg-surface-sunken`, `data-popup-open:rotate-180`, `data-starting-style:opacity-0`). There's no state-to-class mapping in JS.
- **Figma anatomy = Base UI anatomy.** Figma layers are named after Base UI parts (`Select.Trigger`, `Select.Item`, `Checkbox.Indicator`, …), and variant values use the data-attribute names (`highlighted`, `active`, `pressed`). A designer, a developer and Claude all use the same words.
- **Public APIs stay ours.** For example, `<Select label items hint error>` hides the Base UI part tree from feature code, which also makes a future library swap cheap.
- Global setup: the app root has `isolation: isolate` (`.root`) and `body { position: relative }`, as Base UI's quick start recommends.

## Consequences

- Built on Base UI: Checkbox, Switch, Select, Tabs, ToggleGroup, Tooltip, Toast, Progress, Dialog + ConfirmDialog (AlertDialog), Slider, RadioGroup, Menu, Popover, Accordion.
- Base UI parts accept `className` as a string or a function. Our wrappers narrow it to `string` to keep the API simple.
- For resumes and recruiters, this is a "shadcn/ui-style architecture on Base UI". The pattern carries over directly to teams using Radix.
