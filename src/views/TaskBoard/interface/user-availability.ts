/** Подтверждённое сервером изменение доступности исполнителя. */
export interface IBoardUserAvailabilityEvent {
  id: number;
  ban: boolean;
}
