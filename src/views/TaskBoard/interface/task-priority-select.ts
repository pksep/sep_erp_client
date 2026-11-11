export interface PriorityOption {
  value: string;
  label: string;
  icon: string;
}

export interface ITaskPrioritySelectProps {
  modelValue?: string;
  fixedDropdown?: boolean;
  placeholder?: string;
  dataTestid?: string;
}
