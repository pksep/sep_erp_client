import { InstrumentTypeEnity } from '@/components/Instrument/enum';
import { ITypeInstrument } from '@/stores/interfaces/instrument';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { InstansTypeInstrument } from '@sep-erp-server/zod-shared';

export interface IModalAddEditInstrumentProps extends IDataTestidProp, IYModal {
  parametrs?: {
    type: 'create' | 'edit';
    instrument: InstrumentTypeEnity;
    parent?: ITypeInstrument | null;
    data?: {
      name?: string;
      instance_type?: number;
    };
  };
}

export interface IModalBaseToolProps extends IDataTestidProp, IYModal {
  listInstrument: any[];
  typeInstrument: number;
  get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp, IYModal {
  id?: number;
}

export interface ITableInstrumentList extends IDataTestidProp {
  instanceTypeIndex?: number;
  noFilter: boolean;
}

export interface IModalInstrumentActionDto {
  type: InstrumentTypeEnity;
  action: 'create' | 'edit';
  name: string;
  instance_type: InstansTypeInstrument;
}

export interface IModalTypeEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalInstrumentActionDto);
}
