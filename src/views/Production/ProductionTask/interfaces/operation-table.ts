import { WorkingType } from '@/stores/enums/production-task/';

export interface IOperationTableProps {
  operations: any[];
  title: string;
  workType: WorkingType;
}
