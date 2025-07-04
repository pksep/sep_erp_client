import useSelectTablePrint from '@/UI/Table/extensions/use-select-table-print';
import { ISelectColumnTable, IUseTableOptions } from '@/UI/Table/interface';
import { reactive } from 'vue';

const useTable = <T extends string | number>(options?: IUseTableOptions<T>) => {
  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: unmountCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useSelectTablePrint();

  const state = reactive<{
    selectColumns: ISelectColumnTable<T>[];
  }>({
    selectColumns: options.selectColumntTable || []
  });

  const handlePrint = (): void => {
    console.log('print', state.selectColumns.join(', '));
  };

  return {
    state,
    isOpenSelectTablePrint,
    unmountCloseSelectTablePrint,
    handleOpenSelectTablePrint,
    handlePrint
  };
};

export default useTable;
