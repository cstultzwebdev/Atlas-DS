/**
 * Code Connect for the framework-parity batch (patterns borrowed from Bootstrap, PrimeNG and
 * Material, named the Tailwind way): Alert, Breadcrumb, Calendar, Chip, FileUpload, List,
 * Pagination, ProgressCircle, Rating, Stepper, Table.
 */
import figma from '@figma/code-connect';

import { Alert } from './Alert';
import { Badge } from './Badge';
import { Breadcrumb } from './Breadcrumb';
import { Calendar } from './Calendar';
import { Chip } from './Chip';
import { FileUpload, FileUploadItem } from './FileUpload';
import { List, ListItem } from './List';
import { Pagination } from './Pagination';
import { ProgressCircle } from './ProgressCircle';
import { Rating } from './Rating';
import { Stepper } from './Stepper';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './Table';

const FILE = 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=';

figma.connect(Alert, `${FILE}89-1756`, {
  props: {
    tone: figma.enum('tone', { neutral: 'neutral', info: 'info', success: 'success', warning: 'warning', danger: 'danger' }),
    title: figma.boolean('showTitle', { true: figma.string('title'), false: undefined }),
    description: figma.string('description'),
    onDismiss: figma.boolean('dismissible', { true: () => {}, false: undefined }),
  },
  example: ({ tone, title, description, onDismiss }) => (
    <Alert tone={tone} title={title} onDismiss={onDismiss}>
      {description}
    </Alert>
  ),
});

figma.connect(Chip, `${FILE}86-1328`, {
  props: {
    selected: figma.enum('selected', { true: true, false: false }),
    label: figma.string('label'),
    onRemove: figma.boolean('removable', { true: () => {}, false: undefined }),
  },
  example: ({ selected, label, onRemove }) => (
    <Chip selected={selected} onSelectedChange={() => {}} onRemove={onRemove}>
      {label}
    </Chip>
  ),
});

figma.connect(Rating, `${FILE}86-1402`, {
  props: { value: figma.enum('value', { '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5 }) },
  example: ({ value }) => <Rating value={value} readOnly />,
});

figma.connect(ProgressCircle, `${FILE}86-1415`, {
  props: { size: figma.enum('size', { sm: 'sm', md: 'md', lg: 'lg' }) },
  example: ({ size }) => <ProgressCircle size={size} value={72} label="Weekly goal" />,
});

figma.connect(FileUpload, `${FILE}88-1533`, {
  props: {
    title: figma.string('title'),
    hint: figma.string('hint'),
    error: figma.enum('state', { error: 'That file is over 50 MB. Try a smaller one.' }),
  },
  example: ({ title, hint, error }) => (
    <FileUpload title={title} hint={hint} error={error} maxSize={50 * 1024 * 1024} onFiles={(files) => files} />
  ),
});

figma.connect(FileUploadItem, `${FILE}88-1572`, {
  props: {
    name: figma.string('name'),
    status: figma.enum('status', { uploading: 'uploading', complete: 'complete', error: 'error' }),
  },
  example: ({ name, status }) => <FileUploadItem name={name} size={19_293_798} status={status} progress={60} onRemove={() => {}} />,
});

figma.connect(Calendar, `${FILE}88-1586`, {
  example: () => <Calendar defaultValue={new Date(2026, 11, 12)} onValueChange={(d) => d} />,
});

figma.connect(Breadcrumb, `${FILE}89-1580`, {
  example: () => (
    <Breadcrumb
      items={[
        { label: 'Home', href: '/' },
        { label: 'Techniques', href: '/techniques' },
        { label: 'Closed guard', href: '/techniques/closed-guard' },
        { label: 'Armbar' },
      ]}
    />
  ),
});

figma.connect(Pagination, `${FILE}89-1605`, {
  example: () => <Pagination page={3} pageCount={12} onPageChange={(p) => p} />,
});

figma.connect(Stepper, `${FILE}89-1673`, {
  example: () => (
    <Stepper
      current={1}
      steps={[
        { title: 'Pick a position', description: 'Closed guard' },
        { title: 'Choose techniques', description: 'Pick 3–5 to drill' },
        { title: 'Set rounds', description: 'Length and rest' },
        { title: 'Start session', description: 'Timer and cues' },
      ]}
    />
  ),
});

figma.connect(List, `${FILE}86-1444`, {
  example: () => (
    <List>
      <ListItem title="Armbar from guard" description="Closed guard · Submission" meta="12 min" onClick={() => {}} />
      <ListItem title="Scissor sweep" description="Closed guard · Sweep" meta="8 min" onClick={() => {}} />
    </List>
  ),
});

figma.connect(Table, `${FILE}87-1476`, {
  example: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Technique</TableHead>
          <TableHead>Position</TableHead>
          <TableHead sort="desc" onSort={() => {}}>
            Minutes
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Armbar from guard</TableCell>
          <TableCell>Closed guard</TableCell>
          <TableCell>12</TableCell>
          <TableCell>
            <Badge tone="success">Mastered</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
});
