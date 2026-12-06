import figma from '@figma/code-connect';

import { Button } from '../Button';
import { StateMessage } from './StateMessage';

figma.connect(
  StateMessage,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-340',
  {
    props: {
      tone: figma.enum('tone', { neutral: 'neutral', danger: 'danger' }),
      title: figma.string('title'),
      description: figma.string('description'),
      action: figma.boolean('showAction', {
        true: <Button size="sm">Action</Button>,
        false: undefined,
      }),
    },
    example: ({ tone, title, description, action }) => (
      <StateMessage tone={tone} title={title} description={description} action={action} />
    ),
  },
);
