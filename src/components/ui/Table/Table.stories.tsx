import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Badge } from '../Badge';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
} from './Table';

const sessions = [
  { name: 'Armbar from guard', position: 'Closed guard', time: 12, status: 'Mastered' },
  { name: 'Scissor sweep', position: 'Closed guard', time: 8, status: 'Review' },
  { name: 'Kimura', position: 'Side control', time: 15, status: 'Mastered' },
  { name: 'Hip escape', position: 'Mount bottom', time: 6, status: 'New' },
  { name: 'Triangle', position: 'Closed guard', time: 10, status: 'Review' },
] as const;
const tone = { Mastered: 'success', Review: 'warning', New: 'info' } as const;

const meta = {
  title: 'UI/Table',
  component: Table,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=87-1476',
    },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sortable: Story = {
  render: () => {
    const [sort, setSort] = useState<SortDirection>('desc');
    const rows = [...sessions].sort((a, b) =>
      sort === 'asc' ? a.time - b.time : sort === 'desc' ? b.time - a.time : 0,
    );
    return (
      <Table>
        <TableCaption>Recent sessions</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Technique</TableHead>
            <TableHead>Position</TableHead>
            <TableHead sort={sort} onSort={() => setSort(sort === 'desc' ? 'asc' : 'desc')}>
              Minutes
            </TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.name} selected={i === 0}>
              <TableCell className="type-label">{r.name}</TableCell>
              <TableCell className="text-fg-muted">{r.position}</TableCell>
              <TableCell className="tabular-nums">{r.time}</TableCell>
              <TableCell>
                <Badge tone={tone[r.status]}>{r.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};
