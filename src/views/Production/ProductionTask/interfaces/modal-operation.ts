import { WorkingType } from '@/stores/production-task';

interface IFilterByIds {
  id: number;
}

export interface IModalOperationProps {
  operation: unknown;
  workType: WorkingType;
  filterByIds: IFilterByIds[];
}
