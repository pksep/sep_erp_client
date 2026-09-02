import type { assemblyTableHeaderItems } from '../constants/assembly-table';

/** Ключ столбца, доступного в основной таблице сборки. */
export type AssemblyTableColumn =
  (typeof assemblyTableHeaderItems)[number]['label'];
