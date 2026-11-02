export interface IDueCalendarProps {
  date: string | null;
  productionTaskId: number;
}

export interface DueCalendarState {
  date: Date | null;
  prevDate: Date | null;
  changedValue: Date | null;
  showModal: boolean;
}
