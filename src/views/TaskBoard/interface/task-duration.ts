/** Плановая длительность хранится в минутах, без календарной даты. */
export interface ITaskDurationParts {
  hours: number;
  minutes: number;
}

export interface ITaskDurationPickerProps {
  modelValue: number | null;
  disabled?: boolean;
  dataTestid?: string;
}
