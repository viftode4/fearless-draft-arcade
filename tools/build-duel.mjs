// Bundle the three local modules in dependency order for file:// play.
import { readFileSync, writeFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const script = ['logic', 'draft-puzzle', 'draft-ui'].map(name =>
  read('src/' + name + '.js').replace(/^import .*;$/gm, '').replace(/^export /gm, '')
).join('\n');
const html = read('draft.html')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + read('src/draft-puzzle.css') + '</style>')
  .replace(/<a class="back".*?<\/a>/, 'FEARLESS · Offline')
  .replace(/Both players can .*?<\/a>\./, 'Pass a copy of this file to play offline.')
  .replace(/<script .*?<\/script>/, () => '<script type="module">' + script + '</script>');
writeFileSync(new URL('../duel.html', import.meta.url), html);
