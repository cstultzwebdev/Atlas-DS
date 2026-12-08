// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=35-773
// component=Combobox

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const value = figma.selectedInstance.getString('value');

export default {
  id: 'Combobox',
  imports: ["import { Combobox } from './Combobox';"],
  example: figma.code`<Combobox
  label="${label}"
  items={[{ value: 'mount', label: '${value}', group: 'Pins' }]}
  value="mount"
  onValueChange={setValue}
/>`,
  metadata: { nestable: true },
};
