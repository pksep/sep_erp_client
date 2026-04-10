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
  title: string;
  description: string;
  assigneeIds: string[];
  dueDate: Date | null;
  approvalStatus: string;
  priority: string;
  tags: string[];
  taskNumber: number;
  updatedAt: string;
}

interface IStoredTaskDraft extends Omit<ITaskDraftPayload, 'dueDate'> {
  key: string;
  dueDate: string | null;
}

function buildTaskDraftKey(context: ITaskDraftContext): string {
  if (context.taskId) {
    return `task-board:draft:task:${context.taskId}`;
  }

  return [
    'task-board:draft:new',
    context.projectId,
    context.modalKind || 'task',
    context.columnId ?? 'none',
    context.parentTaskId ?? 'root'
  ].join(':');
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

  if (!stored) {
    return null;
  }

  return {
    title: stored.title,
    description: stored.description,
    assigneeIds: stored.assigneeIds || [],
    dueDate: stored.dueDate ? new Date(stored.dueDate) : null,
    approvalStatus: stored.approvalStatus,
    priority: stored.priority,
    tags: stored.tags || [],
    taskNumber: stored.taskNumber,
    updatedAt: stored.updatedAt
  };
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
      updatedAt: new Date().toISOString()
    } satisfies IStoredTaskDraft);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteTaskDraft(
  context: ITaskDraftContext
): Promise<void> {
  const key = buildTaskDraftKey(context);

  await withStore<void>('readwrite', (store, resolve, reject) => {
    const request = store.delete(key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export { buildTaskDraftKey };
