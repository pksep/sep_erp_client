import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  defaultArea, releaseSections, serviceAreas, splitReleaseNote
} from '../../src/components/ReleaseNotes/areas.mjs';

export const services = Object.keys(serviceAreas);

const client = 'sep_erp_client';
const snapshotPath = 'release/production.json';
const shaPattern = /^[a-f0-9]{40}$/;
const receiptPattern = /^<!-- erp-release-notes:v1 ([A-Za-z0-9+/=]+) -->/;

/** The merge receipt is written by the target repository workflow, before later PR edits. */
export function readNotes(comments, pull) {
  for (const comment of comments) {
    if (comment.user.login !== 'github-actions[bot]') continue;
    const match = receiptPattern.exec(comment.body ?? '');
    if (!match) continue;

    const receipt = JSON.parse(
      Buffer.from(match[1], 'base64').toString('utf8')
    );
    if (receipt.merge !== pull.merge_commit_sha) continue;
    if (
      !Array.isArray(receipt.notes) ||
      !receipt.notes.every(note => typeof note === 'string')
    ) {
      throw new Error('Invalid release receipt for PR ' + pull.number);
    }
    return receipt.notes;
  }
  // Old PRs predate the workflow. A new PR with a section must have its receipt.
  if (/^## Что нового в ERP\s*$/m.test(pull.body ?? '')) {
    throw new Error(
      'Missing merge receipt for PR ' +
        pull.number +
        '. Retry its release-note workflow.'
    );
  }
  return [];
}

async function optionalJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function github(token) {
  return async function get(repo, route) {
    const response = await fetch(
      'https://api.github.com/repos/pksep/' + repo + '/' + route,
      {
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/vnd.github+json'
        }
      }
    );
    if (!response.ok)
      throw new Error(repo + '/' + route + ': HTTP ' + response.status);
    return response.json();
  };
}

async function* pages(get, repo, route, select = result => result) {
  for (let page = 1; ; page++) {
    const separator = route.includes('?') ? '&' : '?';
    const result = select(
      await get(repo, route + separator + 'per_page=100&page=' + page)
    );
    yield* result;
    if (result.length < 100) return;
  }
}

/** Only dedicated confirmations from the production rollout may advance the service cursor. */
async function productionRevision(get, repo) {
  for await (const deployment of pages(
    get,
    repo,
    'deployments?environment=erp-production'
  )) {
    if (deployment.task !== 'erp_verified_rollout') continue;
    const statuses = await get(
      repo,
      'deployments/' + deployment.id + '/statuses?per_page=1'
    );
    if (statuses[0]?.state === 'success' && shaPattern.test(deployment.sha))
      return deployment.sha;
  }
  throw new Error('No verified production deployment for ' + repo);
}

async function changedPulls(get, repo, before, after) {
  if (before === after) return [];
  const revisions = new Set();
  const route = 'compare/' + before + '...' + after;
  for await (const commit of pages(get, repo, route, comparison => {
    if (comparison.status === 'behind' || comparison.status === 'identical')
      return [];
    if (comparison.status !== 'ahead')
      throw new Error('Review non-forward production change in ' + repo);
    return comparison.commits;
  }))
    revisions.add(commit.sha);

  const pulls = new Map();
  for (const sha of revisions) {
    for await (const pull of pages(get, repo, 'commits/' + sha + '/pulls')) {
      if (pull.merged_at && revisions.has(pull.merge_commit_sha))
        pulls.set(pull.number, pull);
    }
  }
  return [...pulls.values()];
}

/** Same wording across PRs produces one entry. Different wording can be edited in the release draft. */
export async function collect(get, previous, version, clientRevision, live) {
  const revisions = {};
  const entries = [];
  const included = new Set(previous?.included ?? []);
  for (const repo of services) {
    const sha =
      repo === client
        ? clientRevision
        : live
          ? live[repo]
          : await productionRevision(get, repo);
    if (!shaPattern.test(sha))
      throw new Error('Invalid deployed revision for ' + repo);
    revisions[repo] = sha;
    if (!previous) continue;
    if (!shaPattern.test(previous.revisions[repo] ?? ''))
      throw new Error('Missing baseline for ' + repo);

    for (const pull of await changedPulls(
      get,
      repo,
      previous.revisions[repo],
      sha
    )) {
      const key = repo + '#' + pull.number;
      if (included.has(key)) continue;
      const comments = [];
      for await (const comment of pages(
        get,
        repo,
        'issues/' + pull.number + '/comments'
      ))
        comments.push(comment);
      const lines = readNotes(comments, pull);
      if (lines.length) {
        included.add(key);
        entries.push({ repo, pull, lines });
      }
    }
  }
  return {
    version,
    revisions,
    included: [...included],
    notes: groupFeatures(entries)
  };
}

