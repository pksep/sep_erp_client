import type { BadgesTypeEnum } from '@pksep/yui';
import type { ActionEntityTypes } from '@pksep/zod-shared';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';

export type TTaskCommentsView = 'comments' | 'history' | 'time';

export type TTaskHistoryAction =
  | 'created'
  | 'updated'
  | 'moved'
  | 'deleted'
  | 'commented';

export interface ITaskHistoryActor {
  id: number;
  image: string | null;
  initial: string | null;
  login: string;
}

export interface ITaskHistoryChange {
  after: unknown;
  before: unknown;
  field: string;
}

export interface ITaskHistoryCollectionDelta {
  addedIds: string[];
  removedIds: string[];
}

export interface ITaskHistoryEvent {
  actionType: TTaskHistoryAction;
  actor: ITaskHistoryActor | null;
  actorUserId: number | null;
  changes: ITaskHistoryChange[];
  createdAt: string;
  entityId: string;
  entityType: string;
  id: number;
  metadata: Record<string, unknown>;
  projectId: number;
}

export interface ITaskHistoryPage {
  items: ITaskHistoryEvent[];
  nextCursor: number | null;
}

export interface ITaskHistoryPart {
  badgeType?: BadgesTypeEnum;
  kind: 'text' | 'strong' | 'badge';
  text: string;
}

export interface ITaskHistoryLine {
  id: string;
  parts: ITaskHistoryPart[];
}

export interface ITaskHistoryTagReference {
  badgeType: BadgesTypeEnum;
  label: string;
}

export interface ITaskHistoryTagOption {
  bg: string;
  color: string;
  label: string;
  value: string;
}

export interface ITaskCommentsProps {
  /** Внешняя область прокрутки для догрузки комментариев компактного окна. */
  scrollContainerSelector?: string;
  entityType?: ActionEntityTypes;
  active?: boolean;
  showTime?: boolean;
  recordLabel?: string;
  readOnly?: boolean;
  boardId?: number | null;
  dataTestid?: string;
  projectId?: number | null;
  tags?: ITaskHistoryTagOption[];
  taskId?: number | null;
  users?: IBoardUserOption[];
  mentionParticipants?: IEditorMentionParticipant[];
}

export interface ITaskHistoryProps {
  formatEvent?: (event: ITaskHistoryEvent) => ITaskHistoryLine[];
  /** Внешняя лента использует тот же renderer, без второго запроса истории каждой задачи. */
  events?: ITaskHistoryEvent[];
  interactive?: boolean;
  boardId?: number | null;
  dataTestid?: string;
  projectId?: number | null;
  tags?: ITaskHistoryTagOption[];
  taskId: number;
  users?: IBoardUserOption[];
}
