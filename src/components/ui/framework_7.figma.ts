// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1580
// component=Breadcrumb

import figma from 'figma';

export default {
  id: 'Breadcrumb',
  imports: ["import { Breadcrumb } from './Breadcrumb';"],
  example: figma.code`<Breadcrumb items={[
        { label: 'Home', href: '/' },
        { label: 'Techniques', href: '/techniques' },
        { label: 'Closed guard', href: '/techniques/closed-guard' },
        { label: 'Armbar' },
    ]}/>`,
};
