import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { services } from './collect.mjs';

test('release tag, reviewed wording and saved snapshot agree after semantic-release creates its release commit', async () => {
  const prior = 'a'.repeat(40);
  const deployed = 'b'.repeat(40);
  const releaseCommit = 'c'.repeat(40);
  const revisions = Object.fromEntries(services.map(service => [service,prior]));
  const origin = process.cwd();
  const scratch = await mkdtemp(join(tmpdir(),'erp-release-plugin-'));
  const originalFetch = globalThis.fetch;
  try {
    process.chdir(scratch);
    await mkdir('release');
    await writeFile('release/production.json',JSON.stringify({ version:'1.0.0', revisions, notes:[] }));
    const data = Buffer.from(JSON.stringify({ merge:deployed, notes:['Появился поиск.'] })).toString('base64');
    globalThis.fetch = async url => {
      const route = new URL(url).pathname;
      const body = route.includes('/compare/') ? {status:'ahead',commits:[{sha:deployed}]} :
        route.endsWith('/pulls') ? [{number:5, merged_at:'2026-12-10', merge_commit_sha:deployed}] :
        route.endsWith('/comments') ? [{user:{login:'github-actions[bot]'}, body:'<!-- erp-release-notes:v1 '+data+' -->'}] : null;
      assert(body);
      return Response.json(body);
    };
    const ctx = {env:{ERP_RELEASE_READ_TOKEN:'test',ERP_VERIFIED_REVISIONS:JSON.stringify(revisions)},
      nextRelease:{version:'1.1.0',gitHead:deployed}};
    const preview = await import('./collect.mjs?preview');
    await preview.generateNotes({preview:true},ctx);
    await writeFile('release/editorial.json', JSON.stringify({...preview.editorialDraft(), notes:['Доска задач: В реестре появился поиск.']}));
    const plugin = await import('./collect.mjs?publishing');
    const notes = await plugin.generateNotes({},ctx);
    assert.equal(notes,'### Доска задач\n\n1. В реестре появился поиск.');
    await plugin.prepare({},ctx);
    ctx.nextRelease.gitHead = releaseCommit;
    assert.equal(await plugin.generateNotes({},ctx),notes);
    assert.deepEqual(JSON.parse(await readFile('release/production.json')).notes,['Доска задач: В реестре появился поиск.']);
  } finally {
    globalThis.fetch = originalFetch;
    process.chdir(origin);
    await rm(scratch,{recursive:true,force:true});
  }
});
