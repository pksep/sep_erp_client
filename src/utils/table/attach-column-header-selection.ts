import type {
  ColumnHeaderChoice,
  ColumnHeaderSelection,
  ColumnHeaderSelectionOptions
} from './interface/column-header-selection';
import { getHtmlPrintHeaderFields } from '@/utils/print/html-table-columns';

export type {
  ColumnHeaderChoice,
  ColumnHeaderSelection
} from './interface/column-header-selection';

/** Приводит подписи таблицы и панели к одному виду для сопоставления. */
const normalizeLabel = (label: string): string => {
  return label.replace(/\s+/g, ' ').trim().toLocaleLowerCase();
};

/** Finds the closest surrounding data table with headings represented in the panel. */
export const findColumnSelectionTable = (
  panel: HTMLElement,
  columns: ReadonlyArray<ColumnHeaderChoice>
): HTMLElement | null => {
  const fields = new Set(columns.map(column => column.field));
  const labels = new Set(
    columns.map(column => normalizeLabel(column.label)).filter(Boolean)
  );

  for (
    let ancestor = panel.parentElement;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    let bestTable: HTMLElement | null = null;
    let bestScore = 0;

    for (const table of ancestor.querySelectorAll<HTMLElement>('table')) {
      if (panel.contains(table)) continue;

      let score = 0;

      for (const header of table.querySelectorAll<HTMLElement>('thead th')) {
        const markedField =
          header.dataset.columnSelectKey || header.dataset.excelColumn;
        const label = normalizeLabel(
          header.innerText || header.textContent || ''
        );

        if ((markedField && fields.has(markedField)) || labels.has(label))
          score += 1;
      }

      if (score > bestScore) {
        bestTable = table;
        bestScore = score;
      }
    }

    if (bestTable) return bestTable;
  }

  return null;
};

/** Makes matching table headings control the same selection as the side panel. */
export const attachColumnHeaderSelection = (
  options: ColumnHeaderSelectionOptions
): ColumnHeaderSelection => {
  const originalTabIndices = new Map<HTMLElement, string | null>();
  let headerFields = new Map<HTMLElement, string>();

  /** Возвращает исходные атрибуты заголовка после закрытия панели. */
  const restoreHeader = (header: HTMLElement): void => {
    header.removeAttribute('data-column-choice');
    header.removeAttribute('data-column-choice-selected');

    const tabIndex = originalTabIndices.get(header);

    if (tabIndex === null) header.removeAttribute('tabindex');
    else if (tabIndex !== undefined) header.setAttribute('tabindex', tabIndex);

    originalTabIndices.delete(header);
  };

  /** Синхронизирует только доступные заголовки с текущим выбором панели. */
  const refresh = (): void => {
    const columns = options.getColumns();
    const available = new Set(columns.map(column => column.field));
    const printFields = columns.some(column =>
      column.field.startsWith('print-table-')
    )
      ? getHtmlPrintHeaderFields(options.root)
      : new Map<HTMLElement, string>();
    const fieldsByLabel = new Map<string, string | null>();

    for (const column of columns) {
      const label = normalizeLabel(column.label);

      if (!label) continue;

      fieldsByLabel.set(label, fieldsByLabel.has(label) ? null : column.field);
    }

    const nextFields = new Map<HTMLElement, string>();
    const headers = options.root.querySelectorAll<HTMLElement>(
      'thead th, thead [role="columnheader"]'
    );

    for (const header of headers) {
      const markedField =
        header.dataset.columnSelectKey || header.dataset.excelColumn;
      const labelField = fieldsByLabel.get(
        normalizeLabel(header.innerText || header.textContent || '')
      );
      const field =
        printFields.get(header) ??
        (markedField && available.has(markedField) ? markedField : labelField);

      if (!field || !available.has(field)) continue;

      nextFields.set(header, field);

      if (!originalTabIndices.has(header)) {
        originalTabIndices.set(header, header.getAttribute('tabindex'));
        header.tabIndex = 0;
      }

      header.setAttribute('data-column-choice', '');
      header.setAttribute(
        'data-column-choice-selected',
        String(options.getSelected().has(field))
      );
    }

    for (const header of headerFields.keys()) {
      if (!nextFields.has(header)) restoreHeader(header);
    }

    headerFields = nextFields;
  };

  /** Передаёт выбор заголовка тому же обработчику, что используется в панели. */
  const toggleFromEvent = (event: Event): void => {
    if (!(event.target instanceof Element)) return;

    const header = event.target.closest<HTMLElement>('[data-column-choice]');
    const field = header ? headerFields.get(header) : undefined;

    if (!field) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    options.onToggle(field);
    refresh();
  };

  /** Обрабатывает мышь в открытой панели выбора столбцов. */
  const handleClick = (event: MouseEvent): void => {
    toggleFromEvent(event);
  };

  /** Позволяет выбирать столбец клавишами Enter и пробел. */
  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    toggleFromEvent(event);
  };

  const observer = new MutationObserver(refresh);

  options.root.addEventListener('click', handleClick, true);
  options.root.addEventListener('keydown', handleKeydown, true);
  observer.observe(options.root, { childList: true, subtree: true });
  refresh();

  /** Отключает наблюдение и восстанавливает заголовки без изменения данных. */
  const dispose = (): void => {
    observer.disconnect();
    options.root.removeEventListener('click', handleClick, true);
    options.root.removeEventListener('keydown', handleKeydown, true);

    for (const header of headerFields.keys()) restoreHeader(header);

    headerFields.clear();
  };

  return { refresh, dispose };
};
