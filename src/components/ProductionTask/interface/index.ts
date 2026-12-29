import type { ITableOperationDelays } from '@/UI/Table/interface';
import { IOption } from '@/components/interface';
import type { IExecutiveAdditionalRow } from './executive-display-rows';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IAttentionState,
  IDiscontinuedState,
  ITableEmit,
  ITableLoadProps,
  ITableRefreshEmit,
  ITableItemState,
  ITableProps,
  ITableSelectProps,
  ITableSortEmit,
  ITableSortProps,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { ProductTypeEnum } from '@/utils/enums';
import { IDataTestidProp } from '@/utils/types/types';
import {
  DetalWorkpieceCharacteristics,
  EntityTypes,
  IgetTaskByOperations,
  ITaskByOperations,
  IzdType,
  ModelOperation,
  ModelEquipment,
  ModelProductionTask,
  ModelUser,
  ProductionOperationType,
  ProductionTaskResourceSortField,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import type {
  ModelDetal,
  ModelShipments,
  ReorderProductionTasksDtoZodType
} from '@pksep/zod-shared';
import type {
  ResourceQueueDrag,
  ResourceQueueRef
} from '@/api/interface/resource-queue-snapshot';
import type { IOrdersSummaryByParent } from './orders-summary-by-parent.interface';

export interface IShortOperationItem {
  /** Исходные просрочки API без изменения серверных расчётов. */
  operationDelays?: ITableOperationDelays;
  id: number;
  idx?: number;
  name: string;
  typeOperationId: number;
  total?: number;
  complited?: number;
  dateExecute?: string;
  executionTime?: number;
  isCorrectDate?: boolean;
  isHasMaterial?: boolean;
  mainTime?: number;
  startTime?: string;
}

export interface IExecutiveMark {
  id: number;
  dateExecution: string;
  timeExecution: string;
  /** Исходная длительность для отображения без повторного округления. */
  executionMinutes?: number;
  countComplited: number;
}

export interface IExecutiveTableItem {
  isCnc?: boolean;
  id: number;
  type: IzdType;
  entityId: number;
  productionOperationType: ProductionOperationType;
  attention: boolean;
  isOrderedByStockOrder?: boolean;
  positionDescription?: string;
  description?: string;
  discontinued: boolean;
  shipmentId: number | undefined | null;
  typeLabel: string;
  mainShipment: ModelShipments | null | undefined;
  image?: string;
  designation: string;
  name: string;
  material?: {
    name: string;
    id: number;
    characteristics: DetalWorkpieceCharacteristics;
  };
  workpieceCharacteristics?: DetalWorkpieceCharacteristics | null;
  dateShipment: string;
  dateExecution: string;
  countByProductionTask: number;
  remaining: number;
  transferableQuantity: number;
  parentProductionTaskId: number | null;
  idxByCurrentEquipment?: number;
  remainingByProductionTask?: number;
  timeToPrepare: string;
  /** Исходные минуты API для смены формата без разбора округлённых строк. */
  durationMinutes?: Partial<Record<tablesEnumConfig, number | null>>;
  workStartReadinessDelay?: string;
  /** Начальная прибавка из исходных рабочих минут, до форматирования столбца. */
  initialAdditionalHours?: number;
  startTimeDelay?: string;
  calculatedStartTimeDelay?: string;
  productionDelay?: string;
  deltaTime: string;
  operation: number;
  operationArr: ModelOperation[];
  productionTaskId: number;
  operationPosId?: number;
  startTime: string;
  startTimeValue?: Date | string | null;
  calculatedStartTimeValue?: Date | string | null;
  isManualStartTime?: boolean;
  isManualQueuePosition?: boolean;
  assignmentId?: number | null;
  workStartCalcType?: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  marks: IExecutiveMark[];
  responsibleUser?: Pick<ModelUser, 'id' | 'login'>;
  requiredTime?: string;
  entityCalculatedCreateTime?: string;
  calculatedTime?: string;
  executerType?: ExecutiveTypeEnum;
  executerEntity?: IExecutiveTableItemAbstact | null;
  firstPlanReadyDate?: string | null;
  usedEquipmentsId?: number[];
}

// Сущность пользователя или оборудования
export interface IExecutiveTableItemAbstact {
  id: number;
  label: string;
}

export interface IExecutiveTableItemNew extends ITableItemState {
  isCnc?: boolean;
  responsibleEquipment?: Pick<ModelEquipment, 'id' | 'name'> | null;
  responsibleUser?: Pick<ModelUser, 'id' | 'login'> | null;
  assignmentId?: number | null;
  id: number;
  idx: number;
  entity?: Pick<ModelDetal, 'actual_shipment_id'>;
  assembleId?: number;
  metalloworkinId?: number;
  planReadyTime?: string;
  type: IzdType;
  operationPosId: number;
  typeLabel: ProductTypeEnum;
  entityId: number;
  isOrderedByStockOrder?: boolean;
  dateExecution: string;
  imageUrl?: string;
  imageName?: string;
  designation: string;
  nameEntity: string;
  timeToPrepareDeficit: string;
  startTime: string;
  startTimeValue?: Date | string | null;
  calculatedStartTimeValue?: Date | string | null;
  isManualStartTime?: boolean;
  workStartCalcType?: string;
  quantityByPt: number;
  remaining: number;
  parentProductionTaskId: number | null;
  transferableQuantity: number;
  timeToPrepare: string;
  workStartReadinessDelay?: string;
  /** Начальная прибавка из исходных рабочих минут, до форматирования столбца. */
  initialAdditionalHours?: number;
  startTimeDelay?: string;
  calculatedStartTimeDelay?: string;
  productionDelay?: string;
  deltaTime: string;
  operations: number;
  calculateNeedsTime?: string;
  material?: {
    name: string;
    id: number;
    characteristics: DetalWorkpieceCharacteristics;
  };
  workpieceCharacteristics?: DetalWorkpieceCharacteristics | null;
  entityCalculatedCreateTime?: string;
  calculatedCreateTime?: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  operationsArr: ModelOperation[];
  executerEntity?: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum;
  marks: IExecutiveMark[];
  positionDescription?: string;
  firstPlanReadyDate?: string | null;
  shipmentId?: number | null | undefined;
  usedEquipmentsId?: number[];
}

export interface IExecutiveTableProps
  extends IDataTestidProp,
    ITableProps,
    ITableSelectProps,
    ITableSortProps<tablesEnumConfig> {
  items: IExecutiveTableItem[];
  queueStart?: Date | null;
  queueStartBefore?: ResourceQueueRef | null;
  hasMorePositions?: boolean;
  paginationPaused?: boolean;
  allowOperationSplit?: boolean;
  isShowExtensionTime?: boolean;
  isTourEnabled?: boolean;
  tourIdPrefix?: string;
  totalInfo?: IExecutiveBodyTotalProps;
  manageManualStartTime?: boolean;
  queueBusy?: boolean;
  queueOrder?: ResourceQueueRef[] | null;
  resourceQueueEnabled?: boolean;
  /** Отображать длительности в чч:мм только у включивших этот формат страниц. */
  hoursMinutesFormat?: boolean;
}

export interface IExecutiveTableNewProps
  extends IDataTestidProp,
    ITableProps,
    ITableSelectProps,
    ITableSortProps<tablesEnumConfig>,
    ITableLoadProps {
  items: IExecutiveTableItemNew[];
  type: ExecutiveTypeEnum;
  totalInfo?: IExecutiveBodyTotalProps;
  executerOptions?: IOption<string>[];
  productType: StockOrderType;
  manageManualStartTime?: boolean;
}

export interface IExecuterEmit {
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string,
    assignmentId?: number | null
  ): void;
  (e: 'unmount-reset-executer', operationPosId: number): void;
}

