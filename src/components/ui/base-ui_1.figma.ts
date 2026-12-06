// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-222
// component=Tooltip

import figma from 'figma';

const content = figma.selectedInstance.getString('label');
const side = figma.selectedInstance.getEnum('side', {
  top: 'top',
  bottom: 'bottom',
  left: 'left',
  right: 'right',
});

export default {
  id: 'Tooltip',
  imports: ["import { Button } from './Button';", "import { Tooltip } from './Tooltip';"],
  example: figma.code`<Tooltip${figma.helpers.react.renderProp(
    'content',
    content,
  )}${figma.helpers.react.renderProp('side', side)}>
      <Button variant="ghost" size="icon"${figma.helpers.react.renderProp('aria-label', content)}>
        …
      </Button>
    </Tooltip>`,
  metadata: { nestable: true },
};
