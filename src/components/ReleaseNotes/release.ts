import type { ErpRelease } from './interface/release';

const versionPattern = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;

/** Принимает только формат опубликованного выпуска. */
export function parseRelease(value: unknown): ErpRelease | null {
  if (
    !value ||
    typeof value !== 'object' ||
    !('version' in value) ||
    typeof value.version !== 'string' ||
    value.version.length > 64 ||
    !versionPattern.test(value.version) ||
    !('notes' in value) ||
    !Array.isArray(value.notes) ||
    !value.notes.every(note => typeof note === 'string')
  ) {
    return null;
  }

  return { version: value.version, notes: value.notes };
}

/** Сравнивает числовые части, в том числе при переходе с 2.9 на 2.10. */
export function compareVersions(left: string, right: string): number {
  const parts = right.split('.');

  for (const [index, part] of left.split('.').entries()) {
    const other = parts[index];
    if (part !== other) {
      return part.length - other.length || (part > other ? 1 : -1);
    }
  }

  return 0;
}
