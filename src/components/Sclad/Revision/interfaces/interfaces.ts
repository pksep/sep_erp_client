import { EntityTypes } from '@sep-erp-server/zod-shared';

export interface ITableRevisionProps {
  typeObject?: EntityTypes;
  selectedItemName: string;
}

export interface ITableRevisionPaginationProps {
  isTypeChanged: boolean;
  typeObject: EntityTypes;
  totalCount: number;
  items: any[];
  title: string;
  searchStringPlaceholder: string;
}
