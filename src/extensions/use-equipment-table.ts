import useEquipment from '@/api/equipment';
import {
  EquipmentPaginationDtoType,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType
} from '@pksep/zod-shared';
import { ref, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import type { IEquipmentTable } from './interface/equipment-table';
import type { IPaginationReturnData } from '@pksep/zod-shared';

/** Хранит независимые выборки типов, подтипов и ресурсов одной таблицы. */
export function useEquipmentTable(): IEquipmentTable {
  const store = useEquipmentStore();
  const equipmentApi = useEquipment();
  const allEquipmentType = ref<ModelEquipmentType[]>([]);
  const allEquipmentSubtype = ref<ModelEquipmentPType[]>([]);
  const allEquipment = ref<ModelEquipment[]>([]);
  const allEquipmentTypeCount = ref(0);
  const allEquipmentSubtypeCount = ref(0);
  const allEquipmentCount = ref(0);

  /** Загружает страницу только текущей таблицы. */
  async function fetchEquipmentTypePagination(
    data: EquipmentPaginationDtoType
  ): Promise<void> {
    // Запрашиваем страницу типов оборудования с текущими параметрами таблицы.
    const res = await equipmentApi.fetchEquipmentTypePaginate(data);

    if (!res) return null;

    if (data?.page === 0) {
      // Первая страница полностью заменяет текущий список.
      setAllEquipmentTypePagination(res);
    } else {
      if (res.rows.length === 0) {
        // Если следующая страница пустая, ограничиваем count фактической длиной.
        allEquipmentTypeCount.value = allEquipmentType.value?.length || 0;
      } else {
        // Непустые страницы добавляем к уже загруженным данным.
        pushAllEquipmentTypePagination(res);
      }
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchEquipmentSubtypePagination(
    data: EquipmentPaginationDtoType
  ): Promise<void> {
    // Запрашиваем страницу подтипов оборудования с текущими параметрами таблицы.
    const res = await equipmentApi.fetchEquipmentSubtypePaginate(data);

    if (!res) return null;

    if (data.page === 0) {
      // Первая страница полностью заменяет текущий список.
      setAllEquipmentSubtypePagination(res);
    } else {
      if (res.rows.length === 0) {
        // Если следующая страница пустая, ограничиваем count фактической длиной.
        allEquipmentSubtypeCount.value = allEquipmentSubtype.value?.length || 0;
      } else {
        // Непустые страницы добавляем к уже загруженным данным.
        pushAllEquipmentSubtypePagination(res);
      }
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchEquipmentPagination(
    data: EquipmentPaginationDtoType
  ): Promise<void> {
    // Запрашиваем страницу оборудования с текущими параметрами таблицы.
    const res = await equipmentApi.fetchEquipmentPaginate(data);

    if (!res) return null;

    if (data.page === 0) {
      // Первая страница полностью заменяет текущий список.
      setAllEquipmentPagination(res);
      // Сбрасываем выбранное оборудование после обновления основной страницы.
      store.addOneEquipment(null);
    } else {
      if (res.rows.length === 0) {
        // Если следующая страница пустая, ограничиваем count фактической длиной.
        allEquipmentCount.value = allEquipment.value?.length || 0;
      } else {
        // Непустые страницы добавляем к уже загруженным данным.
        pushAllEquipmentPagination(res);
      }
    }
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllEquipmentTypePagination(
    data: IPaginationReturnData<ModelEquipmentType>
  ): void {
    allEquipmentType.value = data.rows;
    allEquipmentTypeCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllEquipmentTypePagination(
    data: IPaginationReturnData<ModelEquipmentType>
  ): void {
    allEquipmentType.value = allEquipmentType.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllEquipmentSubtypePagination(
    data: IPaginationReturnData<ModelEquipmentPType>
  ): void {
    allEquipmentSubtype.value = data.rows;
    allEquipmentSubtypeCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllEquipmentSubtypePagination(
    data: IPaginationReturnData<ModelEquipmentPType>
  ): void {
    allEquipmentSubtype.value = allEquipmentSubtype.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllEquipmentPagination(
    data: IPaginationReturnData<ModelEquipment>
  ): void {
    allEquipment.value = data.rows;
    allEquipmentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllEquipmentPagination(
    data: IPaginationReturnData<ModelEquipment>
  ): void {
    allEquipment.value = allEquipment.value.concat(data.rows);
    allEquipmentCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearEquipmentType(): void {
    allEquipmentType.value = [];
    allEquipmentTypeCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearEquipmentSubtype(): void {
    allEquipmentSubtype.value = [];
    allEquipmentSubtypeCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearEquipment(): void {
    allEquipment.value = [];
    allEquipmentCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearCascheEquipment(): void {
    allEquipment.value = [];
    allEquipmentType.value = [];
    allEquipmentSubtype.value = [];
  }

  return reactive({
    allEquipmentType,
    allEquipmentSubtype,
    allEquipment,
    allEquipmentTypeCount,
    allEquipmentSubtypeCount,
    allEquipmentCount,
    fetchEquipmentTypePagination,
    fetchEquipmentSubtypePagination,
    fetchEquipmentPagination,
    clearEquipmentType,
    clearEquipmentSubtype,
    clearEquipment,
    clearCascheEquipment
  });
}
