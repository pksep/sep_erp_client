/** One session's pending unread demands; completed counts are never cached. */
export interface INotificationUnreadRefresh {
  sessionRevision: number;
  pending: boolean;
  promise: Promise<number> | null;
  controller: AbortController;
}
