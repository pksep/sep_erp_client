import type { IBoardProjectItem } from '@/stores/interface/task-board-projects';

/** Раздел главной страницы; избранное не изменяет принадлежность проекта. */
export interface IProjectsSection {
  id: 'Favorites' | 'MyProjects' | 'AllProjects';
  title: string;
  projects: IBoardProjectItem[];
}

/** Избранное остаётся над отдельной вертикальной областью обычных разделов. */
export interface IProjectsSectionGroup {
  id: 'favorites' | 'sections';
  sections: IProjectsSection[];
}

export type TProjectsCollapsibleSection =
  | 'AllProjects'
  | 'MyProjects'
  | 'created'
  | 'assigned';

export interface IProjectsSectionPreferences {
  isOpen: (section: TProjectsCollapsibleSection) => boolean;
  remember: (section: TProjectsCollapsibleSection, event: Event) => void;
}
