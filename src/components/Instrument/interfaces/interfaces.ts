import type { IDataTestidProp } from '@/utils/types/types';
import { MaterialTypes } from '@sep-erp-server/zod-shared';

export interface IModalAddEditInstrumentProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    instrument: MaterialTypes;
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
