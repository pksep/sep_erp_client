export type TColumnStatus = 'queued' | 'in_progress' | 'completed' | 'archived';

export type TColumnMovePermission = 'any_actions' | 'creators_only';

export interface IColumnUpdatePayload {
  title?: string;
  color?: string;
  status?: TColumnStatus | null;
  movePermission?: TColumnMovePermission;
}
