import type { IDataTestidProp } from '@/utils/types/types';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

export interface IModalAddEditInstrumentProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    instrument: TypeSubTypeEntities;
    parent: any;
    data: any;
  };
}

export interface IModalBaseToolProps extends IDataTestidProp {
  listInstrument: any[];
  typeInstrument: number;
  get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp {
  id: number;
}
