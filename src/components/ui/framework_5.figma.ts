// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=88-1572
// component=FileUploadItem

import figma from 'figma';

const name = figma.selectedInstance.getString('name');
const status = figma.selectedInstance.getEnum('status', {
  uploading: 'uploading',
  complete: 'complete',
  error: 'error',
});

export default {
  id: 'FileUploadItem',
  imports: ["import { FileUploadItem } from './FileUpload';"],
  example: figma.code`<FileUploadItem${figma.helpers.react.renderProp(
    'name',
    name,
  )} size={19293798}${figma.helpers.react.renderProp(
    'status',
    status,
  )} progress={60} onRemove={() => { }}/>`,
  metadata: { nestable: true },
};
