import type {
  ITableSortItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import type {
  tablesEnumConfig,
  ProductionPlanSortField,
  IzdType,
  StockOrderType
} from '@pksep/zod-shared';
import type { IExecutiveTableItem } from './index';

export type ExecutiveEquipmentColumn = ITableSortItem<tablesEnumConfig> & {
  colClass?: string;
};

export type ExecutiveEquipmentHeaderItem =
  | {
      column: ExecutiveEquipmentColumn;
      dataTestid?: string;
      key: tablesEnumConfig;
      type: 'column';
    }
  | {
      key: 'marks';
      type: 'marks';
    };

export type ExecutiveEquipmentResultCell = {
  classes: string[];
  colspan: number;
  key: string;
  value: number | string;
};

export type ExecutiveEquipmentRenderData = {
  idx: number;
  item: IExecutiveTableItem;
};

export type TaskDelaySortField =
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.calculatedStartTimeDelay;

export interface IExecutiveEquipmentState {
  selectedId: number | null;
  selectedType: IzdType | null;
  selectedMarkItem: IExecutiveTableItem | null;
  selectedMarkId: number | null;
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowMetalloworkingOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowPTByParentModal: boolean;
  isShowOrdersModal: boolean;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  isShowMaterialModal: boolean;
  isShowMarkModal: boolean;
  isShowOperationByPtModal: boolean;
  oldPositions: IExecutiveTableItem[];
  positions: IExecutiveTableItem[];
  selectedEntityId: number | null;
  selecteEntityType: StockOrderType | null;
  selectProductionTaskId: number | null;
  searchString: string;
  sortThColumns: Record<
    TaskDelaySortField,
    ITableSortThItemWithNumber<TaskDelaySortField>
  >;
}
