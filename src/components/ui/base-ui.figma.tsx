/**
 * Code Connect for the Base UI-backed components added in one pass.
 * (Checkbox, Switch, Select and Tabs have their own files next to the component.)
 */
import figma from '@figma/code-connect';

import { Accordion } from './Accordion';
import { Button } from './Button';
import { ConfirmDialog, Dialog } from './Dialog';
import { Menu, MenuItem } from './Menu';
import { Popover } from './Popover';
import { Progress } from './Progress';
import { RadioGroup } from './RadioGroup';
import { Slider } from './Slider';
import { ToggleGroup } from './ToggleGroup';
import { Tooltip } from './Tooltip';

const FILE = 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=';

figma.connect(ToggleGroup, `${FILE}11-136`, {
  example: () => (
    <ToggleGroup
      label="Mode"
      items={[
        { value: 'learn', label: 'Learn' },
        { value: 'quiz', label: 'Quiz' },
        { value: 'train', label: 'Train' },
      ]}
    />
  ),
});

figma.connect(Tooltip, `${FILE}11-222`, {
  props: {
    content: figma.string('label'),
    side: figma.enum('side', { top: 'top', bottom: 'bottom', left: 'left', right: 'right' }),
  },
  example: ({ content, side }) => (
    <Tooltip content={content} side={side}>
      <Button variant="ghost" size="icon" aria-label={content}>
        …
      </Button>
    </Tooltip>
  ),
});

figma.connect(Progress, `${FILE}11-281`, {
  props: {
    label: figma.string('label'),
    size: figma.enum('size', { sm: 'sm', md: 'md' }),
    hideLabel: figma.boolean('showLabel', { true: undefined, false: true }),
  },
  example: ({ label, size, hideLabel }) => <Progress label={label} size={size} hideLabel={hideLabel} value={60} />,
});

figma.connect(Dialog, `${FILE}11-205`, {
  variant: { tone: 'default' },
  props: { title: figma.string('title'), description: figma.string('description') },
  example: ({ title, description }) => (
    <Dialog trigger={<Button>Open</Button>} title={title} description={description} />
  ),
});

figma.connect(ConfirmDialog, `${FILE}11-205`, {
  variant: { tone: 'danger' },
  props: { title: figma.string('title'), description: figma.string('description') },
  example: ({ title, description }) => (
    <ConfirmDialog
      trigger={<Button variant="danger">Delete</Button>}
      title={title}
      description={description}
      tone="danger"
      confirmLabel="Delete"
      onConfirm={() => {}}
    />
  ),
});

figma.connect(Slider, `${FILE}16-488`, {
  props: { label: figma.string('label'), disabled: figma.enum('disabled', { true: true }) },
  example: ({ label, disabled }) => <Slider label={label} defaultValue={60} min={30} max={180} disabled={disabled} />,
});

figma.connect(RadioGroup, `${FILE}16-504`, {
  example: () => (
    <RadioGroup
      label="Round preset"
      items={[
        { value: 'short', label: 'Short (30s)' },
        { value: 'standard', label: 'Standard (60s)' },
        { value: 'long', label: 'Long (90s)' },
      ]}
    />
  ),
});

figma.connect(MenuItem, `${FILE}16-568`, {
  props: {
    label: figma.string('label'),
    shortcut: figma.boolean('showShortcut', { true: figma.string('shortcut'), false: undefined }),
    disabled: figma.enum('disabled', { true: true }),
    tone: figma.enum('tone', { default: undefined, danger: 'danger' }),
  },
  example: ({ label, shortcut, disabled, tone }) => (
    <MenuItem shortcut={shortcut} disabled={disabled} tone={tone}>
      {label}
    </MenuItem>
  ),
});

figma.connect(Menu, `${FILE}16-569`, {
  example: () => (
    <Menu trigger={<Button variant="secondary">Actions</Button>}>
      <MenuItem>New entry</MenuItem>
    </Menu>
  ),
});

figma.connect(Popover, `${FILE}16-615`, {
  props: {
    title: figma.string('title'),
    description: figma.string('description'),
    side: figma.enum('side', { bottom: 'bottom', top: 'top' }),
  },
  example: ({ title, description, side }) => (
    <Popover trigger={<Button variant="ghost">Info</Button>} title={title} description={description} side={side} />
  ),
});

figma.connect(Accordion, `${FILE}16-531`, {
  example: () => (
    <Accordion
      defaultValue={['entry']}
      items={[{ value: 'entry', title: 'What is an entry?', content: '…' }]}
    />
  ),
});
