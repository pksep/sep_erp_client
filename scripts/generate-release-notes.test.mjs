import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { extractReleaseChanges } from './release-pull-requests.mjs';

const heading = '## Что изменилось в ветке';

test('извлекает пользовательский блок без подсказок и соседних разделов', () => {
  const body = [
    '## Блокирующие проверки',
    '- [x] Служебный текст',
    heading,
    '<!-- Подсказка шаблона -->',
    '- Появился новый фильтр.',
    '## Другой раздел',
    '- Вне сводки.'
  ].join('\r\n');

  assert.equal(extractReleaseChanges(body), '- Появился новый фильтр.');
  assert.equal(
    extractReleaseChanges(
      `${heading}\n\n<!-- erp-pr-changes head=${'a'.repeat(40)} hash=${'b'.repeat(64)} -->\n- Появился новый фильтр.`
    ),
    '- Появился новый фильтр.'
  );
  assert.equal(
    extractReleaseChanges(`${heading}\n<!-- Только подсказка -->`),
    ''
  );
  assert.equal(extractReleaseChanges('Старое описание PR'), '');
});

test('генератор связывает текст PR с диапазоном тегов и сохраняет запасной источник', t => {
  const directory = mkdtempSync(join(tmpdir(), 'erp-release-pr-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));

  const repositories = {
    client: 'sep_erp_client',
    server: 'sep_erp_server',
    board: 'board_server',
    notifications: 'notifications',
    comments: 'comments'
  };
  const checkout = key =>
    key === 'client'
      ? directory
      : join(directory, 'erp-release-sources', repositories[key]);
  const git = (key, ...args) =>
    execFileSync('git', args, { cwd: checkout(key), encoding: 'utf8' }).trim();
  const commit = (key, subject) => {
    git(key, 'commit', '--allow-empty', '-qm', subject);
    return git(key, 'rev-parse', 'HEAD');
  };
  const tag = version => {
    const snapshot = Object.fromEntries(
      Object.keys(repositories)
        .filter(key => key !== 'client')
        .map(key => [key, git(key, 'rev-parse', 'HEAD')])
    );
    git('client', 'tag', '-a', version, '-m', JSON.stringify(snapshot));
  };

  for (const key of Object.keys(repositories)) {
    mkdirSync(checkout(key), { recursive: true });
    git(key, 'init', '-q', '-b', 'main');
    git(key, 'config', 'user.name', 'ERP release test');
    git(key, 'config', 'user.email', 'release-test@example.org');
    commit(key, 'chore: base snapshot');
  }

  tag('erp-v1.43.55');
  git('client', 'switch', '-qc', 'filter');
  const child = commit('client', 'feat: raw branch implementation');
  git('client', 'switch', '-q', 'main');
  git(
    'client',
    'merge',
    '--no-ff',
    'filter',
    '-qm',
    'Merge pull request #34 from pksep/filter'
  );
  const merge = git('client', 'rev-parse', 'HEAD');
  const legacy = commit('client', 'fix: restore drafts');
  const rebaseFirst = commit('server', 'feat: server detail one');
  const rebaseLast = commit('server', 'feat: server detail two');
  tag('erp-v1.44.0');
  const future = commit('client', 'feat: outside the selected release');

  const makePull = (repo, number, sha, body) => ({
    number,
    merge_commit_sha: sha,
    merged_at: '2026-12-10T00:00:00Z',
    base: { repo: { full_name: `pksep/${repo}` } },
    body
  });
  const clientPull = makePull(
    repositories.client,
    34,
    merge,
    `## Блокирующие проверки\nСлужебное описание.\n\n${heading}\n\n- Появился новый фильтр.`
  );
  const serverPull = makePull(
    repositories.server,
    23,
    rebaseLast,
    `${heading}\n\n- Ускорили загрузку истории.`
  );
  const legacyPull = makePull(
    repositories.client,
    35,
    legacy,
    `${heading}\n<!-- Подсказка -->`
  );
  const outsidePull = makePull(
    repositories.client,
    36,
    future,
    `${heading}\n- Будущий выпуск.`
  );

  const config = {
    pulls: {
      [merge]: [clientPull],
      [legacy]: [legacyPull, outsidePull],
      [rebaseFirst]: [serverPull],
      [rebaseLast]: [serverPull]
    },
    child,
    future
  };
  writeFileSync(join(directory, 'mock-config.json'), JSON.stringify(config));
  writeFileSync(join(directory, 'RELEASE_NOTES.md'), '# Что нового в ERP\n');
  const mockPath = join(directory, 'mock-fetch.mjs');
  writeFileSync(
    mockPath,
    `
    import assert from 'node:assert/strict';
    import { readFileSync, writeFileSync } from 'node:fs';

    const { pulls, child, future } = JSON.parse(readFileSync('mock-config.json', 'utf8'));
    globalThis.fetch = async (url, options) => {
      if (url.startsWith('https://api.github.com/')) {
        if (process.env.FAIL_GITHUB) return new Response(null, { status: 403 });
        const [, repo, sha] = new URL(url).pathname.match(/\\/repos\\/pksep\\/([^/]+)\\/commits\\/([a-f0-9]+)\\/pulls$/);
        assert.ok(sha !== child && sha !== future);
        assert.equal(options.headers.Authorization, repo === 'sep_erp_client' ? 'Bearer client-key' : 'Bearer services-key');
        return Response.json(pulls[sha] ?? []);
      }

      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      const request = JSON.parse(options.body);
      const { changes } = JSON.parse(request.messages.at(-1).content);
      writeFileSync('model-request.json', JSON.stringify(changes));
      return Response.json({ choices: [{ message: { content: JSON.stringify({
        changes: changes.map(change => ({ text: change.description?.replace(/^-[ ]*/, '') ?? change.subject, sources: [change.source] }))
      }) } }] });
    };
  `
  );

  const script = fileURLToPath(
    new URL('./generate-release-notes.mjs', import.meta.url)
  );
  const run = (from, failGitHub = '') =>
    spawnSync(
      process.execPath,
      ['--import', mockPath, script, from, 'erp-v1.44.0'],
      {
        cwd: directory,
        encoding: 'utf8',
        env: {
          ...process.env,
          GITHUB_API_URL: 'https://api.github.com',
          GITHUB_TOKEN: 'client-key',
          ERP_RELEASE_READ_TOKEN: 'services-key',
          OPENAI_API_KEY: 'model-key',
          FAIL_GITHUB: failGitHub
        }
      }
    );

  const result = run('');
  assert.equal(result.status, 0, result.stderr);
  const notesPath = join(directory, 'RELEASE_NOTES.md');
  const notes = readFileSync(notesPath, 'utf8');
  const evidence = JSON.parse(
    readFileSync(join(directory, 'model-request.json'), 'utf8')
  );
  assert.deepEqual(
    evidence.map(change => change.source).sort(),
    [
      `${repositories.client}@${merge}`,
      `${repositories.client}@${legacy}`,
      `${repositories.server}@${rebaseLast}`
    ].sort()
  );
  assert.match(notes, /Появился новый фильтр/);
  assert.match(notes, /sep_erp_client\/pull\/34/);
  assert.match(notes, /sep_erp_server\/pull\/23/);
  assert.ok(notes.includes(`sep_erp_client/commit/${legacy}`));
  assert.doesNotMatch(
    JSON.stringify(evidence),
    /Служебное описание|Будущий выпуск/
  );

  assert.equal(run('', '1').status, 0);
  const failed = run('erp-v1.43.55', '1');
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /GitHub вернул HTTP 403/);
  assert.equal(readFileSync(notesPath, 'utf8'), notes);
});
