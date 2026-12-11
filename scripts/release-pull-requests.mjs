/**
 * Читает пользовательский раздел PR и удаляет скрытые подсказки шаблона.
 * @returns {string}
 */
export function extractReleaseChanges(body) {
  if (typeof body !== 'string') return '';

  const markdown = body.replace(/<!--[\s\S]*?-->/g, '').replace(/\r\n/g, '\n');
  const heading = /^##[ \t]+Что изменилось в ветке[ \t]*#*[ \t]*$/im.exec(
    markdown
  );
  if (!heading) return '';

  return markdown
    .slice(heading.index + heading[0].length)
    .split(/^#{1,2}[ \t]+/m, 1)[0]
    .trim();
}

/**
 * Связывает коммиты с PR, чьи итоговые коммиты вошли в тот же диапазон.
 * @returns {Promise<Map<string, { anchor: string, number: number, description: string }>>}
 */
export async function readPullRequestChanges(repo, commits) {
  const matches = new Map();
  if (!commits.length) return matches;

  const token =
    repo === 'sep_erp_client'
      ? process.env.GITHUB_TOKEN
      : process.env.ERP_RELEASE_READ_TOKEN;
  if (!token) {
    throw new Error(`Для чтения PR репозитория ${repo} нужен GitHub-токен.`);
  }

  const api = process.env.GITHUB_API_URL || 'https://api.github.com';
  const directions = new Map(
    commits.map(({ sha, direction }) => [sha, direction])
  );

  for (const { sha, direction } of commits) {
    const response = await fetch(
      `${api}/repos/pksep/${repo}/commits/${sha}/pulls?per_page=100`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28'
        },
        signal: AbortSignal.timeout(15_000)
      }
    );

    if (!response.ok) {
      throw new Error(
        `GitHub вернул HTTP ${response.status} для ${repo}@${sha}.`
      );
    }

    const pulls = await response.json();
    if (!Array.isArray(pulls)) {
      throw new Error(
        `GitHub вернул некорректный список PR для ${repo}@${sha}.`
      );
    }

    // У коммита могут быть несколько PR, включая открытый или слитый в другой релиз.
    const merged = pulls.filter(
      pull =>
        pull?.merged_at &&
        Number.isSafeInteger(pull.number) &&
        pull.number > 0 &&
        pull.base?.repo?.full_name === `pksep/${repo}` &&
        directions.get(pull.merge_commit_sha) === direction
    );
    const pull =
      merged.find(candidate => candidate.merge_commit_sha === sha) ?? merged[0];
    const description = extractReleaseChanges(pull?.body);
    if (!description) continue;

    const match = {
      anchor: pull.merge_commit_sha,
      number: pull.number,
      description
    };
    matches.set(sha, match);
    // При rebase GitHub может связать промежуточный коммит с итоговым SHA PR.
    matches.set(match.anchor, match);
  }

  return matches;
}
