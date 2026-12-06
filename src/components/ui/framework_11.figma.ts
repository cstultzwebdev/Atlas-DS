// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=87-1476
// component=Table

import figma from 'figma';

export default {
  id: 'Table',
  imports: [
    "import { Badge } from './Badge';",
    "import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './Table';",
  ],
  example: figma.code`<Table>
      <TableHeader>
        <TableRow>
          <TableHead>Technique</TableHead>
          <TableHead>Position</TableHead>
          <TableHead sort="desc" onSort={() => { }}>
            Minutes
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Armbar from guard</TableCell>
          <TableCell>Closed guard</TableCell>
          <TableCell>12</TableCell>
          <TableCell>
            <Badge tone="success">Mastered</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>`,
};
