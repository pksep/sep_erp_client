import type { ComputedRef, Ref } from 'vue';
import type { ModelMarks } from '@pksep/zod-shared';
import type { TMarkResultFetch } from './interface';

/** Состояния загрузки таблицы выполненных работ. */
export interface IMarkTableState {
  isScrolling: boolean;
  isLoading: boolean;
  isPaginating: boolean;
  isFetchError: boolean;
}

/** Независимый экземпляр таблицы отметок и её пагинации. */
export interface IMarkTable {
  getMarks: Ref<ModelMarks[]>;
  getMarksCount: Ref<number>;
  sortedMarkByDate: ComputedRef<ModelMarks[]>;
  state: IMarkTableState;
  page: Ref<number>;
  searchString: Ref<string | undefined>;
  updateData(data: TMarkResultFetch): Promise<boolean>;
  updateDataWithSkeleton(data: TMarkResultFetch): Promise<void>;
  paginationFetch(data: TMarkResultFetch): Promise<void>;
  paginationWithSkeleton(data: TMarkResultFetch): Promise<void>;
  callPagination(event: Event, data: TMarkResultFetch): Promise<void>;
  clearMarkResults(): void;
  unmountRefresh(data: TMarkResultFetch): Promise<void>;
}
