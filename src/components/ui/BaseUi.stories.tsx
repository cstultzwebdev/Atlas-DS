import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { Accordion } from './Accordion';
import { Button } from './Button';
import { ConfirmDialog, Dialog, DialogClose } from './Dialog';
import { InfoIcon, PlusIcon, SearchIcon, XIcon } from './icons';
import { Menu, MenuGroup, MenuItem, MenuSeparator } from './Menu';
import { Popover } from './Popover';
import { Progress } from './Progress';
import { RadioGroup } from './RadioGroup';
import { Slider } from './Slider';
import { useToast } from './Toast';
import { ToggleGroup } from './ToggleGroup';
import { Tooltip, TooltipProvider } from './Tooltip';

/**
 * Stories for the Base UI-backed components. Each one has an interaction test that exercises
 * the behavior Base UI provides (keyboard, focus, ARIA), with axe running on every story.
 * Popups are portaled to <body>, so those tests query `screen`, not `canvas`.
 */
const meta = {
  title: 'UI/Base UI components',
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const FIGMA = 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=';

export const ToggleGroupStory: Story = {
  name: 'ToggleGroup',
  parameters: { design: { type: 'figma', url: `${FIGMA}11-136` } },
  render: () => (
    <ToggleGroup
      label="Mode"
      items={[
        { value: 'learn', label: 'Learn' },
        { value: 'quiz', label: 'Quiz' },
        { value: 'train', label: 'Train' },
      ]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const quiz = canvas.getByRole('button', { name: 'Quiz' });
    await userEvent.click(quiz);
    await expect(quiz).toHaveAttribute('aria-pressed', 'true');
    // pressing the active option again keeps it pressed (segmented-control behavior)
    await userEvent.click(quiz);
    await expect(quiz).toHaveAttribute('aria-pressed', 'true');
  },
};

export const TooltipStory: Story = {
  name: 'Tooltip',
  parameters: { design: { type: 'figma', url: `${FIGMA}11-222` } },
  render: () => (
    <TooltipProvider>
      <Tooltip content="Search entries">
        <Button variant="secondary" size="icon" aria-label="Search">
          <SearchIcon className="size-5" />
        </Button>
      </Tooltip>
    </TooltipProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab(); // keyboard focus must open it too, not just hover
    await expect(canvas.getByRole('button', { name: 'Search' })).toHaveFocus();
    await waitFor(async () => expect(await screen.findByText('Search entries')).toBeVisible());
  },
};

function ToastDemo() {
  const { toast } = useToast();
  return (
    <div className="flex gap-2">
      <Button
        onClick={() =>
          toast({
            title: 'Progress saved',
            description: 'You can pick up where you left off.',
            tone: 'success',
          })
        }
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({ title: 'Connection lost', description: 'Retrying…', tone: 'warning' })
        }
      >
        Warning toast
      </Button>
    </div>
  );
}

export const ToastStory: Story = {
  name: 'Toast',
  parameters: { design: { type: 'figma', url: `${FIGMA}11-268` } },
  // No ToastProvider here: .storybook/preview.tsx already wraps every story in one, and a
  // second provider adds a second "Notifications" landmark (axe: landmark-unique).
  render: () => <ToastDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Success toast' }));
    await waitFor(async () => expect(await screen.findByText('Progress saved')).toBeVisible());
    // Base UI keeps the close button aria-hidden until the stack is expanded (hover/focus),
    // so the toast is announced without the extra button. Hover the toast, like a mouse user.
    await userEvent.hover(screen.getByRole('dialog', { name: 'Progress saved' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Dismiss notification' }));
    await waitFor(() => expect(screen.queryByText('Progress saved')).toBeNull());
  },
};

export const ProgressStory: Story = {
  name: 'Progress',
  parameters: { design: { type: 'figma', url: `${FIGMA}11-281` } },
  render: () => (
    <div className="grid w-80 gap-6">
      <Progress label="Round 3 of 5" value={60} />
      <Progress label="Uploading" value={25} size="sm" />
      <Progress label="Loading" value={null} showValue={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const bars = canvas.getAllByRole('progressbar');
    await expect(bars[0]).toHaveAttribute('aria-valuenow', '60');
  },
};

export const DialogStory: Story = {
  name: 'Dialog',
  parameters: { design: { type: 'figma', url: `${FIGMA}11-205` } },
  render: () => (
    <Dialog
      trigger={<Button>Save progress</Button>}
      title="Save changes?"
      description="Your progress will be saved to this device."
      footer={
        <>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </>
      }
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Save progress' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Save changes?' });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus(); // focus returns to the trigger
  },
};

export const ConfirmDialogStory: StoryObj<{ onConfirm: () => void }> = {
  name: 'ConfirmDialog (AlertDialog)',
  args: { onConfirm: fn() },
  render: (args) => (
    <ConfirmDialog
      trigger={<Button variant="danger">Delete entry</Button>}
      title="Delete this entry?"
      description="This can’t be undone. The entry and its links will be removed."
      confirmLabel="Delete"
      tone="danger"
      onConfirm={args.onConfirm}
    />
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete entry' }));
    await waitFor(async () => expect(await screen.findByRole('alertdialog')).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
  },
};

export const SliderStory: Story = {
  name: 'Slider',
  parameters: { design: { type: 'figma', url: `${FIGMA}16-488` } },
  render: () => (
    <Slider
      className="w-80"
      label="Round length"
      defaultValue={60}
      min={30}
      max={120}
      step={15}
      format={{ style: 'unit', unit: 'second', unitDisplay: 'narrow' }}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider');
    thumb.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '75');
  },
};

export const RadioGroupStory: Story = {
  name: 'RadioGroup',
  parameters: { design: { type: 'figma', url: `${FIGMA}16-504` } },
  render: () => (
    <RadioGroup
      label="Round preset"
      defaultValue="standard"
      items={[
        { value: 'short', label: 'Short (30s)' },
        { value: 'standard', label: 'Standard (60s)' },
        { value: 'long', label: 'Long (90s)' },
      ]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Long (90s)'));
    await expect(canvas.getByRole('radio', { name: 'Long (90s)' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};

export const MenuStory: Story = {
  name: 'Menu',
  parameters: { design: { type: 'figma', url: `${FIGMA}16-569` } },
  render: () => (
    <Menu trigger={<Button variant="secondary">Actions</Button>}>
      <MenuGroup label="Entry">
        <MenuItem icon={<PlusIcon />} shortcut="⌘N">
          New entry
        </MenuItem>
        <MenuItem icon={<SearchIcon />} shortcut="⌘K">
          Search
        </MenuItem>
        <MenuItem disabled>Duplicate</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuItem icon={<XIcon />} tone="danger">
        Delete
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    await waitFor(async () => expect(await screen.findByRole('menu')).toBeVisible());
    await expect(screen.getAllByRole('menuitem').length).toBeGreaterThanOrEqual(3);
  },
};

export const PopoverStory: Story = {
  name: 'Popover',
  parameters: { design: { type: 'figma', url: `${FIGMA}16-615` } },
  render: () => (
    <Popover
      trigger={
        <Button variant="ghost" size="icon" aria-label="About round timing">
          <InfoIcon className="size-5" />
        </Button>
      }
      title="Round timing"
      description="Work rounds run for the selected length with a short rest in between."
    />
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'About round timing' }));
    await waitFor(async () => expect(await screen.findByText('Round timing')).toBeVisible());
  },
};

export const AccordionStory: Story = {
  name: 'Accordion',
  parameters: { layout: 'padded', design: { type: 'figma', url: `${FIGMA}16-531` } },
  render: () => (
    <Accordion
      className="max-w-lg"
      defaultValue={['entry']}
      items={[
        {
          value: 'entry',
          title: 'What is an entry?',
          content: 'Entries are the building blocks of the atlas.',
        },
        {
          value: 'quiz',
          title: 'How does the quiz work?',
          content: 'Read a summary and pick the matching entry.',
        },
        {
          value: 'rounds',
          title: 'Can I change round length?',
          content: 'Yes. Use the slider on the Train page.',
        },
      ]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'How does the quiz work?' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};
