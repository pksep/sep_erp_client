import useMaterials from '@/api/materials';
import { IPaginationReturnData, ModelMaterial } from '@pksep/zod-shared';
import { ref, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';
import type {
  IMaterialTable,
  TMaterialSubtypeWithCounts,
  TMaterialTypeWithCounts,
  TMaterialTablePagination
} from './interface/material-table';

/** Хранит независимые выборки типов, подтипов и ресурсов одной таблицы. */
export function useMaterialTable(): IMaterialTable {
  const store = useMaterialStore();
  const materialsApi = useMaterials();
  const allTypeMaterials = ref<TMaterialTypeWithCounts[]>([]);
  const allSubTypeMaterial = ref<TMaterialSubtypeWithCounts[]>([]);
  const getAllMaterials = ref<ModelMaterial[]>([]);
  const getMaterialTypesCount = ref(0);
  const getSubtypeMaterialsCount = ref(0);
  const getMaterialCount = ref(0);
  let typeRequest = 0;
  let subtypeRequest = 0;
  let materialRequest = 0;

  /** Загружает страницу только текущей таблицы. */
  async function fetchAllTypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<TMaterialTypeWithCounts>> {
    const request = ++typeRequest;
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Сохраняем мутацию DTO и прежний порядок обновления страниц.
    const res = await materialsApi.fetchAllTypeMaterialPagination(data);
    if (!res || request !== typeRequest) return null;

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
  ): Promise<IPaginationReturnData<TMaterialSubtypeWithCounts>> {
    const request = ++subtypeRequest;
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Сохраняем подготовленный DTO и прежнюю логику страниц.
    const res = await materialsApi.fetchAllSubtypeMaterialPagination(data);
    if (!res || request !== subtypeRequest) return null;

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
    const request = ++materialRequest;
    data.subtypeMaterialId = data.subTypeId;
    data.typeMaterialId = data.typeId;
    delete data.subTypeId;
    delete data.typeId;
    // Передаём прежний изменённый DTO серверной пагинации.
    const res = await materialsApi.fetchMaterialPagination(data);

    if (!res || request !== materialRequest) return null;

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
    data: IPaginationReturnData<TMaterialTypeWithCounts>
  ): void {
    allTypeMaterials.value = data.rows;
    getMaterialTypesCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllMaterialsTypePagination(
    data: IPaginationReturnData<TMaterialTypeWithCounts>
  ): void {
    allTypeMaterials.value = allTypeMaterials.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllMaterialsSubtypePagination(
    data: IPaginationReturnData<TMaterialSubtypeWithCounts>
  ): void {
    allSubTypeMaterial.value = data.rows;
    getSubtypeMaterialsCount.value =
      data.count === 0 ? data.rows.length : data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllMaterialsSubtypePagination(
    data: IPaginationReturnData<TMaterialSubtypeWithCounts>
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
