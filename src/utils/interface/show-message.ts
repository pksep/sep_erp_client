/**
 * Модель уведомления, которое временно сохраняется для повторного показа после reload.
 */
export interface IStoredShowMessage {
  title: string;
  message: string;
  type: string;
  id: string;
  expiresAt: number;
}
