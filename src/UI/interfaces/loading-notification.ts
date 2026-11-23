/** Содержимое неблокирующего статуса операции и её завершения. */
export interface ILoadingNotificationProps {
  title: string;
  message: string;
  /** По умолчанию сохраняет индикатор продолжающейся операции. */
  loading?: boolean;
}
