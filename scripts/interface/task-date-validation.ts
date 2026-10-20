import type { Ref } from 'vue';

/** Управляемое окружение настоящих обработчиков закрытия карточки задачи. */
export interface ITaskDateValidationHarness {
  props: {
    open: boolean;
    isSaving: boolean;
    task: { id: number } | null;
  };
  form: {
    startDate: Date | null;
    dueDate: Date | null;
  };
  isArchived: Ref<boolean>;
  isClosing: Ref<boolean>;
  messages: string[];
  events: string[];
  flushCalls: number;
  draftSaveCalls: number;
  flushChanges: () => Promise<boolean>;
  close: () => Promise<void>;
  validateDates: () => boolean;
}

/** Управляет сетью и локальным черновиком отдельно от настоящего сохранения формы. */
export interface ITaskAutosaveHarness extends ITaskDateValidationHarness {
  requests: (Date | null)[];
  confirmUpdate: (ok: boolean) => void;
  finishDraft: () => void;
  releaseCleanup: () => void;
  failCleanup: () => void;
  cleanupCalls: () => number;
}
