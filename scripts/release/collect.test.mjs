import assert from 'node:assert/strict';
import test from 'node:test';
import { collect, groupFeatures, readNotes, services } from './collect.mjs';

const before = '1'.repeat(40);
const after = '2'.repeat(40);
const pull = {
  number: 7,
  merged_at: '2026-10-01',
  merge_commit_sha: after,
  body: '## Что нового в ERP'
};
const prior = {
  revisions: Object.fromEntries(services.map(service => [service, before]))
};

function receipt(notes, author = 'github-actions[bot]') {
  const blob = Buffer.from(JSON.stringify({ merge: after, notes })).toString(
    'base64'
  );
  return {
    user: { login: author },
    body: '<!-- erp-release-notes:v1 ' + blob + ' -->'
  };
}

function api(released) {
  return async (repo, route) => {
    if (route.startsWith('deployments?'))
      return [
        { id: 1, task: 'erp_verified_rollout', sha: released[repo] ?? before }
      ];
    if (route.startsWith('deployments/1/statuses?'))
      return [{ state: 'success' }];
    if (route.startsWith('compare/'))
      return { status: 'ahead', commits: [{ sha: after }] };
    if (route.startsWith('commits/')) return [pull];
    if (route.startsWith('issues/'))
      return [receipt(['Фото доступно в карточке.'])];
    throw Error(route);
  };
}

test('first production snapshot establishes a baseline without importing old PRs', async () => {
  const result = await collect(api({}), null, '1.0.0', before);
  assert.deepEqual(result.revisions, prior.revisions);
  assert.deepEqual(result.notes, []);
});

test('server PR enters the first cut after its actual rollout and only once', async () => {
  const early = await collect(api({}), prior, '1.0.1', before);
  assert.deepEqual(early.notes, []);
  const next = await collect(api({ comments: after }), early, '1.1.0', after);
  assert.deepEqual(next.notes, ['Комментарии: Фото доступно в карточке.']);
  assert.deepEqual(
    (await collect(api({ comments: after }), next, '1.1.1', after)).notes,
    []
  );
});

test('empty receipts remain empty and a forged or missing merge receipt is rejected', () => {
  assert.deepEqual(readNotes([receipt([])], pull), []);
  assert.throws(() => readNotes([receipt(['wrong'], 'contributor')], pull));
  assert.deepEqual(readNotes([], { ...pull, body: 'historical PR' }), []);
});

test('cross-repo references merge a single feature, unrelated and multi-feature notes survive', () => {
  const feature = 'https://github.com/pksep/sep_erp_client/pull/7';
  const lines = groupFeatures([
    { repo: 'sep_erp_client', pull, lines: ['Перенос задачи.'] },
    {
      repo: 'board_server',
      pull: { ...pull, body: feature },
      lines: ['Изменение места.']
    },
    { repo: 'comments', pull, lines: ['Перенос задачи.', 'Поиск комментария.'] }
  ]);
  assert.deepEqual(lines, ['Доска задач: Перенос задачи.', 'Комментарии: Поиск комментария.']);
});

test('one client PR can describe different screens; plain colons stay in the description', () => {
  const lines = groupFeatures([{
    repo: 'sep_erp_client', pull, lines: [
      'Доска задач: В карточке появились вложения.',
      'Уведомления: Можно выбрать канал.',
      'Новый статус: готово.'
    ]
  }]);

  assert.deepEqual(lines, [
    'Доска задач: В карточке появились вложения.',
    'Уведомления: Можно выбрать канал.',
    'СЭП: Новый статус: готово.'
  ]);
});

test('tag uses an immediate verified snapshot even if the periodic receipt still points to an old deployment', async () => {
  const live = { ...prior.revisions, comments: after };
  const get = async (repo, route) => {
    assert(!route.startsWith('deployments'));
    return api({})(repo, route);
  };
  assert.deepEqual((await collect(get, prior, '1.0.1', before, live)).notes, [
    'Комментарии: Фото доступно в карточке.'
  ]);
  await assert.rejects(
    collect(get, prior, '1.0.1', before, {}),
    /Invalid deployed revision/
  );
});

test('restoring a previously announced service revision does not repeat its PRs', async () => {
  const release = await collect(
    api({ comments: after }),
    prior,
    '1.0.1',
    before
  );
  const rollback = async (repo, route) =>
    route.startsWith('compare/')
      ? { status: 'behind', commits: [] }
      : api({})(repo, route);
  const reverted = await collect(rollback, release, '1.0.2', before);
  assert.deepEqual(reverted.notes, []);
  assert.deepEqual(
    (await collect(api({ comments: after }), reverted, '1.0.3', before)).notes,
    []
  );
});

test('a failed rollout is never substituted with main', async () => {
  const failed = async (repo, route) =>
    route.includes('/statuses') ? [{ state: 'failure' }] : api({})(repo, route);
  await assert.rejects(
    collect(failed, prior, '1.2.0', after),
    /No verified production deployment/
  );
});

test('a non-forward revision requires reconciliation instead of replaying older notes', async () => {
  const divergent = async (repo, route) =>
    route.startsWith('compare/')
      ? { status: 'diverged', commits: [] }
      : api({})(repo, route);
  await assert.rejects(
    collect(divergent, prior, '1.2.0', after),
    /non-forward/
  );
});
