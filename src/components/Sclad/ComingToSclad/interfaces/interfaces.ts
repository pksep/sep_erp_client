export interface IModalComingProps {
  parametrs?: number;
  serch_in_array_detals?: any[];
  serch_in_array_cbeds?: any[];
  serch_in_array_materials?: any[];
}

export interface IModalKitsListProps {
  assemblyId: number | null;
}

export interface IModalUpComingProps {
  order?: any;
  waybill_id?: number;
}

export interface IModalComingTableProps {
  items: any[];
  count: number;
  typeComing: 'Поставщики' | 'Сборка' | 'Металлообработка';
}
