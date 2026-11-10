import useMaterials from '@/api/materials';
import {
  IPaginationReturnData,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial
} from '@pksep/zod-shared';
import { ref, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';
import type {
  IMaterialTable,
  TMaterialTablePagination
} from './interface/material-table';

/** Хранит независимые выборки типов, подтипов и ресурсов одной таблицы. */
export function useMaterialTable(): IMaterialTable {
  const store = useMaterialStore();
  const materialsApi = useMaterials();
  const allTypeMaterials = ref<ModelTypeMaterial[]>([]);
  const allSubTypeMaterial = ref<ModelSubtypeMaterial[]>([]);
  const getAllMaterials = ref<ModelMaterial[]>([]);
  const getMaterialTypesCount = ref(0);
  const getSubtypeMaterialsCount = ref(0);
  const getMaterialCount = ref(0);

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllTypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Сохраняем мутацию DTO и прежний порядок обновления страниц.
    const res = await materialsApi.fetchAllTypeMaterialPagination(data);
    if (!res) return null;

    if (data.page === 0) {
      await setAllMaterialsTypePagination(res);
    } else {
      await pushAllMaterialsTypePagination(res);
    }
    return res;
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllSubtypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Сохраняем подготовленный DTO и прежнюю логику страниц.
    const res = await materialsApi.fetchAllSubtypeMaterialPagination(data);
    if (!res) return null;

    if (data.page === 0) {
      await setAllMaterialsSubtypePagination(res);
    } else {
      await pushAllMaterialsSubtypePagination(res);
    }
    return res;
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchGetAllMaterialsPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelMaterial>> {
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Передаём прежний изменённый DTO серверной пагинации.
    const res = await materialsApi.fetchMaterialPagination(data);

    if (!res) return null;

    if (data.page === 0) {
      setAllMaterialsPagination(res);
      store.addOneMaterial(null);
    } else {
      pushAllMaterialsPagination(res);
    }
    return res;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllMaterialsTypePagination(
    data: IPaginationReturnData<ModelTypeMaterial>
  ): void {
    allTypeMaterials.value = data.rows;
    getMaterialTypesCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllMaterialsTypePagination(
    data: IPaginationReturnData<ModelTypeMaterial>
  ): void {
    allTypeMaterials.value = allTypeMaterials.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllMaterialsSubtypePagination(
    data: IPaginationReturnData<ModelSubtypeMaterial>
  ): void {
    allSubTypeMaterial.value = data.rows;
    getSubtypeMaterialsCount.value =
      data.count === 0 ? data.rows.length : data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllMaterialsSubtypePagination(
    data: IPaginationReturnData<ModelSubtypeMaterial>
  ): void {
    allSubTypeMaterial.value = allSubTypeMaterial.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllMaterialsPagination(
    data: IPaginationReturnData<ModelMaterial>
  ): void {
    getAllMaterials.value = data.rows;
    getMaterialCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllMaterialsPagination(
    data: IPaginationReturnData<ModelMaterial>
  ): void {
    getAllMaterials.value = getAllMaterials.value.concat(data.rows);
    getMaterialCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearTypeMaterial(): void {
    allTypeMaterials.value = [];
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearSubtypeMaterial(): void {
    allSubTypeMaterial.value = [];
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearMaterial(): void {
    getAllMaterials.value = [];
  }

  return reactive({
    allTypeMaterials,
    allSubTypeMaterial,
    getAllMaterials,
    getMaterialTypesCount,
    getSubtypeMaterialsCount,
    getMaterialCount,
    fetchAllTypeMaterialPagination,
    fetchAllSubtypeMaterialPagination,
    fetchGetAllMaterialsPagination,
    clearTypeMaterial,
    clearSubtypeMaterial,
    clearMaterial
  });
}
