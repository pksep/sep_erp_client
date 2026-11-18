import type { Ref } from 'vue';
import type { IRangeForDatePicker } from '@pksep/yui';

/** Состояние существующих фильтров отчёта, сохранённое отдельно для аккаунта. */
export interface ITimeTrackingPreferences {
  range: Ref<IRangeForDatePicker>;
  handleChange: (value: IRangeForDatePicker | Date | null) => void;
  sourceMode: Ref<string>;
  viewMode: Ref<string>;
  selectedEmployeeKeys: Ref<string[]>;
  getFilterQuery: () => Record<string, string | string[] | undefined>;
}