export interface IExecutiveTableEmit
  extends IExecuterEmit,
    ITableEmit,
    ITableSortEmit<ProductionTaskResourceSortField> {
  (e: 'unmount-change-idx', operationPosId: number, idx: number): void;
  (e: 'unmount-updated'): void;
  (
    e: 'unmount-change-resource',
    operationPosId: number,
    executerId: number,
    executerLabel: string,
    assignmentId: number | null | undefined,
    executerType: ExecutiveTypeEnum
  ): void;
}

export interface IExecutiveContentItem
  extends IAttentionState,
    IDiscontinuedState {
  isCnc?: boolean;
  responsibleEquipment?: Pick<ModelEquipment, 'id' | 'name'> | null;
  id: number;
  numberTask: string;
  dateExecution: string;
  type: IzdType;
  entityId: number;
  productionOperationType: ProductionOperationType;
  shipmentId: number;
  mainShipment?: ModelShipments | null;
  isOrderedByStockOrder?: boolean;
  typeLabel: ProductTypeEnum;
  idxByCurrentUser: number;
  image?: string;
  designation: string;
  name: string;
  dateShipment: string;
  countByProductionTask: number;
  remaining: number;
  transferableQuantity: number;
  parentProductionTaskId: number | null;
  timeToPrepare: string;
  operation: number;
  operationArr: ModelOperation[];
  productionTaskId: number;
  operationPosId: number;
  startTime: string;
  startTimeValue?: Date | string | null;
  calculatedStartTimeValue?: Date | string | null;
  isManualStartTime?: boolean;
  isManualQueuePosition?: boolean;
  assignmentId?: number | null;
  workStartCalcType?: string;
  workStartReadinessDelay?: string;
  /** Начальная прибавка из исходных рабочих минут, до форматирования столбца. */
  initialAdditionalHours?: number;
  startTimeDelay?: string;
  calculatedStartTimeDelay?: string;
  productionDelay?: string;
  deltaTime: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  marks: IExecutiveMark[];
  fabricationTime?: string;
  requiredTime?: string;
  productionOperationpositionId: number;
  operationPositionId: number;
  productionTaskDescription?: string;
  createTimeMax?: number;
  responsibleUser?: ModelUser;
  calculatedTime?: string;
  entityCalculatedCreateTime?: string;
  firstPlanReadyDate?: string | null;
}

