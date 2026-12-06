// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-569
// component=Menu

import figma from 'figma';

export default {
  id: 'Menu',
  imports: ["import { Button } from './Button';", "import { Menu, MenuItem } from './Menu';"],
  example: figma.code`<Menu trigger={<Button variant="secondary">Actions</Button>}>
      <MenuItem>New entry</MenuItem>
    </Menu>`,
};
