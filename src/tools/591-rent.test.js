import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build591SearchUrl, get591ExtractScript, list591Codes, tools591 } from './591-rent.js';

const parse = (result) => JSON.parse(result.content[0].text);

test('build591SearchUrl builds a rent search URL with region, kind and price range', async () => {
  const out = parse(await build591SearchUrl({ region: 1, kind: 2, price_max: 20000 }));
  const url = new URL(out.url);
  assert.equal(url.origin + url.pathname, 'https://rent.591.com.tw/list');
  assert.equal(url.searchParams.get('region'), '1');
  assert.equal(url.searchParams.get('kind'), '2');
  assert.equal(url.searchParams.get('price'), ',20000');
  assert.equal(out.region_name, '臺北市');
  assert.equal(out.kind_name, '獨立套房');
});

test('build591SearchUrl maps sort names and joins sections', async () => {
  const out = parse(await build591SearchUrl({ region: 1, section: [5, 7], sort: 'price_asc' }));
  const url = new URL(out.url);
  assert.equal(url.searchParams.get('section'), '5,7');
  assert.equal(url.searchParams.get('order'), 'money_asc');
});

test('build591SearchUrl ignores unknown sort values', async () => {
  const out = parse(await build591SearchUrl({ region: 1, sort: 'random' }));
  assert.equal(new URL(out.url).searchParams.get('order'), null);
});

test('get591ExtractScript returns a self-invoking browser script', async () => {
  const out = parse(await get591ExtractScript({ type: 'list' }));
  assert.equal(out.type, 'list');
  assert.match(out.script, /^\(\(\) => \{/);
});

test('list591Codes and tool definitions are available offline', async () => {
  const out = await list591Codes({ region: 1 });
  assert.ok(out.content[0].text.length > 0);
  assert.ok(Array.isArray(tools591) && tools591.length > 0);
  for (const t of tools591) assert.ok(t.name && t.inputSchema, `tool ${t.name} needs a name and schema`);
});
