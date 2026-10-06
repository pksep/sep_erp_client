export type TColumnStatus = 'queued' | 'in_progress' | 'completed';

export interface IColumnUpdatePayload {
  title?: string;
  color?: string;
  status?: TColumnStatus | null;
}
