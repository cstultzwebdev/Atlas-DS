// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1444
// component=List

import figma from 'figma';

export default {
  id: 'List',
  imports: ["import { List, ListItem } from './List';"],
  example: figma.code`<List>
      <ListItem title="Armbar from guard" description="Closed guard · Submission" meta="12 min" onClick={() => { }}/>
      <ListItem title="Scissor sweep" description="Closed guard · Sweep" meta="8 min" onClick={() => { }}/>
    </List>`,
};