export interface IExecutiveBodyTotalProps {
  deficitTime: number;
  remainingForPt: number;
  remaining: number;
  timeToPrepare: number;
}

export interface IExecutiveContentProps<
  T extends tablesEnumConfig = tablesEnumConfig
> extends IDataTestidProp,
    ITableProps,
    ITableSelectProps<T>,
    ITableSortProps<T> {
  isTourEnabled?: boolean;
  /** Показывает итоги, когда таблица содержит только строки дополнительного слота. */
  hasAdditionalRows?: boolean;
  /** Дополнительные строки в общем порядке; их ячейки рендерит слот additional-row. */
  additionalRows?: IExecutiveAdditionalRow[];
  sortByStartTime?: boolean;
  queueStart?: Date | null;
  queueStartBefore?: ResourceQueueRef | null;
  hasMorePositions?: boolean;
  allowOperationSplit?: boolean;
  totalInfo?: IExecutiveBodyTotalProps;
  positions: IExecutiveContentItem[];
  manageManualStartTime?: boolean;
  queueBusy?: boolean;
  queueOrder?: ResourceQueueRef[] | null;
  resourceQueueEnabled?: boolean;
}

export interface ITaskTableEmit extends ITableEmit, ITableRefreshEmit {
  (e: 'unmount-click', item: ModelProductionTask): void;
  (
    e: 'change-ban',
    data: {
      id: number;
    }
  );
  (e: 'unmount-dbclick', item: ModelProductionTask): void;
  (e: 'update-data'): void;
  (e: 'reorder-production-tasks', data: ReorderProductionTasksDtoZodType): void;
}

