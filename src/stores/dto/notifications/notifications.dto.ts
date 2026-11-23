export class AddUserActionNotifiedDto {
  title: string;
  message: string;
  type: string;
  id: any;
  /** Не удаляется по таймеру и не вытесняется обычными сообщениями. */
  persistent?: boolean;
  /** Показывает компактный статус с индикатором загрузки вместо обычного сообщения. */
  loading?: boolean;
  /** Добавляет штатную информационную иконку в компактную плашку. */
  icon?: 'info';
  /** Показывает плашку с обновлением страницы и ручным закрытием. */
  reload?: boolean;
}
