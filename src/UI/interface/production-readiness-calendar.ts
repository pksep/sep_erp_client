export interface ProductionReadinessCalendarProps {
  setDate?: Date | string | null;
  modelValue?: Date | null;
  /** Для начала ресурса и срока ПЗ исключает только обед, сохраняя индивидуальный график. */
  lunchOnly?: boolean;
}
