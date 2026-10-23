import type { TagOption } from './task-card';

export interface ITaskTagsSelectProps {
  modelValue?: string[];
  options?: TagOption[];
  fixedDropdown?: boolean;
  dataTestid?: string;
  single?: boolean;
  disallowNull?: boolean;
  disabled?: boolean;
  externalPicker?: boolean;
  allowPick?: boolean;
  allowRemove?: boolean;
}
