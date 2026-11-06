import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  ITableRefreshEmit,
  ITableItemSelected,
  ITableItemState,
  IYModal,
  ITableProps
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import type {
  IDeficitComponent,
  IDeficitResponse,
  IDeepDeficitItemWithOperations
} from '@/api/interface/deficit.interface';
import {
  ActionEntityTypes,
  DeficitMaterialUnits,
  EntityCommonSpecification,
  EntityTypes,
  IzdType,
  ModelAssemble,
  SpetificationEntityKeys
} from '@pksep/zod-shared';

export interface IActualShipmentSource {
  actual_shipment_id?: number | null;
}

export interface IRelativeActualShipmentSource {
  relativeActualShipmentId?: number | null;
}

export interface IDeficitObjectItem extends ITableItemState {
  id: number;
  assemblyId: number;
  type: IzdType;
  name: string;
  image: string;
  designation: string;
  actualShipmentId?: number | null;
  dateShipment: string;
  ordered?: number;
  completedKits?: number;
  requiredKits: number;
  operations?: number;
}

/** Данные пути именно того производства, которое выбрано для строки. */
export interface IDeficitProductionPath {
  assembleId?: number;
  metalloworkingId?: number;
  operations?: number;
}

export interface IDeficitObjectTableState {
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowOperationModal: boolean;
}

export interface IDeficitObjectTableProps extends IDataTestidProp, ITableProps {
  selectedColumns?: ReadonlySet<string>;
  item?: IDeficitObjectItem;
  isFull?: boolean;
  dataTourPrefix?: string;
}

export interface IDeficitObjectTableEmit extends ITableRefreshEmit {}

export interface IModalDeficitForObjectProps extends IYModal {
  assembleId?: number;
  entityType: IzdType;
}

export type TDeficitComplectationStatus = 'green' | 'red';

export interface IDeficitComplectationState {
  assembly: ModelAssemble | null;
  complectations: IDeficitComplectationArrItems<IDeficitCompectationItem>[];
  leftToDo: number;
  components: IDeficitResponse | null;
}

export interface IDeficitSpecificationMeasure
  extends Partial<EntityCommonSpecification> {
  units?: number;
  measure_id?: number;
}

export interface IDeficitMaterialMeasure {
  units_measurement?: IDeficitComponent['units_measurement'];
  convertRate?: number;
}

export interface IDeficitMaterialLabelInput {
  material: IDeficitMaterialMeasure;
  measureId: number;
  stockDeficit: number;
  specificationDeficit: number;
}

export interface IDeficitOrderStatus {
  status: string;
  statusType: TDeficitComplectationStatus;
}

export interface IShortDeficitComplectationInput {
  type:
    | SpetificationEntityKeys.listCbed
    | SpetificationEntityKeys.listDetal
    | SpetificationEntityKeys.listPokDet
    | SpetificationEntityKeys.materialList;
  entity: IDeficitComponent;
  assemble: ModelAssemble;
  unit: number;
  quantity: number;
}

export interface IDeepDeficitComplectationInput {
  type: SpetificationEntityKeys;
  entity: IDeepDeficitItemWithOperations & DeficitMaterialUnits;
  assemble: ModelAssemble;
  unit: number;
  quantity: number;
}

export interface IParentDeficitComplectation
  extends ITableItemState,
    IDeficitProductionPath {
  id: number;
  type: EntityTypes;
  name: string;
  designation: string;
  actualShipmentId?: number | null;
  countCompleted?: number;
}

export interface IDeficitCompectationItem
  extends ITableItemState,
    IDeficitProductionPath {
  id: number;
  parent?: IParentDeficitComplectation;
  actualShipmentId?: number | null;
  type: SpetificationEntityKeys;
  entityType:
    | ActionEntityTypes.cbed
    | ActionEntityTypes.material
    | ActionEntityTypes.detal;
  name: string;
  designation: string;
  ei: string;
  countPerUnit: number;
  demand: number;
  deficitByComplectation: number;
  deficitByComplectationLabel?: string;
  totalDemand: number;
  totalDeficit: number;
  freeCount: number;
  count: number;
  inKits: number;
  pleace: number;
  status: string;
  statusType: TDeficitComplectationStatus;
  orderedOnProduction: number;
  reandess: number;
}

export interface IDeficitComplectationSelectableItem
  extends ITableItemSelected,
    IDeficitCompectationItem {}

export interface IDeficitComplectationArrItems<T> {
  label: DeficitComplectationEnum;
  items: T[] | undefined | null;
}
export interface IDeficitCompectationTableProps extends IDataTestidProp {
  selectedColumns?: ReadonlySet<string>;
  items: IDeficitComplectationArrItems<IDeficitCompectationItem>[] | undefined;
  isFull?: boolean;
  isSelect?: boolean;
  dataTourPrefix?: string;
  isFetchError?: boolean;
}

export interface IDeficitComplectationTableEmit extends ITableRefreshEmit {
  (e: 'unmount-select', items: IDeficitComplectationArrItems<number>[]): void;
}

export interface IDeepDeficitForObjectProps extends IYModal {
  assembly: ModelAssemble | null | undefined;
}
