import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';

export interface ITOperationListProps {
  operations: IGetOperarationListResponse[];
  dataTestid?: string;
}
