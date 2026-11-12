import type { INotification } from '@/types/notification';
import type { ITaskActivityEvent } from '@/views/TaskBoard/interface/task-activity';

export interface INotificationPushMessageProps {
  open: boolean;
  notifications: INotification[];
  taskNotifications?: ITaskActivityEvent[];
}
