#!/usr/bin/env node
/**
 * figma/guide.json → docs/GUIDE.md
 * The same JSON is rendered in Figma by the Atlas Tokens plugin ("Update guide"),
 * so the repo and the Figma file always show the same living guide.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const g = JSON.parse(await readFile(path.join(root, 'figma/guide.json'), 'utf8'));

const esc = (s) => s.replaceAll('|', '\\|');
const block = (b) => {
  switch (b.type) {
    case 'p':
      return b.text;
    case 'h':
      return `#### ${b.text}`;
    case 'code':
      return '```\n' + b.text + '\n```';
    case 'callout':
      return `> **${b.title}**: ${b.text}`;
    case 'steps':
      return b.items.map((t, i) => `${i + 1}. ${t}`).join('\n');
    case 'bullets':
      return b.items.map((t) => `- ${t}`).join('\n');
    case 'table':
      return [
        `| ${b.head.map(esc).join(' | ')} |`,
        `| ${b.head.map(() => '---').join(' | ')} |`,
        ...b.rows.map((r) => `| ${r.map(esc).join(' | ')} |`),
      ].join('\n');
    default:
      return '';
  }
};

const md = [
  '<!-- GENERATED from figma/guide.json by `npm run guide`. Edit the JSON, not this file. -->',
  `# ${g.title}`,
  `*${g.intro}*`,
  `**Last updated:** ${g.updated}`,
  ...g.sections.map((s, i) => [`## ${i + 1}. ${s.title}`, ...s.blocks.map(block)].join('\n\n')),
  `## ${g.sections.length + 1}. Changelog`,
  g.changelog.map((c) => `- ${c}`).join('\n'),
  '',
].join('\n\n');

await writeFile(path.join(root, 'docs/GUIDE.md'), md);
console.log(
  `✔ docs/GUIDE.md written (${g.sections.length} sections, ${g.changelog.length} changelog entries).`,
);
