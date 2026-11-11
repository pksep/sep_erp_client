import type { IBoardProjectItem } from '@/stores/interface/task-board-projects';

/** Единый раздел проектов; избранное задаёт порядок без отдельных копий карточек. */
export interface IProjectsSection {
  id: 'AllProjects';
  title: string;
  projects: IBoardProjectItem[];
}

export type TProjectsCollapsibleSection =
  | 'AllProjects'
  | 'created'
  | 'assigned';

export interface IProjectsSectionPreferences {
  isOpen: (section: TProjectsCollapsibleSection) => boolean;
  remember: (section: TProjectsCollapsibleSection, event: Event) => void;
}
