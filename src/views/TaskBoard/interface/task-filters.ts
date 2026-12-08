import type {
  IBoardTagItem,
  IBoardUserOption
} from '@/stores/interface/task-board-projects';
import type { TBoardArchiveMode } from './archive';
import type { IRangeForDatePicker } from '@pksep/yui';

export type TTaskBoardOptionalFilter =
  | 'assignee'
  | 'creator'
  | 'priority'
  | 'tag'
  | 'archive'
  | 'date'
  | 'subtasks';

export interface ITaskBoardSelectOption {
  key: string;
  value: string;
  hint?: string;
}

export interface ITaskBoardFilterDefinition {
  key: TTaskBoardOptionalFilter;
  label: string;
}

export interface IBoardCustomFilterDefinition {
  key: string;
  label: string;
}

export interface ITaskBoardFiltersProps {
  archivedBoards?: boolean;
  canEditProject?: boolean;
  projectOptions?: ITaskBoardSelectOption[];
  users?: IBoardUserOption[];
  tags?: IBoardTagItem[];
  dataTestid?: string;
  customFilters?: IBoardCustomFilterDefinition[];
  initialCustomFilters?: string[];
  searchPlaceholder?: string;
  showSearch?: boolean;
  actionsRight?: boolean;
  ariaLabel?: string;
  viewTourId?: string;
  searchTourId?: string;
}

export interface ITaskBoardFilterValues {
  dateRange: IRangeForDatePicker;
  archive: TBoardArchiveMode;
  search: string;
  projectId: string;
  assigneeIds: string[];
  creatorIds: string[];
  priorities: string[];
  tagIds: string[];
  showSubtasks: boolean;
}

export interface ITaskBoardStoredFilterValues {
  dateRange: IRangeForDatePicker;
  archive: TBoardArchiveMode;
  search: string;
  activeFilters: TTaskBoardOptionalFilter[];
  assigneeIds: string[];
  creatorIds: string[];
  priorities: string[];
  tagIds: string[];
  showSubtasks: boolean;
}

/** Прежний формат браузерного хранилища, читаемый только при переходе к одному календарю. */
export interface ITaskBoardLegacyDateFilterValues {
  startDateRange?: unknown;
  dueDateRange?: unknown;
}
