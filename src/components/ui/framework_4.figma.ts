// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=88-1533
// component=FileUpload

import figma from 'figma';

const title = figma.selectedInstance.getString('title');
const hint = figma.selectedInstance.getString('hint');
const error = figma.selectedInstance.getEnum('state', {
  error: 'That file is over 50 MB. Try a smaller one.',
});

export default {
  id: 'FileUpload',
  imports: ["import { FileUpload } from './FileUpload';"],
  example: figma.code`<FileUpload${figma.helpers.react.renderProp(
    'title',
    title,
  )}${figma.helpers.react.renderProp('hint', hint)}${figma.helpers.react.renderProp(
    'error',
    error,
  )} maxSize={50 * 1024 * 1024} onFiles={(files) => files}/>`,
  metadata: { nestable: true },
};
