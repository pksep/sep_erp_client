/** Краткое сообщение чата, полученное через сервис уведомлений ERP. */
export interface ChatNotification {
  source: string;
  messageId: string;
  topicId: string;
  topicType: 'DM' | 'GROUP';
  title: string;
  body: string;
  createdAt: string;
  isMuted: boolean;
}

export interface ChatNotificationSummary {
  unreadCount: number;
  mutedOnly: boolean;
  notifications: ChatNotification[];
}

export interface ChatNotificationUpdate {
  kind: 'created' | 'read' | 'deleted' | 'settings';
  source?: string;
  messageId?: string;
}
