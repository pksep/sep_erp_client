import type {
  IErpReleaseNotes,
  IErpReleaseUpdate
} from './interface/release-notes';

const FIRST_LAUNCH_KEY = 'erp_release_first_launch_version';
const CURRENT_VERSION_KEY = 'erp_release_current_version';
const versionPattern = /^v\d+\.\d+\.\d+$/;
const versionOrder = new Intl.Collator('en', { numeric: true });

/** Читает версии и пользовательские пункты из файла релизов. */
export function parseErpReleaseNotes(markdown: string): IErpReleaseNotes[] {
  return markdown
    .split(/^## /m)
    .flatMap(section => {
      const [heading, ...lines] = section.split(/\r?\n/);
      const version = heading.trim();

      // Технические строки со ссылками остаются в файле релиза.
      if (!versionPattern.test(version)) return [];

      const changes = lines
        .filter(line => line.startsWith('- '))
        .map(line =>
          line
            .slice(2)
            .trim()
            .replace(/\\([\\<>`*_[\]])/g, '$1')
        )
        .filter(Boolean);

      return [{ version, changes }];
    })
    .sort((left, right) => versionOrder.compare(right.version, left.version));
}

/** Запоминает версию запуска и возвращает новости, которые ещё не показывались. */
export function readErpReleaseUpdate(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  markdown: string
): IErpReleaseUpdate | null {
  const history = parseErpReleaseNotes(markdown);
  const current = history[0]?.version;

  if (!current) return null;

  const first = storage.getItem(FIRST_LAUNCH_KEY);
  const previous = storage.getItem(CURRENT_VERSION_KEY);

  // При первом запуске обе записи начинаются с установленной версии.
  if (!first || !previous || !versionPattern.test(previous)) {
    storage.setItem(CURRENT_VERSION_KEY, current);
    if (!first) storage.setItem(FIRST_LAUNCH_KEY, current);
    return null;
  }

  // Старая сборка в другой вкладке не должна перезаписывать текущую версию.
  if (versionOrder.compare(current, previous) <= 0) return null;

  const missed = history.filter(
    release => versionOrder.compare(release.version, previous) > 0
  );
  const releases = missed.filter(release => release.changes.length);

  // Технический релиз тоже продвигает версию и обходится без окна.
  storage.setItem(CURRENT_VERSION_KEY, current);
  if (!releases.length) return null;

  return {
    versionLabel: missed.length > 1 ? `${previous}-${current}` : current,
    releases
  };
}
