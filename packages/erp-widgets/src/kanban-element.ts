/** Сохраняет DOM-наблюдение и пагинацию при выделении тела колонки в компонент. */
export function resolveKanbanElement(value: unknown): HTMLElement | null {
  if (typeof HTMLElement === 'undefined') return null;
  if (value instanceof HTMLElement) return value;
  if (
    value &&
    typeof value === 'object' &&
    'element' in value &&
    value.element instanceof HTMLElement
  )
    return value.element;

  return null;
}
