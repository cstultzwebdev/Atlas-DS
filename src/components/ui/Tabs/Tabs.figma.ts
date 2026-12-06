// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-124
// component=Tabs

import figma from 'figma';

export default {
  id: 'Tabs',
  imports: ["import { Tabs, TabsList, TabsPanel, TabsTab } from './Tabs';"],
  example: figma.code`<Tabs defaultValue="overview">
        <TabsList>
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="transitions">Transitions</TabsTab>
          <TabsTab value="history">History</TabsTab>
        </TabsList>
        <TabsPanel value="overview">…</TabsPanel>
      </Tabs>`,
};
