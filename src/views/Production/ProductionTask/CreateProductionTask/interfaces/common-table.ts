import { WorkingType } from '@/stores/enums/production-task/';

export interface ICommonTableProps {
  items: any[];
  typeWorking: WorkingType;
  changePrioryIdx?: boolean;
  delitePosition?: boolean;
}
