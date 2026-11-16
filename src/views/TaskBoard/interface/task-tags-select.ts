import type { TagOption } from './task-card';

export interface ITaskTagsSelectProps {
  modelValue?: string[];
  options?: TagOption[];
  /** Показывает теги задач встроенными цветовыми вариантами YBadges. */
  semanticColors?: boolean;
  fixedDropdown?: boolean;
  dataTestid?: string;
  single?: boolean;
  disallowNull?: boolean;
  disabled?: boolean;
  externalPicker?: boolean;
  allowPick?: boolean;
  allowRemove?: boolean;
}
