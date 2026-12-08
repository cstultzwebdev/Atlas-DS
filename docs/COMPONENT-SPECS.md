# Component specs: Figma → Tailwind

Interactive components are built on **[Base UI](https://base-ui.com)** (ADR 0003). Figma layer names are Base UI part names, and state variants use Base UI's data-attribute names, so `state=highlighted` in Figma is `data-highlighted:` in Tailwind.

Every Figma component in [Atlas Design System](https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf) (Components page) with the exact Tailwind classes it maps to. Variant properties use the same names and values as the React `cva` props.

## The naming rule

**Take a Figma name, replace `/` with `-`, and you have the Tailwind name.**

| Figma                           | Tailwind theme var                  | Utility                               |
| ------------------------------- | ----------------------------------- | ------------------------------------- |
| `color/surface-raised`          | `--color-surface-raised`            | `bg-surface-raised`                   |
| `color/fg-muted`                | `--color-fg-muted`                  | `text-fg-muted`                       |
| `color/gray/500` (primitive)    | `--color-gray-500`                  | `bg-gray-500` _(avoid in components)_ |
| `spacing/4`                     | `calc(var(--spacing) * 4)`          | `p-4`, `gap-4`, `size-4`              |
| `spacing/0_5`                   | `calc(var(--spacing) * 0.5)`        | `p-0.5`. Figma forbids `.` in names.  |
| `radius/lg`                     | `--radius-lg`                       | `rounded-lg`                          |
| `shadow/md` (effect style)      | `--shadow-md`                       | `shadow-md`                           |
| `type/body-sm` (text style)     | `@utility type-body-sm`             | `type-body-sm`                        |
| `text/sm`, `font-weight/medium` | `--text-sm`, `--font-weight-medium` | `text-sm`, `font-medium`              |

Dev Mode shows each variable's code syntax, e.g. `var(--color-surface)`. Paddings, gaps and fixed sizes are bound to `spacing/*`, so Dev Mode tells you the class directly.

> Dark mode = tokens: every color in every component is bound to a `Semantic` role, and `Semantic` has **Light / Dark** variable modes (33 roles; `ring-subtle` carries 40% alpha for the field focus halo). Components inherit the mode of their frame (Appearance → Semantic), like `.dark` in code; there is no `mode` property.
>
> **Property rules (Figma = React):** real props keep their React names and values (`disabled`, `error`, `indeterminate`, `side`, `tone`, `hint`); interaction-only states without a prop live in `state` (`hover`, `focused`, `highlighted`, `dragging`). Default variants match code defaults (Button/IconButton/Spinner/Progress/Avatar `size=md`). The one intentional inversion: Figma's `showLabel` boolean ↔ React `hideLabel` (Figma booleans can only show layers); Code Connect inverts it.

---

## Actions

### Button — `3:77` · ✅ in code

| Prop                                                        | Values                                                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `variant`                                                   | `primary` · `secondary` · `ghost` · `danger` · `success` · `warning` · `info` |
| `size`                                                      | `sm` (`h-8 px-3`) · `md` (`h-10 px-4`) · `lg` (`h-12 px-6 type-heading-sm`)   |
| `state`                                                     | `default` · `hover` _(handoff only, CSS in code)_                             |
| `label`, `loading`, `leadingIcon`, `trailingIcon` (+ swaps) |                                                                               |

Base: `inline-flex items-center justify-center gap-2 rounded-md type-label disabled:opacity-50`

- primary `bg-primary text-primary-fg shadow-sm hover:bg-primary-hover`
- success / warning / info `bg-{tone} text-{tone}-fg shadow-sm hover:bg-{tone}-hover` (same shape as danger; light: 700 bg + white text, dark: 400 bg + gray-950 text; all ≥ 4.5:1)
- secondary `border border-border-strong bg-surface text-fg shadow-sm hover:bg-surface-sunken`
- ghost `text-fg hover:bg-surface-sunken`
- danger `bg-danger text-danger-fg shadow-sm hover:bg-danger-hover`
- Icons: `size-4` (sm/md) · `size-5` (lg)

### IconButton — `9:194` · ✅ in code as `<Button size="icon">`

`variant` same as Button · `size` `sm` `size-8` / `md` `size-10` / `lg` `size-12` · icon `size-4` / `size-5` / `size-6` · `icon` swap. **Always** pass `aria-label`.

> Code today only has `size="icon"` (= md). Add `icon-sm` / `icon-lg` sizes to match.

## Display

### Badge — `3:90` · ✅

`tone`: `neutral` `accent` `success` `warning` `danger` `info`
Base `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 type-caption`; tone → `bg-{tone}-subtle text-{tone}-subtle-fg` (neutral: `bg-surface-sunken text-fg-muted ring-1 ring-inset ring-border`).

### Card — `9:291` · ✅

`elevation` `flat` | `raised` (`shadow-md`) · `state` `default` | `hover` (= `interactive`) · `title`, `description`, `showHeader`, `showBadge`, `showContent`, `showFooter`

- Root `w-90 rounded-lg border border-border bg-surface overflow-hidden`
- Header `flex flex-col gap-1.5 p-5` · Content `px-5 pb-5 first:pt-5` (under a header the header supplies the top spacing; with no header Content pads all four sides equally; in Figma, Header and Content sit in a `Main` frame with a -20 gap so the two 20px paddings overlap, and `showHeader` off leaves Content's own 20 on top) · Title `type-heading-md` · Description `type-body-sm text-fg-muted`
- Footer `flex items-center gap-2 border-t border-border px-5 py-3`
- Hover: `hover:border-border-strong hover:shadow-md`

### Spinner — `9:301` · ✅

`size` `sm` `size-4` / `md` `size-6` / `lg` `size-10`. `animate-spin`, `currentColor`, track at 25% opacity.

### Skeleton — `9:305` · ✅

`shape` `text` `h-4 w-60` / `block` `h-24 w-60` / `circle` `size-10 rounded-full`. Base `animate-pulse rounded-md bg-surface-sunken`.

### StateMessage — `9:340` · ✅

`tone` `neutral` | `danger` · `title`, `description`, `showAction`
Root `flex w-120 flex-col items-center gap-1 rounded-lg border border-dashed border-border-strong px-6 py-12 text-center` · icon circle `mb-3 grid size-12 place-items-center rounded-full bg-surface-sunken` (danger: `bg-danger-subtle text-danger-subtle-fg`) · action wrapper `pt-5`.

## Forms

### Input — `10:131` · ✅

`state` `default` · `focus` · `error` · `disabled` · `label`, `placeholder`, `message`, `showLabel`, `showMessage`, `leadingIcon` (+ swap)

- Wrapper `flex w-80 flex-col gap-1.5` · Label `type-label text-fg`
- Field `h-10 w-full rounded-md border border-border-input bg-surface px-3 type-body-md text-fg placeholder:text-fg-subtle`
- Focus `focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/40`
- Error `aria-invalid:border-danger` · message `type-body-sm text-danger` (hint: `text-fg-muted`)
- Disabled `disabled:bg-surface-sunken disabled:opacity-60`
- Leading icon `size-4 text-fg-subtle`, field gets `pl-9`

### Textarea — `10:152` · 🆕 build

Same API and states as Input. Field `min-h-24 px-3 py-2 resize-y`.

### Select — `10:181` · ✅ Base UI

Same states and API as Input (`value` instead of `placeholder`). Trigger = Input field + `chevron-down` icon (`size-4 text-fg-muted`) on the right. Built on Base UI `Select` (`<Select label items value onValueChange placeholder hint error>`). Trigger states: `data-popup-open:border-ring`, Icon `data-popup-open:rotate-180`, Value `data-placeholder:text-fg-subtle`.

### Select.Item — `10:194` / Select.Popup — `10:195` · ✅ Base UI

Item `state` `default` · `highlighted` · `selected`: `flex items-center gap-2 rounded-md px-2 py-1.5 type-body-sm data-highlighted:bg-surface-sunken data-selected:type-label`; `Select.ItemIndicator` = check icon `text-primary`.
Popup `w-(--anchor-width) max-h-(--available-height) rounded-lg border border-border bg-surface-raised p-1 shadow-lg`, with enter/exit transitions on `data-starting-style` / `data-ending-style`. Positioner `sideOffset={4} alignItemWithTrigger={false}`.

### Checkbox — `10:240` · ✅ Base UI

`checked` `false` · `true` · `indeterminate` × `disabled` · `label`, `showLabel`
Row `inline-flex items-center gap-2 type-body-sm`; box `size-4 rounded-sm border border-border-input bg-surface`; checked `bg-primary text-primary-fg` + `check`/`minus` icon (`size-3.5`); disabled `opacity-50`. Base UI `Checkbox.Root` + `Checkbox.Indicator`: `data-checked:bg-primary data-indeterminate:bg-primary`; label wraps the root.

### Switch — `10:257` · ✅ Base UI

`checked` × `disabled` · `label`
`Switch.Root` `inline-flex h-5 w-9 items-center rounded-full p-0.5 bg-border-input data-checked:bg-primary`; `Switch.Thumb` `size-4 rounded-full bg-surface shadow-sm data-checked:translate-x-4`.

## Navigation

### Tabs.Tab — `11:123` / Tabs.List — `11:124` · ✅ Base UI

Tab `state` `default` · `hover` · `active`: `px-3 pt-2 pb-3 type-label text-fg-muted hover:text-fg data-active:text-fg`. List `relative flex gap-1 border-b border-border` + `Tabs.Indicator` `absolute -bottom-px left-(--active-tab-left) w-(--active-tab-width) h-0.5 bg-primary`.

### Toggle — `11:135` / ToggleGroup — `11:136` · ✅ Base UI

Container `inline-flex gap-1 rounded-lg bg-surface-sunken p-1`; Toggle (`pressed=false|true`) `rounded-md px-3 py-1.5 type-label text-fg-muted data-pressed:bg-surface data-pressed:text-fg data-pressed:shadow-sm`.

### NavLink — `11:149` · ✅ (inline in AppShell)

`state` `default` · `hover` · `active`: `rounded-md px-3 py-2 type-label text-fg-muted hover:text-fg aria-[current=page]:bg-surface-sunken aria-[current=page]:text-fg`. Worth extracting to `components/ui/NavLink`.

## Overlays & feedback

### Dialog — `11:205` · ✅ Base UI (`Dialog` + `ConfirmDialog` on AlertDialog)

`tone` `default` | `danger` · `title`, `description`, `showClose`
Panel `w-120 flex flex-col gap-4 rounded-xl border border-border bg-surface-raised p-6 shadow-lg`; header `flex items-start gap-4` (title `type-heading-lg`, close = IconButton ghost sm); description `type-body-md text-fg-muted`; footer `flex justify-end gap-3 pt-2`. Backdrop `absolute inset-0 bg-overlay/60` (new `color/overlay` role, absolute per Base UI's iOS guidance). Parts: `Dialog.Popup`, `Dialog.Title`, `Dialog.Description`, `Dialog.Close`, `Dialog.Backdrop`; `tone=danger` → `AlertDialog`.

### Tooltip — `11:222` · ✅ Base UI

`placement` `top` · `bottom` · `left` · `right` · `label`
Bubble `rounded-md bg-fg px-2 py-1 type-caption text-fg-inverse`; arrow 10×5 `bg-fg`. Show on hover **and** focus; `role="tooltip"` + `aria-describedby`.

### Toast — `11:268` · ✅ Base UI (`ToastProvider` + `useToast()`)

`tone` `neutral` · `success` · `warning` · `danger` · `info` · `title`, `description`, `showClose`
`flex w-90 items-start gap-3 rounded-lg border border-border bg-surface-raised p-4 shadow-lg`; icon `size-5 text-{tone}` (neutral `text-fg-muted`); title `type-heading-sm`; description `type-body-sm text-fg-muted`; close `size-4 text-fg-subtle`. Render inside an `aria-live` region.

### Progress — `11:281` · ✅ Base UI

`size` `sm` `h-1.5` / `md` `h-2` · `label`, `value`, `showLabel`
Label row `flex justify-between` (`type-label` / `type-body-sm text-fg-muted`); track `w-full overflow-hidden rounded-full bg-surface-sunken`; indicator `h-full rounded-full bg-primary` with `width: {value}%`. `role="progressbar"` + `aria-valuenow`.

## Added from Base UI's catalog

### Slider — `16:488` · ✅ Base UI

`state` `default` · `dragging` · `disabled` · `label`, `value`
`Slider.Root flex flex-col gap-2` › header (`Slider.Label type-label`, `Slider.Value type-body-sm text-fg-muted`) › `Slider.Control h-5` › `Slider.Track h-1.5 rounded-full bg-surface-sunken` › `Slider.Indicator bg-primary` + `Slider.Thumb size-4 rounded-full bg-surface shadow-sm ring-1 ring-border-strong data-dragging:ring-2 data-dragging:ring-primary`. Value display via `format` (Intl), e.g. `60s`.

### Radio — `16:503` / RadioGroup — `16:504` · ✅ Base UI

`checked` × `disabled` · `label`. `Radio.Root size-4 rounded-full border border-border-input bg-surface data-checked:border-primary data-checked:bg-primary`; `Radio.Indicator size-1.5 rounded-full bg-primary-fg`. Group `flex flex-col gap-3`, labelled by a caption via `aria-labelledby`.

### Accordion.Item — `16:530` / Accordion — `16:531` · ✅ Base UI

`open=false|true` · `title`, `content`. Item `border-b border-border`; `Accordion.Trigger flex w-full justify-between py-4 type-heading-sm` (chevron `group-data-panel-open:rotate-180`); `Accordion.Panel h-(--accordion-panel-height) transition-[height] data-starting-style:h-0 data-ending-style:h-0`, content `pb-4 type-body-sm text-fg-muted`. Root value is an array (`defaultValue={['id']}`, `multiple`).

### Menu.Item — `16:568` / Menu.Popup — `16:569` · ✅ Base UI

Item `state` `default` · `highlighted` · `disabled` · `label`, `shortcut`, `showIcon`, `icon` swap, `showShortcut`: `flex items-center gap-2 rounded-md px-2 py-1.5 type-body-sm data-highlighted:bg-surface-sunken data-disabled:opacity-50`; destructive = `text-danger`. Popup `w-56 rounded-lg border border-border bg-surface-raised p-1 shadow-lg`; `Menu.GroupLabel px-2 py-1.5 type-caption text-fg-subtle`; `Menu.Separator my-1 h-px bg-border`.

### Popover — `16:615` · ✅ Base UI

`side` `bottom` | `top` · `title`, `description`, `showClose`. `Popover.Popup w-72 rounded-lg border border-border bg-surface-raised p-4 shadow-lg`; `Popover.Title type-heading-sm`; `Popover.Description mt-1.5 type-body-sm text-fg-muted`; `Popover.Arrow` rotated square matching the popup border. Use it for interactive content; Tooltip is for hints only.

## More from Base UI's catalog (Nov 24, 2026)

All 🆕 = in Figma, not yet in code. Build with `/new-component <Name> <figma link>`.

| Component      | Node      | Figma properties         | Key Tailwind                                                                      |
| -------------- | --------- | ------------------------ | --------------------------------------------------------------------------------- |
| Avatar         | `32:655`  | `size=sm                 | md                                                                                | lg`, `initials`                                                                         | `size-6                   | 8                                                                 | 10 rounded-full bg-accent-subtle text-accent-subtle-fg` |
| Separator      | `32:658`  | `orientation=horizontal  | vertical`                                                                         | `h-px w-full bg-border` / `w-px self-stretch`                                           |
| Meter          | `32:683`  | `tone=primary            | success                                                                           | warning                                                                                 | danger`, `label`, `value` | track `h-2 rounded-full bg-surface-sunken`, indicator `bg-{tone}` |
| Collapsible    | `32:696`  | `open`, `label`          | panel `p-3 rounded-md bg-surface-sunken`, height via `--collapsible-panel-height` |
| ScrollArea     | `39:1016` | —                        | root `rounded-md border border-border`, thumb `rounded-full bg-border-strong`     |
| NumberField    | `35:686`  | `state=default           | focused`, `disabled`, `label`, `value`                                            | group `h-10 rounded-md border border-border-input`, buttons `size-10 bg-surface-sunken` |
| Fieldset       | `39:1262` | `legend`                 | `flex flex-col gap-4`, legend `type-heading-sm`                                   |
| CheckboxGroup  | `39:1263` | `legend`                 | parent checkbox + children `pl-6`                                                 |
| Combobox       | `35:773`  | `open`, `label`, `value` | input group like Input; popup like Select.Popup                                   |
| Autocomplete   | `35:803`  | `open`, `label`, `value` | as Combobox, no trigger/indicator                                                 |
| OTPField       | `35:835`  | `invalid`                | slots `size-10 h-12 rounded-md border type-heading-md`; invalid `border-danger`   |
| Toolbar        | `39:1624` | —                        | `inline-flex gap-1 rounded-lg border bg-surface p-1`, buttons `size-8 rounded-md` |
| Menubar        | `37:772`  | `open`                   | triggers `px-3 py-1.5 rounded-md data-popup-open:bg-surface-sunken`               |
| NavigationMenu | `37:804`  | `open`                   | popup `rounded-lg border bg-surface-raised p-2 shadow-lg`, links `rounded-md p-3` |
| Drawer         | `38:872`  | `side=right              | bottom`, `title`                                                                  | `bg-surface-raised p-6 shadow-lg`, right `rounded-l-xl`, bottom `rounded-t-xl` + handle |
| PreviewCard    | `40:1033` | `title`, `description`   | `w-70 rounded-lg border bg-surface-raised p-4 shadow-lg`                          |
| ContextMenu    | `40:1034` | —                        | popup = Menu.Popup, opens at the pointer                                          |

Property fixes made the same day: Tooltip `placement` → `side`; Input/Textarea/Select `state=error|disabled` → `error` + `disabled` booleans and `message` → `hint`; Checkbox `checked=indeterminate` → `indeterminate`; Slider/Menu.Item `state=disabled` → `disabled`; Menu.Item gained `tone=default|danger`.

## Framework parity batch (Dec 4, 2026)

Patterns every big UI framework ships (Bootstrap, PrimeNG, Angular Material) that Atlas didn't have yet. Names, props and classes follow Tailwind conventions, not the source framework's. All ✅ = in Figma **and** in code (`src/components/ui/<Name>/`), with stories, Code Connect templates (`*.figma.ts`) and Playground instances.

| Component      | Node                                      | Also known as                                                 | Figma properties                                | Code API · key Tailwind                                                                                                            |
| -------------- | ----------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Alert          | `89:1756`                                 | Bootstrap alert · PrimeNG Message · Material banner           | `tone=neutral                                   | info                                                                                                                               | success                                                                                                                                                | warning                                                                                                                                                | danger`, `title`, `description`, `showTitle`, `dismissible` | `<Alert tone title onDismiss>` · `flex gap-3 rounded-lg border p-4 bg-{tone}-subtle text-{tone}-subtle-fg`; danger is `role="alert"`, others `role="status"`                                 |
| Breadcrumb     | `89:1580` (item `89:1579`)                | Bootstrap breadcrumb · PrimeNG Breadcrumb                     | item `state=link                                | current`, `label`                                                                                                                  | `<Breadcrumb items showHome>` · `nav > ol.flex.gap-2`; links `type-body-sm text-fg-muted hover:text-fg`; last `aria-current="page" type-label text-fg` |
| Pagination     | `89:1605` (item `89:1604`)                | Bootstrap pagination · PrimeNG Paginator · Material paginator | item `state=default                             | hover                                                                                                                              | current`, `label`                                                                                                                                      | `<Pagination page pageCount onPageChange siblings>` · items `size-9 rounded-md`, current `bg-primary text-primary-fg`; `getPageRange()` is unit-tested |
| Stepper        | `89:1673` (step `89:1672`)                | Material stepper · PrimeNG Steps                              | step `status=complete                           | current                                                                                                                            | upcoming`, `step`, `title`, `description`                                                                                                              | `<Stepper steps current>` · indicator `size-8 rounded-full`; current `border-2 border-primary`; separators `h-0.5 bg-primary                           | bg-border`                                                  |
| Table          | `87:1476` (row `87:1475`, head `87:1398`) | Bootstrap table · PrimeNG Table · mat-table                   | row `state=default                              | hover                                                                                                                              | selected`; head `sort=none                                                                                                                             | asc                                                                                                                                                    | desc`                                                       | `Table / TableHeader / TableBody / TableRow selected / TableHead sort onSort / TableCell / TableCaption` · `aria-sort` on sortable heads                                                     |
| List           | `86:1444` (item `86:1443`)                | Bootstrap list-group · mat-list                               | item `state=default                             | hover                                                                                                                              | selected`, `title`, `description`, `meta`, `show*`                                                                                                     | `<List><ListItem title description meta leading trailing selected onClick/></List>` · `divide-y rounded-xl border`                                     |
| Chip           | `86:1328`                                 | Material chips · PrimeNG Chip                                 | `selected`, `label`, `leadingIcon`, `removable` | `<Chip selected onSelectedChange onRemove leadingIcon>` · `h-8 rounded-full border`; selected `border-primary bg-accent-subtle`    |
| Rating         | `86:1402` (star `86:1335`)                | PrimeNG Rating                                                | `value=0…5`                                     | `<Rating value onValueChange readOnly max>` · radiogroup with arrow keys; stars `fill-warning text-warning` / `text-border-strong` |
| ProgressCircle | `86:1415`                                 | mat-progress-spinner (determinate) · PrimeNG Knob             | `size=sm                                        | md                                                                                                                                 | lg`, `value`                                                                                                                                           | `<ProgressCircle value label size>` · `size-10                                                                                                         | 16                                                          | 24`, SVG arc `stroke-primary`on`stroke-surface-sunken`, `role="progressbar"`                                                                                                                 |
| FileUpload     | `88:1533` (+ item `88:1572`)              | PrimeNG FileUpload · Bootstrap form-file                      | `state=default                                  | dragover                                                                                                                           | error`, `title`, `hint`; item `status=uploading                                                                                                        | complete                                                                                                                                               | error`, `name`, `meta`                                      | `<FileUpload onFiles accept multiple maxSize error>` (label + hidden file input, drag events) · `border-dashed rounded-xl px-8 py-10`; `<FileUploadItem name size status progress onRemove>` |
| Calendar       | `88:1586` (day `88:1585`)                 | PrimeNG Calendar (inline) · Material datepicker               | day `state=default                              | hover                                                                                                                              | today                                                                                                                                                  | selected                                                                                                                                               | outside                                                     | disabled`, `day`                                                                                                                                                                             | `<Calendar value onValueChange min max weekStartsOn locale>` · ARIA grid, arrows/PageUp/PageDown/Home/End; `aria-selected` sits on the `gridcell` (not allowed on `button`); days `size-10 rounded-md`, today `ring-1 ring-primary`, selected `data-selected:bg-primary` |

New icons: `star`, `chevron-left`, `chevron-up`, `upload`, `calendar`, `file`, `home` (Figma `85:1318`–`85:1343`; code `icons.tsx`).

## Chatbot and video (Dec 6, 2026)

✅ in Figma and code. Chat parts live in `src/components/ui/Chat/`, the player in `src/components/ui/VideoPlayer/`.

| Component           | Node       | Figma properties    | Code API · key Tailwind                                                                                                                                                                                                                                                                                                |
| ------------------- | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat                | `165:2673` | — (composite)       | `<Chat messages onSend onRetry onClose onAttach typing suggestions title status disclaimer>` · `flex h-144 w-100 flex-col rounded-xl border bg-surface-raised shadow-lg`; header `px-4 py-3 border-b`; list `role="log" aria-live="polite" bg-surface p-4 gap-4 overflow-y-auto` (auto-scrolls); suggestions are Chips |
| Chat.Message        | `165:2575` | `role=assistant     | user`, `status=sent                                                                                                                                                                                                                                                                                                    | error`, `text`, `meta`, `showMeta`                                                                                                                                                                                                                                                                                | `<ChatMessage role status time onRetry speaker>` · bubble `px-3 py-2 type-body-sm rounded-xl`; assistant `rounded-bl-sm bg-surface-sunken` + bot avatar; user `rounded-br-sm bg-primary text-primary-fg`, right aligned; error: assistant `bg-danger-subtle`, user keeps its colors + `outline-2 outline-offset-2 outline-danger` (fading it failed AA), "Retry" in `text-danger`. `role` is the speaker (matches the Figma property and chat APIs), not the ARIA role |
| Chat.Typing         | `165:2576` | —                   | `<ChatTyping label>` · three `size-1.5 rounded-full bg-fg-muted animate-bounce` dots, staggered, `motion-reduce:animate-none`, sr-only label                                                                                                                                                                           |
| Chat.Composer       | `165:2661` | `state=default      | focused`, `disabled`, `placeholder`, `showAttach`                                                                                                                                                                                                                                                                      | `<ChatComposer onSend onAttach placeholder label disabled>` · `flex items-end gap-1 rounded-xl border border-border-input bg-surface p-1.5`, focus = `border-primary` + `outline-ring-subtle` halo; textarea `[field-sizing:content] max-h-36`; Enter sends, Shift+Enter breaks a line; Send disabled while empty |
| ChatLauncher        | `165:2672` | `open`, `showBadge` | `<ChatLauncher open onOpenChange unread aria-controls>` · `fixed right-6 bottom-6 size-14 rounded-full bg-primary shadow-lg`, `aria-expanded`; badge `size-5 bg-danger ring-2 ring-bg`                                                                                                                                 |
| VideoPlayer         | `170:2819` | `state=poster       | playing                                                                                                                                                                                                                                                                                                                | paused                                                                                                                                                                                                                                                                                                            | loading                                                                                                                                                                                                                                                                                                                                                                                                                                                                | error`, `title`, `subtitle`, `time`, `caption`, `showCaptions`, `showTitle` | `<VideoPlayer src poster title subtitle captions chapters speeds>` · `figure.aspect-video.rounded-xl.bg-media.text-media-fg`; controls `bg-media/60 px-4 py-3`, auto-hide after 2.5 s while playing; seek = transparent range input over `bg-media-track` / `bg-primary` / `bg-media-fg` thumb; speed button cycles 1× → 0.5× → 0.25× → 1.5×; captions via `<track kind="captions">`; keys Space/K, ←/→, J/L, M, C, F |
| VideoPlayer.Chapter | `170:2830` | `state=default      | active`, `time`, `title`                                                                                                                                                                                                                                                                                               | rendered by `chapters` · `rounded-lg px-3 py-2 hover:bg-surface-sunken`; active `aria-current bg-accent-subtle text-accent-subtle-fg`; chapter ticks also mark the seek bar                                                                                                                                       |

New tokens: `color/media` (black), `media-fg` (white), `media-muted` (gray-300), `media-track` (white 30%). Same value in both modes: video doesn't change with the theme. Contrast gate: `media-fg` and `media-muted` on `media` (54 pairs, all pass). New icons: `message-circle`, `send`, `paperclip`, `sparkles`, `play`, `pause`, `volume-2`, `volume-x`, `maximize`, `captions`, `rotate-ccw`.

## Icons — section `8:94`

`icon/search` `x` `check` `chevron-down` `chevron-right` `chevron-left` `chevron-up` `arrow-right` `plus` `minus` `info` `alert-triangle` `check-circle` `sun` `moon` `menu` `star` `upload` `calendar` `file` `home` `message-circle` `send` `paperclip` `sparkles` `play` `pause` `volume-2` `volume-x` `maximize` `captions` `rotate-ccw`, and since Dec 8: `compass` `network` `circle-help` `timer` `contrast` `palette` `type` `eye` `user` `clock` `layers` `accessibility` `gauge` `package` `shield-check` `arrow-left-right` `route` (49 in all). 20px on a 24 grid, 2px stroke, round caps, so `lucide-react` is a drop-in match in code. Stroke bound to `color/fg` (= `currentColor`).

## BarChart — `755:3273` (row `761:3411`) · ✅ in Figma and code (Dec 8, 2026)

Ranked horizontal bars for one series. `title` (names the series, so no legend), `description`, `data: {label, value, detail?}[]`, `max` (100 for percentages), `format`, `sort` (default true; `false` keeps the given order, e.g. years or "Other" last), `source`, `labelHeader`, `valueHeader`.

- Row `grid grid-cols-[minmax(7rem,11rem)_1fr] gap-3 px-2 py-1.5 rounded-md` · label `type-body-sm text-fg` · bar `h-5 rounded-r-sm bg-primary` (one color for every bar; square at the baseline, rounded data-end) · value `type-label text-fg tabular-nums` at the tip (text tokens, never the bar color)
- Root `<figure>` is a card surface: `rounded-lg border border-border bg-surface p-5` (reads on the page texture)
- Hover highlights the row (`bg-surface-sunken`) and dims the rest (`opacity-60`); `detail` shows beside the value
- **Show table** toggle renders the same data with Table parts, so no value depends on color or hover
- Figma: `title`, `description`, `showDescription`, `source`, `showSource`; `BarChart.Row` has `state=default|hover|dimmed` and `label`, `value`, `detail`. Bar length is data, so the main component draws its rows as plain frames to scale. Sample content is the real IBJJF 2023 dataset from `src/mocks/insights.ts`.

## Timeline — `755:3240` (item `755:3239`) · ✅ in Figma and code (Dec 8, 2026)

`items: {id, date, dateTime?, title, description?, tag?, footer?}[]`, `headingLevel` (default h3). An `<ol>`; each `<li>` is `grid grid-cols-[1.25rem_1fr] gap-x-4`.

- Rail: dot `size-3 rounded-full bg-primary ring-4 ring-accent-subtle`, connector `w-px bg-border` (none after the last item)
- Content: `<time>` `type-label text-fg-muted tabular-nums` + Badge `tag` · title `type-heading-sm` · description `type-body-sm text-fg-muted max-w-prose` · `pb-8` between items
- Figma: `Timeline.Item` has `last`, `date`, `title`, `description`, `showDescription` (hides a wrapper, never the text layer), `showTag`, and an exposed Badge for the tag label. Sample content is three real events from the Insights history.

## Logo — `755:3212` · ✅ in Figma and code (Dec 8, 2026)

The Atlas mark: tile `fill-primary`, globe and core `primary-fg` (meridians at 50%). `<Logo className="size-7" />` in the header (no label, the wordmark names it); `<Logo label="Atlas" />` standalone. primary-fg on primary is held to 4.5:1 by the token gate for every Theme Studio brand. Code Connect: `Logo.figma.ts`.

## Combobox — `35:773` · ✅ in code since Dec 8, 2026

`<Combobox label items={[{ value, label, group? }]} value onValueChange placeholder hint error emptyMessage />` on Base UI Combobox. InputGroup `h-10 rounded-md border border-border-input bg-surface`; Clear and Trigger buttons (`size-7`, labelled "Clear {label}" / "Show {label} options"); popup `rounded-lg border bg-surface-raised shadow-lg`, list `max-h-[min(20rem,var(--available-height))]`; optional groups with sticky `type-caption text-fg-muted` headings; "No matches." empty state. Figma gained `showClear` (on), `showLeadingIcon` (off: the code has none) and a group heading in the open popup. Used by Train › Path finder. Code Connect: `Combobox.figma.ts`.

## App patterns (Use cases › Patterns, Dec 8, 2026)

Built from the live site's feature code, with real content:

| Pattern                    | Node       | Overrides                                                    | Code                                                       |
| -------------------------- | ---------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| App / Stick figure         | `758:1655` | `state=default\|tap`, `showMarkers`, `result`                | `<StickFigure pose tones highlight markers />` (positions) |
| App / Position card        | `758:1656` | `name`, `connections`, `tags`, exposed Badge + Stick figure  | `<PositionCard position />`                                |
| App / Path finder controls | `758:1723` | instances of Combobox, IconButton, Chip, ToggleGroup, Switch | `<PathFinder />` (train)                                   |

---

**Status:** every component in the Figma file now exists in code except **Textarea** (same API as Input; add `<textarea>` + `min-h-24`). The Train page uses ToggleGroup, Slider, Switch, Progress, Popover, ConfirmDialog and Toast together; the theme toggle uses Tooltip.
