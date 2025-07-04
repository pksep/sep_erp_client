import { ISelectColumnTable, IUseTableOptions } from '@/UI/Table/interface';
import { reactive } from 'vue';

const useTable = <T>(options?: IUseTableOptions<T>) => {
  const state = reactive<{
    selectColumns: ISelectColumnTable<T>[];
  }>({
    selectColumns: options.selectColumntTable || []
  });

  return { state };
};

export default useTable;
