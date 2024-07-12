import { WorkingType } from '@/stores/production-task';

export interface ICommonTableProps {
  items: any[];
  typeWorking: WorkingType;
  changePrioryIdx?: boolean;
}
