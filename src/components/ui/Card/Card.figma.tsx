import figma from '@figma/code-connect';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

figma.connect(
  Card,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-291',
  {
    props: {
      elevation: figma.enum('elevation', { flat: 'flat', raised: 'raised' }),
      interactive: figma.enum('state', { hover: true }),
      title: figma.string('title'),
      description: figma.string('description'),
      content: figma.boolean('showContent', {
        true: <CardContent>…</CardContent>,
        false: undefined,
      }),
      footer: figma.boolean('showFooter', {
        true: <CardFooter>…</CardFooter>,
        false: undefined,
      }),
    },
    example: ({ elevation, interactive, title, description, content, footer }) => (
      <Card elevation={elevation} interactive={interactive}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {content}
        {footer}
      </Card>
    ),
  },
);
