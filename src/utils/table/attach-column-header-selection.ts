export interface ColumnHeaderChoice {
  field: string;
  label: string;
}

export interface ColumnHeaderSelection {
  refresh: () => void;
  dispose: () => void;
}

interface ColumnHeaderSelectionOptions {
  root: HTMLElement;
  getColumns: () => ReadonlyArray<ColumnHeaderChoice>;
  getSelected: () => ReadonlySet<string>;
  onToggle: (field: string) => void;
}

const normalizeLabel = (label: string): string => {
  return label.replace(/\s+/g, ' ').trim().toLocaleLowerCase();
};

/** Makes matching table headings control the same selection as the side panel. */
export const attachColumnHeaderSelection = (
  options: ColumnHeaderSelectionOptions
): ColumnHeaderSelection => {
  const originalTabIndices = new Map<HTMLElement, string | null>();
  let headerFields = new Map<HTMLElement, string>();

  const restoreHeader = (header: HTMLElement): void => {
    header.removeAttribute('data-column-choice');
    header.removeAttribute('data-column-choice-selected');

    const tabIndex = originalTabIndices.get(header);

    if (tabIndex === null) header.removeAttribute('tabindex');
    else if (tabIndex !== undefined) header.setAttribute('tabindex', tabIndex);

    originalTabIndices.delete(header);
  };

  const refresh = (): void => {
    const columns = options.getColumns();
    const available = new Set(columns.map(column => column.field));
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
        markedField && available.has(markedField) ? markedField : labelField;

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

  const handleClick = (event: MouseEvent): void => {
    toggleFromEvent(event);
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    toggleFromEvent(event);
  };

  const observer = new MutationObserver(refresh);

  options.root.addEventListener('click', handleClick, true);
  options.root.addEventListener('keydown', handleKeydown, true);
  observer.observe(options.root, { childList: true, subtree: true });
  refresh();

  const dispose = (): void => {
    observer.disconnect();
    options.root.removeEventListener('click', handleClick, true);
    options.root.removeEventListener('keydown', handleKeydown, true);

    for (const header of headerFields.keys()) restoreHeader(header);

    headerFields.clear();
  };

  return { refresh, dispose };
};
