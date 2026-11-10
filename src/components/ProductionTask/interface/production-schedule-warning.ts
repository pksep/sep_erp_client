/** Представление серверной рекомендации до следующей публикации общего пакета. */
export interface IProductionScheduleWarning {
  positionId: number;
  assignmentId: number | null;
  latenessMinutes: number;
  message: string;
  candidateResource: string | null;
  candidateName: string | null;
  suggestedQuantity: number | null;
  savedMinutes: number;
}

export interface IProductionScheduleNoticeProps {
  warning?: IProductionScheduleWarning | null;
  canSplit?: boolean;
}

export interface IProductionScheduleNoticeEmit {
  (event: 'split'): void;
}
