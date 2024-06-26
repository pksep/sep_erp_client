import { WorkingType } from '@/stores/production-task';

interface IFilterByIds {
  id: number;
}

export interface IModalOperationProps {
  operation: any;
  workType: WorkingType;
  filterByIds: IFilterByIds[];
}
