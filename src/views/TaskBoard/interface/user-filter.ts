import type { IBoardUserOption } from '@/stores/interface/task-board-projects';

export interface IBoardUserAvatarProps {
  image?: string | null;
  name: string;
  size?: number;
  borderRadius?: string;
}

export interface IBoardUserFilterProps {
  dataTestid?: string;
  defaultOption?: string;
  options?: IBoardUserOption[];
  title?: string;
  variant?: 'default' | 'task-card';
  /** В варианте task-card показывает список выбранных пользователей без редактора. */
  readOnly?: boolean;
  isPosibleToClear?: boolean;
  fixedOptions?: boolean;
  /** Привязка фиксированного списка; без значения сохраняется автоматический выбор края. */
  optionsAlign?: 'start' | 'end';
}
