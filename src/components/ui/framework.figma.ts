// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1756
// component=Alert

import figma from 'figma';

const tone = figma.selectedInstance.getEnum('tone', {
  neutral: 'neutral',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
});
const title = figma.selectedInstance.getBoolean('showTitle', {
  true: figma.selectedInstance.getString('title'),
  false: undefined,
});
const description = figma.selectedInstance.getString('description');
const onDismiss = figma.selectedInstance.getBoolean('dismissible', {
  true: figma.helpers.react.function('() => {}'),
  false: undefined,
});

export default {
  id: 'Alert',
  imports: ["import { Alert } from './Alert';"],
  example: figma.code`<Alert${figma.helpers.react.renderProp(
    'tone',
    tone,
  )}${figma.helpers.react.renderProp(
    'title',
    title,
  )}${figma.helpers.react.renderProp('onDismiss', onDismiss)}>
      ${figma.helpers.react.renderChildren(description)}
    </Alert>`,
  metadata: { nestable: true },
};
