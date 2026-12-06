// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-136
// component=ToggleGroup

import figma from 'figma';

export default {
  id: 'ToggleGroup',
  imports: ["import { ToggleGroup } from './ToggleGroup';"],
  example: figma.code`<ToggleGroup label="Mode" items={[
        { value: 'learn', label: 'Learn' },
        { value: 'quiz', label: 'Quiz' },
        { value: 'train', label: 'Train' },
    ]}/>`,
};
