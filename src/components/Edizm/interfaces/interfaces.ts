import { ISectionTable } from '@/components/BaseTable/interface/interface';

export interface IModallAddEdizmParametrs {
  type: 'create' | 'edit';
  obj: any;
  typeE: any[];
}
export interface IModalAddEdizmProps {
  parametrs: IModallAddEdizmParametrs;
}

export interface IEdizmTable {
  headers: [string, string];
  sections: ISectionTable<[string, string]>[];
}
