import {
  ModelCompany,
  ModelContact,
  ModelDocuments,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial,
  EnumCompanyType
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import type {
  IFilterProps,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import { TResource } from '@/utils/interface';

export interface IModalCompany extends IDataTestidProp, IYModal {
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

export interface IModalCompanyEntity
  extends IAttachmentList,
    Omit<
      ModelCompany,
      | 'id'
      | 'type'
      | 'contacts'
      | 'documents'
      | 'materials'
      | 'equipments'
      | 'instruments'
      | 'inventary'
    > {
  id?: number;
  type: EnumCompanyType[];
  contacts: ModelContact[];
  documents: ModelDocuments[];
}

export interface ICompanyOrdersProps extends IDataTestidProp {
  selectedExcelColumns?: Set<string>;
  type?: EnumCompanyType[];
  companyId?: number | null;
  refreshKey?: number;
}

export interface IFilterAttachmentList {
  [RecourcesEntityEnum.material]: ModelMaterial[];
  [RecourcesEntityEnum.equipment]: ModelEquipment[];
  [RecourcesEntityEnum.instrument]: ModelInstrument[];
  [RecourcesEntityEnum.inventary]: ModelInventary[];
}

export interface ISelectAttachmentModal extends IDataTestidProp, IYModal {
  // специально так реализована типизация из-за варнингов в консоли
  typeRecource:
    | RecourcesEntityEnum.equipment
    | RecourcesEntityEnum.instrument
    | RecourcesEntityEnum.inventary
    | RecourcesEntityEnum.material;
  list: TResource[];
  filterInstanceTypeIndex?: number;
}

export interface IModalListCompanyProps extends IDataTestidProp {
  open?: boolean;
  defaultCompanies?: ModelCompany[];
  single?: boolean;
}

export interface IModalListCompanyState {
  openModal: boolean;
  selectedCompanies: ModelCompany[];
}

export interface IFilterByCompanyProps extends IFilterProps {
  initialCompanyIds?: number[];
}

export interface IFilterByAttachmentProps extends IFilterProps {
  initialAttachmentIds?: {
    equipmentIds?: number[];
    instrumentIds?: number[];
    inventaryIds?: number[];
    materialIds?: number[];
  };
}

export interface IModalAttachmentCompanyEntityProps
  extends IDataTestidProp,
    IYModal {
  list: IFilterAttachmentList;
}

export interface IModalAttachmentCompanyEntityEmit extends IYModalEmit {
  (e: 'unmount-select', list: IFilterAttachmentList);
}
