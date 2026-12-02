import type { ITableSortItem } from '@/UI/interfaces/interfaces';
import type {
  tablesEnumConfig,
  IzdType,
  StockOrderType
} from '@pksep/zod-shared';
import type { IExecutiveTableItemNew } from './index';
import type { ExecutiveSortColumns } from './executive-sorting';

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
  sortThColumns: ExecutiveSortColumns;
}
