import type {
  ITableSortItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import type {
  ProductionPlanSortField,
  tablesEnumConfig,
  IzdType,
  StockOrderType
} from '@pksep/zod-shared';
import type { IExecutiveTableItem, IExecutiveTableItemNew } from './index';

export type TaskDelaySortField =
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.calculatedStartTimeDelay;

export type ExecutiveTableSortItem = ITableSortItem<tablesEnumConfig> & {
  dataTestId?: string;
};

export type ExecutiveHeaderItem =
  | {
      column: ExecutiveTableSortItem;
      dataTestid?: string;
      key: tablesEnumConfig;
      type: 'column';
    }
  | {
      key: 'marks';
      type: 'marks';
    };

export type ExecutiveResultRowCell = {
  classes: string[];
  colspan: number;
  key: string;
  value: number | string;
};

export interface IExecutiveTableNewState {
  positons: IExecutiveTableItemNew[];
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowOperationMetalloworkingModal: boolean;
  isShowEquipmentModal: boolean;
  isShowPTByParentModal: boolean;
  isShowUserModal: boolean;
  isShowOrdersModal: boolean;
  isShowOperationByPtModal: boolean;
  isShowMaterialModal: boolean;
  selectedId: null | number;
  selectedType: IzdType | null;
  selecteEntityType: StockOrderType | null;
  selectedEntityId: null | number;
  selectProductionTaskId: null | number;

  selectedMarkItem: IExecutiveTableItemNew | null;
  isShowMarkModal: boolean;
  searchString: string;
  sortThColumns: Record<
    TaskDelaySortField,
    ITableSortThItemWithNumber<TaskDelaySortField>
  >;
}
