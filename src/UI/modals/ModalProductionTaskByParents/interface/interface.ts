import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IzdType, StockOrderType } from '@pksep/zod-shared';
import type { TOrdersSummaryByEntityResponse } from '@/api/interface/orders-summary-by-entity-response.type';
import type { ITablePTByEntityTask } from '@/components/ProductionTask/interface';

export interface IModalProductionTaskByParentsProps extends IYModal {
  type: IzdType | null;
  id: number | null | undefined;
}

export interface IModalProductionTaskByParentsEmit extends IYModalEmit {}

export interface IModalProductionTaskByParentsState {
  name: string;
  designation: string;
  demandByPTParents: number;
  deficitByPTParents: number;
  quantityOnStock: number;
  loader: boolean;
  isFetchError: boolean;
  tasks: ITablePTByEntityTask[];
  selectedOperationId: number | undefined;
  selectedProductionEntityId: number | undefined;
  selectedProductionEntityType: StockOrderType | undefined;
  selectedProductionTaskId: number | undefined;
  isShowOperationByPtModal: boolean;
  ordersSummary: TOrdersSummaryByEntityResponse | null;
}
