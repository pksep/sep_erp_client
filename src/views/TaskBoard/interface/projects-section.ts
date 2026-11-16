import type { IBoardProjectItem } from '@/stores/interface/task-board-projects';
import type { TColumnStatus } from './column-status';
import type { TPersonalTaskScope } from './personal-task';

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
  statuses: (section: TPersonalTaskScope) => TColumnStatus[];
  rememberStatuses: (section: TPersonalTaskScope, values: unknown) => void;
}
