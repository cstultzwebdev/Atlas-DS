// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1328
// component=Chip

import figma from 'figma';

const selected = figma.selectedInstance.getEnum('selected', {
  true: true,
  false: false,
});
const label = figma.selectedInstance.getString('label');
const onRemove = figma.selectedInstance.getBoolean('removable', {
  true: figma.helpers.react.function('() => {}'),
  false: undefined,
});

export default {
  id: 'Chip',
  imports: ["import { Chip } from './Chip';"],
  example: figma.code`<Chip${figma.helpers.react.renderProp(
    'selected',
    selected,
  )} onSelectedChange={() => { }}${figma.helpers.react.renderProp('onRemove', onRemove)}>
      ${figma.helpers.react.renderChildren(label)}
    </Chip>`,
  metadata: { nestable: true },
};
