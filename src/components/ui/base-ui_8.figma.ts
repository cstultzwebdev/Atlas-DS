// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-615
// component=Popover

import figma from 'figma';

const title = figma.selectedInstance.getString('title');
const description = figma.selectedInstance.getString('description');
const side = figma.selectedInstance.getEnum('side', {
  bottom: 'bottom',
  top: 'top',
});

export default {
  id: 'Popover',
  imports: ["import { Button } from './Button';", "import { Popover } from './Popover';"],
  example: figma.code`<Popover trigger={<Button variant="ghost">Info</Button>}${figma.helpers.react.renderProp(
    'title',
    title,
  )}${figma.helpers.react.renderProp(
    'description',
    description,
  )}${figma.helpers.react.renderProp('side', side)}/>`,
  metadata: { nestable: true },
};
