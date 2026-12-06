// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-205
// component=Dialog

import figma from 'figma';

// Branch per variant; no default, else first.

let template;
if (figma.selectedInstance.getPropertyValue('tone') === 'default') {
  const title = figma.selectedInstance.getString('title');
  const description = figma.selectedInstance.getString('description');

  template = {
    id: 'Dialog',
    imports: ["import { Button } from './Button';", "import { Dialog } from './Dialog';"],
    example: figma.code`<Dialog trigger={<Button>Open</Button>}${figma.helpers.react.renderProp(
      'title',
      title,
    )}${figma.helpers.react.renderProp('description', description)}/>`,
    metadata: { nestable: true },
  };
} else if (figma.selectedInstance.getPropertyValue('tone') === 'danger') {
  const title = figma.selectedInstance.getString('title');
  const description = figma.selectedInstance.getString('description');

  template = {
    id: 'ConfirmDialog',
    imports: ["import { Button } from './Button';", "import { ConfirmDialog } from './Dialog';"],
    example: figma.code`<ConfirmDialog trigger={<Button variant="danger">Delete</Button>}${figma.helpers.react.renderProp(
      'title',
      title,
    )}${figma.helpers.react.renderProp(
      'description',
      description,
    )} tone="danger" confirmLabel="Delete" onConfirm={() => { }}/>`,
    metadata: { nestable: true },
  };
} else {
  const title = figma.selectedInstance.getString('title');
  const description = figma.selectedInstance.getString('description');

  template = {
    id: 'ConfirmDialog',
    imports: ["import { Button } from './Button';", "import { ConfirmDialog } from './Dialog';"],
    example: figma.code`<ConfirmDialog trigger={<Button variant="danger">Delete</Button>}${figma.helpers.react.renderProp(
      'title',
      title,
    )}${figma.helpers.react.renderProp(
      'description',
      description,
    )} tone="danger" confirmLabel="Delete" onConfirm={() => { }}/>`,
    metadata: { nestable: true },
  };
}

export default template;
