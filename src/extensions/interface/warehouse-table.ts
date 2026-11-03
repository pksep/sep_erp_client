import type { IRevisionHistoryRow } from '@/api/interface/sclad.interface';
import type { ITableRows } from './table-rows';
import type useSclad from '@/api/sclad';
import type { ModelRemain } from '@pksep/zod-shared';

export interface IRemainsTable extends ITableRows<ModelRemain> {
  fetchRemainsPagination: ReturnType<typeof useSclad>['fetchRemainsPagination'];
}

export interface IRevisionHistoryTable extends ITableRows<IRevisionHistoryRow> {
  fetchHistoryRevision: ReturnType<typeof useSclad>['fetchHistoryRevision'];
}
