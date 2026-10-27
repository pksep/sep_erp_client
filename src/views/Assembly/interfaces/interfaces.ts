import { IDataTestidProp } from '@/utils/types/types';
import { IzdType, type ModelOperation } from '@pksep/zod-shared';

export interface AssembleTableBodyItem {
  number?: number;
  id?: number;
  cbedId?: number;
  discontinued?: boolean;
  attention?: boolean;
  isOrderedByStockOrder?: boolean;
  image: string;
  type?: IzdType;
  designation: string;
  description?: string;
  name?: string;
  ordered?: number;
  operations: number;
  completionPercent: number;
  complectataionReadiness?: string;
  startTimeDelay: number;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay: number | null;
  productionDelay?: number;
  calculateNeedsTime?: string | Date;
  calculatedCreateTime?: string | Date;
  collected?: number;
  completionToBuild: string;
  timeComplete?: number;
  orderedByPz?: number;
  orderDemand?: number;
  deficit?: number | string;
  countOfSclad?: number;
  quantityToComplect?: number;
  startTime?: string | Date;
  prevStartTime?: string | Date;
  totalTime?: string | Date;
  firstPlanReadyDate?: string | Date;
  operationsArr?: Pick<ModelOperation, 'mainTime'>[];
  shipmentId: number | undefined | null;
}

export type TableHeaderItems = Array<{
  label: string;
  selectionTranslationKey?: string;
}>;

export enum AssemblyTableTypeEnum {
  assembly = 'assembly',
  assemblySclad = 'assemblySclad'
}

export interface IAssemblyTemplateProps extends IDataTestidProp {
  type: AssemblyTableTypeEnum;
}
