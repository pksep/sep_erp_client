/** Поля задачи, влияющие на два календарных показателя загрузки. */
export interface IBoardTaskWorkloadDates {
  startDate?: string | null;
  dueDate?: string | null;
  timeNormMinutes?: number | null;
}

/** Факт назначения из Board; executorId всегда относится к ERP. */
export interface IExecutorWorkloadTask extends IBoardTaskWorkloadDates {
  executorId: number;
  taskId: number;
  projectId: number;
  projectName: string;
  isDebt?: boolean;
}

export interface IWorkloadProject {
  projectId: number;
  projectName: string;
  isDebt: boolean;
}
