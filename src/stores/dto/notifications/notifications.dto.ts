export class AddUserActionNotifiedDto {
  title: string;
  message: string;
  type: string;
  id: any;
  /** Уведомление удаляется владельцем операции, а не таймером или пользователем. */
  persistent?: boolean;
  /** Показывает компактный статус с индикатором загрузки вместо обычного сообщения. */
  loading?: boolean;
}
