// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=755-3273
// component=BarChart

import figma from 'figma';

export default {
  id: 'BarChart',
  imports: ["import { BarChart } from './BarChart';"],
  example: figma.code`<BarChart
  title="Share of finishes by submission"
  data={[
    { label: 'Rear-naked choke', value: 21.4 },
    { label: 'Armbar', value: 16.8 },
    { label: 'Triangle', value: 12.5 },
  ]}
  source="Source: …"
/>`,
  metadata: { nestable: false },
};
