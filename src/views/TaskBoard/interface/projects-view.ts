export type TProjectsView = 'main' | 'gantt';

/** Необязательный режим переиспользования карточек без экрана канбана. */
export interface IProjectPageProps {
  modalOnly?: boolean;
  modalProjectId?: number;
}
