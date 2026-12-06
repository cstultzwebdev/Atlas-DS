// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-291
// component=Card

import figma from 'figma';

const elevation = figma.selectedInstance.getEnum('elevation', {
  flat: 'flat',
  raised: 'raised',
});
const interactive = figma.selectedInstance.getEnum('state', {
  hover: true,
});
const title = figma.selectedInstance.getString('title');
const description = figma.selectedInstance.getString('description');
const header = figma.selectedInstance.getBoolean('showHeader', {
  true: figma.code`<CardHeader>
          <CardTitle>${figma.helpers.react.renderChildren(title)}</CardTitle>
          <CardDescription>${figma.helpers.react.renderChildren(description)}</CardDescription>
        </CardHeader>`,
  false: undefined,
});
const content = figma.selectedInstance.getBoolean('showContent', {
  true: figma.helpers.react.jsxElement('<CardContent>…</CardContent>'),
  false: undefined,
});
const footer = figma.selectedInstance.getBoolean('showFooter', {
  true: figma.helpers.react.jsxElement('<CardFooter>…</CardFooter>'),
  false: undefined,
});

export default {
  id: 'Card',
  imports: [
    "import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';",
  ],
  example: figma.code`<Card${figma.helpers.react.renderProp(
    'elevation',
    elevation,
  )}${figma.helpers.react.renderProp('interactive', interactive)}>
        ${figma.helpers.react.renderChildren(header)}
        ${figma.helpers.react.renderChildren(content)}
        ${figma.helpers.react.renderChildren(footer)}
      </Card>`,
  metadata: { nestable: true },
};
