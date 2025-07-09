import { IDataTestidProp } from '@/utils/types/types';

export interface AssembleTableBodyItem {
  id?: number;
  cbedId?: number;
  discontinued?: boolean;
  image: string;
  type?: string;
  designation: string;
  description?: string;
  name?: string;
  ordered?: number;
  dateByUrgency: string;
  datePlanOrdered: string;
  operations: number;
  completionPercent: number;
  collected?: number;
  completionToBuild: string;
  timeComplete?: number;
  orderedByPz?: number;
  orderDemand?: number;
  deficit?: number;
  countOfSclad: number;
}

export type TableHeaderItems = Array<{
  label: string;
  labelTooltip?: string;
}>;

export enum AssemblyTableType {
  assembly = 'assembly',
  assemblySclad = 'assemblySclad'
}

export interface IAssemblyTemplateProps extends IDataTestidProp {
  type: AssemblyTableType;
}
