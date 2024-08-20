import { EntityTypes } from '@/utils/enum';

export interface ITableRevisionProps {
  typeObject?: EntityTypes;
  selectedItemName: string;
}

export interface ITableRevisionPaginationProps {
  typeObject: EntityTypes;
  totalCount: number;
  items: any[];
  title: string;
  searchStringPlaceholder: string;
}
