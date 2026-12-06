import figma from '@figma/code-connect';

import { Tabs, TabsList, TabsPanel, TabsTab } from './Tabs';

figma.connect(
  Tabs,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-124',
  {
    example: () => (
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="transitions">Transitions</TabsTab>
          <TabsTab value="history">History</TabsTab>
        </TabsList>
        <TabsPanel value="overview">…</TabsPanel>
      </Tabs>
    ),
  },
);
