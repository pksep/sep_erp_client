import { GetMetaloworkingComingDto } from '@/stores/dto/metalloworking/metaloworking-coming.dto';
import { ParentType } from '@sep-erp-server/zod-shared';

export interface IModalComingProps {
  parametrs?: number;
  kolNeed?: { id: number; kolForIzd: number }[];
  serch_in_array_detals?: any[];
  serch_in_array_cbeds?: any[];
  serch_in_array_materials?: any[];
  parentData?: {
    parentType: ParentType;
    parentId: number | null;
  };
}

export interface IModalKitsListProps {
  assemblyId: number | null;
  maxCreateQuantity?: number;
}

export interface IModalUpComingProps {
  order?: any;
  waybill_id?: number;
  dataTestid?: string;
}

export interface IModalComingTableProps {
  fetchFunction: (data: GetMetaloworkingComingDto) => Promise<void>;
  kolNeed?: { id: number; kolForIzd: number }[];
  items: any[];
  count: number;
  typeComing: 'Поставщики' | 'Сборка' | 'Металлообработка';
  parentData?: {
    parentType: ParentType;
    parentId: number | null;
  };
}