/** Prefer the client's wording for explicitly cross-linked, single-feature PRs. */
export function groupFeatures(entries) {
  const groups = [];
  for (const entry of entries) {
    const lines = [
      ...new Set(
        entry.lines
          .map(note => note.trim().replace(/\s+/g, ' '))
          .filter(Boolean)
      )
    ];
    if (!lines.length) continue;
    const url =
      'https://github.com/pksep/' + entry.repo + '/pull/' + entry.pull.number;
    const links = new Set(
      (entry.pull.body ?? '').match(
        /https:\/\/github\.com\/pksep\/[\w-]+\/pull\/\d+\b/g
      ) ?? []
    );
    const group =
      lines.length === 1 &&
      groups.find(
        item =>
          item.lines.length === 1 &&
          item.sources.some(
            source =>
              source.repo !== entry.repo &&
              (links.has(source.url) || source.links.has(url))
          )
      );
    const area = lines.length === 1 ? splitReleaseNote(lines[0]).area : undefined;
    const source = { url, links, repo: entry.repo, area };
    if (group) group.sources.push(source);
    else groups.push({ lines, sources: [source] });
  }
  // Для общей функции берём формулировку клиента и раздел, видимый сотруднику.
  const labeled = new Map();
  for (const { lines, sources } of groups) {
    const area = sources.find(source => source.area)?.area ??
      sources.map(source => serviceAreas[source.repo]).find(title => title !== defaultArea) ??
      defaultArea;

    for (const line of lines) {
      const note = splitReleaseNote(line);
      if (!note.text) continue;

      const title = note.area ?? area;
      if (!labeled.has(line) || labeled.get(line).title === defaultArea) {
        labeled.set(line, { title, text: note.text });
      }
    }
  }

  return [...new Set(Array.from(labeled.values(), note => note.title + ': ' + note.text))];
}

let candidate;

export function editorialDraft() {
  const { version, notes, included } = candidate;
  const source = createHash('sha256')
    .update(JSON.stringify([included, notes]))
    .digest('hex');
  return { version, source, notes };
}

export async function generateNotes(options, context) {
  const token = context.env.ERP_RELEASE_READ_TOKEN;
  if (!token) {
    if (await optionalJson(snapshotPath))
      throw new Error(
        'Missing ERP_RELEASE_READ_TOKEN for an active release channel'
      );
    const releaseRequire = createRequire(
      import.meta.resolve('semantic-release')
    );
    const generator = releaseRequire.resolve(
      '@semantic-release/release-notes-generator'
    );
    const { generateNotes: legacyNotes } = await import(
      pathToFileURL(generator)
    );
    return legacyNotes({}, context);
  }
  if (candidate?.version === context.nextRelease.version)
    return markdownNotes(candidate.notes);
  const previous = await optionalJson(snapshotPath);
  if (previous?.version === context.nextRelease.version) {
    candidate = previous;
    return markdownNotes(candidate.notes);
  }
  const current =
    context.nextRelease.gitHead ??
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const verified = context.env.ERP_VERIFIED_REVISIONS;
  if (!options.preview && !verified)
    throw new Error(
      'Production snapshot is required before tagging the release'
    );
  candidate = await collect(
    github(token),
    previous,
    context.nextRelease.version,
    current,
    verified ? JSON.parse(verified) : undefined
  );

  const editorial = await optionalJson('release/editorial.json');
  if (!options.preview && editorial?.version === candidate.version) {
    if (editorial.source !== editorialDraft().source)
      throw new Error('Release items changed. Refresh the editorial preview.');
    if (
      !Array.isArray(editorial.notes) ||
      (!candidate.notes.length && editorial.notes.length > 0) ||
      !editorial.notes.every(note => typeof note === 'string' && note.trim())
    ) {
      throw new Error('Invalid editorial release notes');
    }
    candidate.notes = [...new Set(editorial.notes.map(note => note.trim()))];
  }
  return markdownNotes(candidate.notes);
}

function markdownNotes(notes) {
  // Escape Markdown syntax and HTML in the public GitHub release. The UI renders plain text.
  return releaseSections(notes).map(section => {
    const items = section.notes.map((note, index) =>
      (index + 1) + '. ' + note.replace(/[\\`*_{}\[\]()<>#!|]/g, '\\$&')
    );

    return '### ' + section.title + '\n\n' + items.join('\n');
  }).join('\n\n');
}

export async function prepare(_, context) {
  if (!context.env.ERP_RELEASE_READ_TOKEN) return;
  if (!candidate || candidate.version !== context.nextRelease.version)
    throw new Error('Missing prepared release');
  await mkdir('release', { recursive: true });
  await writeFile(snapshotPath, JSON.stringify(candidate, null, 2) + '\n');
}
