/** Результат массового чтения с серверной границей для новых уведомлений. */
export interface IMarkAllNotificationsReadResult {
  success: boolean;
  affectedCount: number;
  readBefore?: string;
}
