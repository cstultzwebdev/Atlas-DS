import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../Badge';
import { Button } from '../Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

const meta = {
  title: 'UI/Card',
  component: Card,
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <Badge tone="accent" className="self-start">
          Foundations
        </Badge>
        <CardTitle>Entry title</CardTitle>
        <CardDescription>A short summary that explains what this entry is about.</CardDescription>
      </CardHeader>
      <CardContent className="type-body-sm text-fg-muted">Body content goes here.</CardContent>
      <CardFooter>
        <Button size="sm">Open</Button>
        <Button size="sm" variant="ghost">
          Save
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const Raised: Story = { ...Default, args: { elevation: 'raised' } };

/** Content with no header (case-study overrides, Quiz, Train): equal top and bottom padding. */
export const ContentOnly: Story = {
  render: (args) => (
    <Card {...args}>
      <CardContent className="flex gap-4">
        <Badge tone="accent" className="h-fit">
          Override 1
        </Badge>
        <div className="flex flex-col gap-1">
          <h3 className="type-heading-sm">Card title</h3>
          <p className="type-body-sm text-fg-muted">
            Body copy sits 20px from the top and the bottom.
          </p>
        </div>
      </CardContent>
    </Card>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Card interactive>
      <CardHeader className="pb-5">
        <CardTitle>
          <a href="#entry" className="after:absolute after:inset-0">
            Whole card is clickable
          </a>
        </CardTitle>
        <CardDescription>One tab stop, large hit area, real link semantics.</CardDescription>
      </CardHeader>
    </Card>
  ),
};
