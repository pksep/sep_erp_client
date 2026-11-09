import type { ITaskActivityEvent } from './task-activity';

export interface ITaskActivityNotificationProps {
  event: ITaskActivityEvent;
}

/** Пересчёт карточки после асинхронного разрешения подписей в истории. */
export interface INotificationMessageLayout {
  refreshLayout: () => void;
}
