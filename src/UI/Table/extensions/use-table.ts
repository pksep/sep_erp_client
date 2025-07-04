import useSelectTablePrint from '@/UI/Table/extensions/use-select-table-print';
import { ISelectColumnTable, IUseTableOptions } from '@/UI/Table/interface';
import printJS from 'print-js';
import { reactive, ref, unref } from 'vue';

const useTable = <T extends string | number>(options?: IUseTableOptions<T>) => {
  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: unmountCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useSelectTablePrint();

  const state = reactive<{
    optionsSelectColumn: ISelectColumnTable<T>[];
  }>({
    optionsSelectColumn: options.selectColumntTable || []
  });

  /**
   * Используем ref из-за конфликта reactive с generic (автоматическая обертка value в unwrapRef)
   */
  const selectColumns = ref<ISelectColumnTable<T>[]>(
    options.selectColumntTable || []
  );

  const unmountSelectColumn = (items: ISelectColumnTable<T>[]): void => {
    selectColumns.value = items;
  };

  const handlePrint = (): void => {
    // TODO переписать, когда будет задача на print
    printJS({
      printable: selectColumns.value,
      properties: ['label'],
      type: 'json',
      onPrintDialogClose: unmountCloseSelectTablePrint
    });
  };

  return {
    state,
    selectColumns,
    isOpenSelectTablePrint,
    unmountCloseSelectTablePrint,
    handleOpenSelectTablePrint,
    handlePrint,
    unmountSelectColumn
  };
};

export default useTable;
