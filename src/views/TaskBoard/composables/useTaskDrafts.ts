import type { TTaskAttributeValues } from '@/views/TaskBoard/interface/task-attribute';
import type { ITaskEntity } from '../interface/task-entity';
import { normalizeTaskEntity } from '../utils/task-entity';

const TASK_DRAFTS_DB_NAME = 'task-board-drafts';
const TASK_DRAFTS_STORE_NAME = 'drafts';

export interface ITaskDraftContext {
  projectId: number;
  columnId: number | null;
  taskId?: number | null;
  parentTaskId?: number | null;
  modalKind?: 'task' | 'subtask';
}

export interface ITaskDraftPayload {
  linkedEntity?: ITaskEntity | null;
  title: string;
  description: string;
  controllerIds?: string[];
  responsibleIds?: string[];
  timeNormMinutes?: number | null;
  assigneeIds: string[];
  dueDate: Date | null;
  startDate: Date | null;
  customAttributeValues: TTaskAttributeValues;
  approvalStatus: string;
  priority: string;
  tags: string[];
  taskNumber: number;
  updatedAt: string;
}

interface IStoredTaskDraft
  extends Omit<ITaskDraftPayload, 'dueDate' | 'startDate'> {
  key: string;
  dueDate: string | null;
  startDate: string | null;
}

function getDraftModalKind(context: ITaskDraftContext): 'task' | 'subtask' {
  return context.modalKind || 'task';
}

function buildLegacyTaskDraftKey(context: ITaskDraftContext): string {
  return [
    'task-board:draft:new',
    context.projectId,
    getDraftModalKind(context),
    context.columnId ?? 'none',
    context.parentTaskId ?? 'root'
  ].join(':');
}

function buildTaskDraftKey(context: ITaskDraftContext): string {
  if (context.taskId) {
    return `task-board:draft:task:${context.taskId}`;
  }

  const modalKind = getDraftModalKind(context);
  if (modalKind === 'subtask') {
    return [
      'task-board:draft:new',
      context.projectId,
      modalKind,
      context.parentTaskId ?? 'root'
    ].join(':');
  }

  return ['task-board:draft:new', context.projectId, modalKind, 'root'].join(
    ':'
  );
}

function mapStoredTaskDraft(stored: IStoredTaskDraft): ITaskDraftPayload {
  return {
    linkedEntity: normalizeTaskEntity(stored.linkedEntity),
    title: stored.title,
    description: stored.description,
    controllerIds: stored.controllerIds,
    responsibleIds: stored.responsibleIds ?? [],
    timeNormMinutes: stored.timeNormMinutes ?? null,
    assigneeIds: stored.assigneeIds || [],
    dueDate: stored.dueDate ? new Date(stored.dueDate) : null,
    startDate: stored.startDate ? new Date(stored.startDate) : null,
    customAttributeValues: stored.customAttributeValues || {},
    approvalStatus: stored.approvalStatus,
    priority: stored.priority,
    tags: stored.tags || [],
    taskNumber: stored.taskNumber,
    updatedAt: stored.updatedAt
  };
}

function isLegacyDraftMatch(key: string, context: ITaskDraftContext): boolean {
  const parts = key.split(':');
  if (parts.length !== 7) {
    return false;
  }

  const [scope, entity, draftType, projectId, modalKind, , parentTaskId] =
    parts;
  if (
    scope !== 'task-board' ||
    entity !== 'draft' ||
    draftType !== 'new' ||
    projectId !== String(context.projectId) ||
    modalKind !== getDraftModalKind(context)
  ) {
    return false;
  }

  if (modalKind === 'subtask') {
    return parentTaskId === String(context.parentTaskId ?? 'root');
  }

  return parentTaskId === 'root';
}

async function findLegacyTaskDrafts(
  context: ITaskDraftContext
): Promise<IStoredTaskDraft[]> {
  if (context.taskId) {
    return [];
  }

  const currentKey = buildTaskDraftKey(context);
  const legacyKey = buildLegacyTaskDraftKey(context);

  const drafts = await withStore<IStoredTaskDraft[]>(
    'readonly',
    (store, resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () =>
        resolve((request.result as IStoredTaskDraft[] | undefined) || []);
      request.onerror = () => reject(request.error);
    }
  );

  return drafts
    .filter(
      draft =>
        draft.key !== currentKey &&
        (draft.key === legacyKey || isLegacyDraftMatch(draft.key, context))
    )
    .sort(
      (left, right) =>
        new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
    );
}

async function deleteTaskDraftByKey(key: string): Promise<void> {
  await withStore<void>('readwrite', (store, resolve, reject) => {
    const request = store.delete(key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(TASK_DRAFTS_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(TASK_DRAFTS_STORE_NAME)) {
        db.createObjectStore(TASK_DRAFTS_STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

function withStore<T>(
  mode: IDBTransactionMode,
  handler: (
    store: IDBObjectStore,
    resolve: (value: T) => void,
    reject: (reason?: unknown) => void
  ) => void
): Promise<T> {
  return getDb().then(
    db =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(TASK_DRAFTS_STORE_NAME, mode);
        const store = transaction.objectStore(TASK_DRAFTS_STORE_NAME);
        handler(store, resolve, reject);
      })
  );
}

export async function loadTaskDraft(
  context: ITaskDraftContext
): Promise<ITaskDraftPayload | null> {
  const key = buildTaskDraftKey(context);

  const stored = await withStore<IStoredTaskDraft | null>(
    'readonly',
    (store, resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () =>
        resolve((request.result as IStoredTaskDraft | undefined) || null);
      request.onerror = () => reject(request.error);
    }
  );

  if (stored) {
    return mapStoredTaskDraft(stored);
  }

  const legacyDraft = (await findLegacyTaskDrafts(context))[0] || null;
  if (!legacyDraft) {
    return null;
  }

  try {
    await saveTaskDraft(context, {
      linkedEntity: normalizeTaskEntity(legacyDraft.linkedEntity),
      title: legacyDraft.title,
      description: legacyDraft.description,
      assigneeIds: legacyDraft.assigneeIds || [],
      dueDate: legacyDraft.dueDate ? new Date(legacyDraft.dueDate) : null,
      startDate: legacyDraft.startDate ? new Date(legacyDraft.startDate) : null,
      customAttributeValues: legacyDraft.customAttributeValues || {},
      approvalStatus: legacyDraft.approvalStatus,
      priority: legacyDraft.priority,
      tags: legacyDraft.tags || [],
      taskNumber: legacyDraft.taskNumber
    });

    await deleteTaskDraftByKey(legacyDraft.key);
  } catch {
    // ignore draft migration errors
  }

  return mapStoredTaskDraft(legacyDraft);
}

export async function saveTaskDraft(
  context: ITaskDraftContext,
  payload: Omit<ITaskDraftPayload, 'updatedAt'>
): Promise<void> {
  const key = buildTaskDraftKey(context);

  await withStore<void>('readwrite', (store, resolve, reject) => {
    const request = store.put({
      key,
      ...payload,
      dueDate: payload.dueDate ? payload.dueDate.toISOString() : null,
      startDate: payload.startDate ? payload.startDate.toISOString() : null,
      updatedAt: new Date().toISOString()
    } satisfies IStoredTaskDraft);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteTaskDraft(
  context: ITaskDraftContext
): Promise<void> {
  const keysToDelete = new Set([buildTaskDraftKey(context)]);

  for (const draft of await findLegacyTaskDrafts(context)) {
    keysToDelete.add(draft.key);
  }

  await Promise.all([...keysToDelete].map(key => deleteTaskDraftByKey(key)));
}

export { buildTaskDraftKey };
