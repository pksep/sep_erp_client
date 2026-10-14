export class AddUserActionNotifiedDto {
  title: string;
  message: string;
  type: string;
  id: any;
  /** Уведомление удаляется владельцем операции, а не таймером или пользователем. */
  persistent?: boolean;
}
