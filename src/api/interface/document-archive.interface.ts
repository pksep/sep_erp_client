/** Параметры существующего маршрута смены архивного статуса документа. */
export interface IBanDocumentRequest {
  id: number;
  unpin?: boolean;
  /** Без значения маршрут сохраняет прежнее поведение переключения статуса. */
  archived?: boolean;
}
