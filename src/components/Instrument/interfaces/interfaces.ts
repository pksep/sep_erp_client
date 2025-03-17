export interface IModalAddEditInstrumentProps {
  parametrs: {
    type: 'create' | 'edit';
    instrument: 'PODTYPE' | 'TYPE';
    parent: any;
    data: any;
  };
}

export interface IModalBaseToolProps {
  listInstrument: any[];
  typeInstrument: number;
  get_one: boolean;
}

export interface IModalInformationProps {
  id?: number;
}

export interface ITableInstrumentList {
  instanceTypeIndex?: number;
}