export interface IExecutiveContentEmit
  extends ITableEmit,
    ITableSortEmit<ProductionTaskResourceSortField> {
  (e: 'queue-operation-completed', source: ResourceQueueRef): void;
  (e: 'queue-start-change', start: Date, before?: ResourceQueueRef): void;
  (e: 'resource-queue-move', data: ResourceQueueDrag): void;
  (
    e: 'unmount-split-operation',
    productionTaskId: number,
    entityPositionId: number,
    operationPositionId: number
  ): void;
  (e: 'unmount-changed-idx', id: number, idx: number): void;
  (
    e: 'unmount-change-equipment',
    operationPosId: number,
    equipmentId: number,
    assignmentId?: number | null
  ): void;
  (
    e: 'unmount-edit-start-time',
    operationPositionId: number,
    startTime: Date | string | null,
    isManualStartTime: boolean,
    assignmentId?: number | null,
    initialAdditionalHours?: number,
    queueEnabled?: boolean
  ): void;
  (e: 'reorder-production-tasks', data: ReorderProductionTasksDtoZodType): void;
  (
    e: 'unmount-decompose',
    productionTaskId: number,
    entityPositionId: number
  ): void;
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string,
    assignmentId?: number | null
  ): void;
}

export interface ITablePTByEntityItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  typeLabel: string;
  name: string;
  designation: string;
  demand: number;
  deficit: number;
  type: IzdType;
}

export interface ITablePTByEntityTask {
  id: number;
  calculateStartTime: string | undefined | null;
  startTime: string;
  startTimeDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  dateExecution: string;
  equipmentId: number | null;
  userId: number | null;
  operationId?: number | null;
  productionEntityId?: number | null;
  productionEntityType?: StockOrderType | null;
  type: IzdType;
  items: ITablePTByEntityItem[];
}

export interface ITablePTByEntityProps extends ITableProps, IDataTestidProp {
  tasks: ITablePTByEntityTask[];
  highlightParentRows?: boolean;
  summaryByParent?: IOrdersSummaryByParent | null;
}

export interface ITablePTByEntityEmit extends ITableRefreshEmit {
  (e: 'open-operation-by-pt', task: ITablePTByEntityTask): void;
}

export interface IExecutiveEquipmentEmit
  extends ITableEmit,
    ITableSortEmit<ProductionTaskResourceSortField> {
  (e: 'queue-start-change', start: Date, before?: ResourceQueueRef): void;
  (e: 'queue-operation-completed', source: ResourceQueueRef): void;
  (e: 'resource-queue-move', data: ResourceQueueDrag): void;
  (
    e: 'unmount-change-responsible',
    operationPosId: number,
    userId: number,
    assignmentId?: number | null
  ): void;
  (
    e: 'unmount-split-operation',
    productionTaskId: number,
    entityPositionId: number,
    operationPositionId: number
  ): void;
  (e: 'unmount-change-idx', operationPosId: number, idx: number): void;
  (
    e: 'unmount-edit-start-time',
    operationPositionId: number,
    startTime: Date | string | null,
    isManualStartTime: boolean,
    assignmentId?: number | null,
    initialAdditionalHours?: number,
    queueEnabled?: boolean
  ): void;
  (e: 'reorder-production-tasks', data: ReorderProductionTasksDtoZodType): void;
  (
    e: 'unmount-decompose',
    productionTaskId: number,
    entityPositionId: number
  ): void;
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string,
    assignmentId?: number | null
  ): void;
  (e: 'unmount-reset-executer', operationPosId: number): void;
}

export interface IModalOperationByPt extends IYModal {
  operationId: number | undefined;
  entityId: number | undefined;
  entityType: StockOrderType | undefined;
  productionTaskId?: number | undefined;
}

export interface IModalOperationByPtEmit extends IYModalEmit {
  (e: 'unmount-change-operations', operations: ModelOperation[]): void;
}

