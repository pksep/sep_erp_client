import { EntityTypes } from '@/utils/enums/common';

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
