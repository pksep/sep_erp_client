import { revisionObject } from '@/utils/enum';

export interface ITableRevisionProps {
  typeObject: revisionObject;
  selectedItemName: string;
}

export interface ITableRevisionPaginationProps {
  typeObject: revisionObject;
  totalCount: number;
  items: any[];
  title: string;
  searchStringPlaceholder: string;
}
