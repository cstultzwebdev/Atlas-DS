// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1605
// component=Pagination

import figma from 'figma';

export default {
  id: 'Pagination',
  imports: ["import { Pagination } from './Pagination';"],
  example: figma.code`<Pagination page={3} pageCount={12} onPageChange={(p) => p}/>`,
};
