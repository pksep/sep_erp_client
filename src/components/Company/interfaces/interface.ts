import { ModelCompany } from '@sep-erp-server/zod-shared/dist/company';
import {
  ActionEntityTypes,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalCompany extends IDataTestidProp {
  id?: number;
  viewOnly?: boolean;
}
export interface IModalCompanyEmit {
  (e: 'close'): void;
  (e: 'unmount-update', id: number): void;
}

export interface IAttachCompanyComponent extends IDataTestidProp {
  editable?: boolean;
}

export interface ISelectCompanyTableProps extends IDataTestidProp {
  selectedCompanies: ModelCompany[];
}

export interface IAttachmentList extends IDataTestidProp {
  materials: ModelMaterial[];
  equipments: ModelEquipment[];
  instruments: ModelInstrument[];
  inventary: ModelInventary[];
}

export interface IFilterAttachmentList {
  [ActionEntityTypes.material]: ModelMaterial[];
  [ActionEntityTypes.equipment]: ModelEquipment[];
  [ActionEntityTypes.instrument]: ModelInstrument[];
  [ActionEntityTypes.inventary]: ModelInventary[];
}

export interface ISelectAttachmentModal extends IDataTestidProp, IYModal {
  is: ActionEntityTypes;
  list: any[];
  filterInstanceTypeIndex?: number;
}

export interface IModalListCompanyProps extends IDataTestidProp {
  defaultCompanies: ModelCompany[];
}
