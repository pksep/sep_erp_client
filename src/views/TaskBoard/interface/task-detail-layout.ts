export interface ITaskDetailLayoutProps {
  open: boolean;
  expanded?: boolean;
  dataTestid?: string;
}

export interface ITaskDetailHeaderProps {
  number?: string;
  canShare?: boolean;
  canDuplicate?: boolean;
  disabled?: boolean;
  shareHint?: string;
  duplicateHint?: string;
  dataTestid?: string;
}

export interface ITaskAttributeRowProps {
  label?: string;
  required?: boolean;
}