export interface IOperationTableByPtOperation {
  workStartCalcType?: string;
  isManualStartTime?: boolean;
  isRelevant?: boolean;
  assignments?: IOperationByPtAssignment[];
  id: number;
  operationPosId: number;
  productionOperationId: number;
  name: string;
  userId: number | null;
  userLogin?: string | null;
  equipmentId: number | null;
  equipmentName?: string | null;
  timeToPrepare: number;
  complited: number;
  startTime: string;
  mainTime: number;
  requiredTime: string | undefined;
  plannedTime: string | null;
  calculateStartTime: string | null;
  previousOperationEndTime?: Date | string | null;
  workStartReadinessDelay?: number | null;
  startTimeDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  productionDelay?: number | null;
  type: StockOrderType;
  executerEntity: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum;
  typeOperationId?: number;
  firstPlanReadyDate?: string | null;
}

export interface ITaskByOperationsWithDelays extends ITaskByOperations {
  workStartCalcType?: string;
  isManualStartTime?: boolean;
  isRelevant?: boolean;
  assignments?: IOperationByPtAssignment[];
  calculateStartTime?: Date | null;
  parentProductionTaskId?: number | null;
  workStartReadinessDelay?: number | null;
  startTimeDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  productionDelay?: number | null;
}

export interface IOperationByPtAssignment {
  workStartCalcType?: string | null;
  isManualStartTime?: boolean;
  id: number;
  priority: number;
  quantity: number;
  countCreated: number;
  userId: number;
  userLogin: string | null;
  equipmentId: number | null;
  equipmentName: string | null;
  startTime: Date | null;
  calculateStartTime: Date | null;
  calculateNeedsTime?: Date | null;
  workStartReadinessDelay?: number | null;
  startTimeDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  productionDelay?: number | null;
  isRelevant: boolean;
}

/** Одна видимая строка исполнителя в остальном технологическом процессе. */
export interface IOperationByPtDisplayRow extends IOperationTableByPtOperation {
  rowKey: string;
  operationRowspan: number;
  isFirstOperationRow: boolean;
  assignment?: IOperationByPtAssignment;
}

export interface IOperationByPtDisplayItem extends IOperationByPtTableItem {
  rows: IOperationByPtDisplayRow[];
}

export interface IGetTaskByOperationsWithDelays
  extends Omit<IgetTaskByOperations, 'allOperationPositions'> {
  allOperationPositions: ITaskByOperationsWithDelays[];
}

export interface IOperationByPtTableItem {
  id: number;
  globalOrderIndex?: number | null;
  parentProductionTaskId: number | null;
  transferableQuantity: number;
  orderedByPt: number;
  operations: IOperationTableByPtOperation[];
}

export type TOperationByPtSortField = 'orderedByPt' | 'requiredTime';

export interface IOperationByPtTableProps extends IDataTestidProp {
  operationPath?: boolean;
  type: StockOrderType;
  items: IOperationByPtTableItem[];
  entityId?: number | null;
  isFetchError?: boolean;
  productionTaskId?: number;
}

export interface IOperationByPtTableEmit extends ITableRefreshEmit {
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string,
    assignmentId: number | null | undefined,
    resourceType: ExecutiveTypeEnum
  ): void;
}

export interface IOperationPathAdditionalProcessProps extends IDataTestidProp {
  catalogEntityId?: number | null;
  catalogEntityType?: EntityTypes | null;
  entityId?: number | null;
  entityType: StockOrderType;
  modalOpen: boolean;
  operationId?: number | null;
  productionTaskId?: number | null;
}

export interface IOperationPathAdditionalProcessEmit {
  (e: 'unmount-refresh', productionTaskId: number | null): void;
  (
    e: 'unmount-active-operation-position',
    operationPositionId: number | null,
    productionTaskId: number | null
  ): void;
}

export interface IOperationPathAdditionalProcessExpose {
  refreshIfOpen: () => Promise<void>;
  openForTour: () => Promise<void>;
}
