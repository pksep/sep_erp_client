import useInstrument from '@/api/instrument';
import {
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument
} from '@pksep/zod-shared';
import { ref, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import type {
  IInstrumentTable,
  TInstrumentTablePagination
} from './interface/instrument-table';
import type { IPaginationReturnData } from '@pksep/zod-shared';

/** Хранит независимые выборки типов, подтипов и ресурсов одной таблицы. */
export function useInstrumentTable(): IInstrumentTable {
  const store = useInstrumentStore();
  const instrumentApi = useInstrument();
  const allTypeInstrument = ref<ModelInstrument[]>([]);
  const allSubtypeInstrument = ref<ModelPInstrument[]>([]);
  const allInstruments = ref<ModelNameInstrument[]>([]);
  const allTypeInstrumentCount = ref(0);
  const allSubtypeInstrumentCount = ref(0);
  const allInstrumentCount = ref(0);

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllTypeInstrumentPagination(
    data: TInstrumentTablePagination
  ): Promise<void> {
    // Сохраняем прежнюю нормализацию объекта фильтров store.
    data.instance_type = data.instans || 0;
    delete data.instans;

    const res = await instrumentApi.fetchTypeInstrumentPagination(data);
    if (data.page === 0) {
      setAllTypeInstrumentPagination(res);
    } else {
      if (res.rows.length === 0) {
        allTypeInstrumentCount.value = allTypeInstrument.value?.length || 0;
      } else {
        pushAllTypeInstrumentPagination(res);
      }
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllSubtypeInstrumentPagination(
    data: TInstrumentTablePagination
  ): Promise<void> {
    // Приводим значение instance к полю, которое ожидает API.
    data.instance_type = data.instans || 0;
    // Удаляем UI-поле, чтобы не отправлять его на backend.
    delete data.instans;
    const res = await instrumentApi.fetchSubtypeInstrumentPagination(data);
    if (data.page === 0) {
      // Первая страница полностью заменяет текущий список.
      setAllSubtypeInstrumentPagination(res);
    } else {
      if (res.rows.length === 0) {
        // Если следующая страница пустая, ограничиваем count фактической длиной.
        allSubtypeInstrumentCount.value =
          allSubtypeInstrument.value?.length || 0;
      } else {
        // Непустые страницы добавляем к уже загруженным данным.
        pushAllSubtypeInstrumentPagination(res);
      }
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllInstrumentPagination(
    data: TInstrumentTablePagination
  ): Promise<void> {
    // Приводим значение instance к полю, которое ожидает API.
    data.instance_type = data.instans || 0;
    // Удаляем UI-поле, чтобы не отправлять его на backend.
    delete data.instans;
    const res = await instrumentApi.fetchInstrumentPagination(data);

    if (data.page === 0) {
      // Первая страница полностью заменяет текущий список.
      setAllInstrumentPagination(res);
      // Сбрасываем выбранный инструмент после обновления основной страницы.
      store.addOneNameInstrument(null);
    } else {
      if (res.rows.length === 0) {
        // Если следующая страница пустая, ограничиваем count фактической длиной.
        allInstrumentCount.value = allInstruments.value?.length || 0;
      } else {
        // Непустые страницы добавляем к уже загруженным данным.
        pushAllInstrumentPagination(res);
      }
    }
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllTypeInstrumentPagination(
    data: IPaginationReturnData<ModelInstrument>
  ): void {
    allTypeInstrument.value = data.rows;
    allTypeInstrumentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllTypeInstrumentPagination(
    data: IPaginationReturnData<ModelInstrument>
  ): void {
    allTypeInstrument.value = allTypeInstrument.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllSubtypeInstrumentPagination(
    data: IPaginationReturnData<ModelPInstrument>
  ): void {
    allSubtypeInstrument.value = data.rows;
    allSubtypeInstrumentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllSubtypeInstrumentPagination(
    data: IPaginationReturnData<ModelPInstrument>
  ): void {
    allSubtypeInstrument.value = allSubtypeInstrument.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllInstrumentPagination(
    data: IPaginationReturnData<ModelNameInstrument>
  ): void {
    allInstruments.value = data.rows;
    allInstrumentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllInstrumentPagination(
    data: IPaginationReturnData<ModelNameInstrument>
  ): void {
    allInstruments.value = allInstruments.value.concat(data.rows);
    allInstrumentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearTypeInstrument(): void {
    allTypeInstrument.value = [];
    allTypeInstrumentCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearSubtypeInstrument(): void {
    allSubtypeInstrument.value = [];
    allSubtypeInstrumentCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearInstrument(): void {
    allInstruments.value = [];
    allTypeInstrumentCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearCascheInstrument(): void {
    allInstruments.value = [];
    allTypeInstrument.value = [];
    allSubtypeInstrument.value = [];
  }

  return reactive({
    allTypeInstrument,
    allSubtypeInstrument,
    allInstruments,
    allTypeInstrumentCount,
    allSubtypeInstrumentCount,
    allInstrumentCount,
    fetchAllTypeInstrumentPagination,
    fetchAllSubtypeInstrumentPagination,
    fetchAllInstrumentPagination,
    clearTypeInstrument,
    clearSubtypeInstrument,
    clearInstrument,
    clearCascheInstrument
  });
}
