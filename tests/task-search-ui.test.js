import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('unified search is a stable, labeled disclosure outside the replaceable exercise DOM',()=>{
 const html=read('site/index.html');
 assert.ok(html.includes('id="task-search"'));
 assert.ok(html.indexOf('id="task-search"')<html.indexOf('<main id="content"'));
 assert.match(html,/<label for="task-search-input">/);
 assert.match(html,/id="task-search-input"[^>]*maxlength="200"/);
 assert.match(html,/id="task-search-status"[^>]*role="status"/);
 assert.match(html,/task-search-ui\.js/);
});
test('query rendering uses textContent, preserves progress and lazily loads the static index',()=>{
 const ui=read('site/features/task-search-ui.js');
 assert.doesNotMatch(ui,/\.innerHTML\s*=|localStorage|fetch\(|https:\/\//);
 assert.match(ui,/textContent/);
 assert.match(ui,/import\('\.\.\/engine\/task-search\.js'\)/);
 assert.match(ui,/revision/);
 assert.match(ui,/Escape/);
});
