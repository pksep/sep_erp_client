import type { IBoardUserOption } from '@/stores/task-board-projects';

export interface IBoardUserAvatarProps {
  image?: string | null;
  name: string;
  size?: number;
}

export interface IBoardUserFilterProps {
  dataTestid?: string;
  defaultOption?: string;
  options?: IBoardUserOption[];
  title?: string;
}
