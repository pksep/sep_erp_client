import type { TColumnMovePermission } from '../interface/column-status';
/** Читает устаревшее поле старых снимков доски; права задаются проектом. */
export function normalizeColumnMovePermission(
  value: unknown
): TColumnMovePermission {
  return value === 'creators_only' ? value : 'any_actions';
}
