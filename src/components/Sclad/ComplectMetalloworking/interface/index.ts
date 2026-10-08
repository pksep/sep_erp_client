import { IShortOperationItem } from '@/components/ProductionTask/interface';
import {
  ITableEmit,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSelectEmit,
  ITableSelectProps,
  ITableSortEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  DetalWorkpieceCharacteristics,
  ModelDocuments,
  ModelMaterial,
  ModelOperation,
  ProductionPlanSortField
} from '@pksep/zod-shared';

export type TComplectMetalloworkingTableOperationSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.orderedByProduction
  | ProductionPlanSortField.startTimeDelay
  | ProductionPlanSortField.calculatedStartTimeDelay
  | ProductionPlanSortField.productionDelay
>;

export interface IComplectMetallTableOperationItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  count: number;
  orderedByProduction: number;
  calculatedCreateTime?: string | Date | null;
  calculateNeedsTime?: string | Date | null;
  productionDelay: number | null;
  dateShipment: string;
  parametrs: DetalWorkpieceCharacteristics;
  workpiece: string;
  material?: ModelMaterial;
  operations: number;
  operationsArr: ModelOperation[];
  prevOperation?: IShortOperationItem | null;
  status: string;
  complited: number;
  remaining: number;
  standartTime: string;
  startTimeDelay: number | null;
  calculatedStartTimeDelay: number | null;
  dataExecution: string;
  executer: string;
  worked: string;
  nextOperation?: IShortOperationItem | null;
}

export interface IComplectMetallTableOperationItemExtension
  extends Omit<IComplectMetallTableOperationItem, 'number'> {
  id: number;
  detalId: number;
  shipmentId: number;
  currentId: number;
  currentTypeId: number;
  descriptions: string;
  attention: boolean;
  discontinued: boolean;
  isOrderedByStockOrder?: boolean;
  documents: ModelDocuments[];
  statusBadgesType: 'blue' | 'orange' | 'green';
}

export interface IComplectMetalloworkinTableOperationProps
  extends ITableProps,
    ITableSelectProps<keyof IComplectMetallTableOperationItem>,
    IDataTestidProp,
    ITableLoadProps {
  items: IComplectMetallTableOperationItemExtension[];
  isErrorFetch?: boolean;
}

export interface IComplectMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableRefreshEmit,
    ITableSelectEmit,
    ITableSortEmit<TComplectMetalloworkingTableOperationSortField> {}
