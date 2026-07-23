<template>
  <BasePage class="materials-page" data-testid="MaterialsPage">
    <template #title>
      {{ state.titlePage }}
    </template>

    <template #default>
      <div class="materials-page__content" data-testid="MaterialsPage-Content">
        <div
          class="materials-page__row"
          data-testid="MaterialsPage-Content-Row"
        >
          <div
            class="materials-page__column"
            data-testid="MaterialsPage-Content-Row-Column-1"
          >
            <PaginationTableNew
              class="materials-page__table"
              data-testid="MaterialsPage-Content-Row-Column-1-Table"
              title="Тип (Тип профиля заготовки)"
              :count="state.getMaterialTypesCount"
              :instans="Number(route.params.instance)"
              :is-error-fetch="state.tableLoaders.type.isErrorFetch"
              :is-loading="state.tableLoaders.type.isLoading"
              :is-paginating="state.tableLoaders.type.isPaginating"
              :items="state.allTypeMaterials"
              :search-string="state.typeSearchString"
              :sub-type-id="state.subtypeId"
              :type="PaginationTableTypes.type"
              :type-id="state.typeMaterialId"
              @change="clickMat"
              @pagination-function="paginationFunction.type"
              @unmount-clear-items="clearTypeMaterial"
            />
          </div>

          <div
            class="materials-page__column"
            data-testid="MaterialsPage-Content-Row-Column-2"
          >
            <PaginationTableNew
              ref="selectedObjectRef"
              class="materials-page__table"
              data-testid="MaterialsPage-Content-Row-Column-2-Table"
              title="Подтип (Материал заготовки)"
              :count="state.getSubtypeMaterialsCount"
              :instans="Number(route.params.instance)"
              :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
              :is-loading="state.tableLoaders.subType.isLoading"
              :is-paginating="state.tableLoaders.subType.isPaginating"
              :items="state.allSubTypeMaterial"
              :search-string="state.subtypeSearchString"
              :sub-type-id="state.subtypeId"
              :type="PaginationTableTypes.subtype"
              :type-id="state.typeMaterialId"
              @change="clickMat"
              @pagination-function="paginationFunction.subType"
              @unmount-clear-items="clearSubtypeMaterial"
            />
          </div>
        </div>

        <div
          v-if="state.hasAcess"
          class="materials-page__buttons"
          data-testid="MaterialsPage-Content-Buttons"
        >
          <YButton
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-1"
            size="small"
            @click="createMat(MaterialTypeEnity.TYPE)"
          >
            <template #left-icon>
              <YIcon
                data-testid="MaterialsPage-Content-Buttons-Button-1-Icon"
                name="plus"
                :height="13"
                :width="13"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            data-testid="MaterialsPage-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
            position="top-center"
            :is-can-show="isTypeMaterialId"
          >
            <YButton
              class="materials-page__button"
              data-testid="MaterialsPage-Content-Buttons-Button-2"
              size="small"
              :disabled="isTypeMaterialId"
              @click="createMat(MaterialTypeEnity.SUBTYPE)"
            >
              <template #left-icon>
                <YIcon
                  data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
                  name="plus"
                  :height="13"
                  :width="13"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-3"
            size="small"
            :disabled="isTypeMaterialId && isSubtypeId"
            @click="editMat()"
          >
            <template #left-icon>
              <YIcon
                data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
                name="editing"
                :height="13"
                :width="13"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-4"
            size="small"
            :disabled="isTypeMaterialId && isSubtypeId"
            @click="showConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
                name="archive"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalType
        :instance="Number(route.params.instance)"
        :open="Boolean(state.keyModals)"
        :type-material="state.selectInstance"
        @unmount="unmount"
        @unmount-close="closeModal"
      >
        <template #title> {{ state.modalTitle }} </template>
      </ModalType>

      <ModalSubtype
        :instance="Number(route.params.instance)"
        :open="Boolean(state.keyModalSubtype)"
        :subtype-material="state.selectInstance"
        :type-material="state.type"
        @unmount="unmount"
        @unmount-close="closeModal"
        @unmount-update-type="unmountUpdateTypeInSubtype"
      >
        <template #title> {{ state.modalTitle }}</template>
      </ModalSubtype>

      <ModalConfirm
        v-if="state.isShowConfirmEdit"
        :open="state.isShowConfirmEdit"
        @unmount-close="closeModalEdit"
        @unmount-confirm="unmountUpdate"
      >
        <template #title>Изменение характеристик</template>

        <template #default>
          Все измененные характеристики будут изменены и в прикрепленных
          материалах. Вы уверены, что готовы продолжить?
        </template>
      </ModalConfirm>
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="closeModal"
        @unmount-confirm="removeItem"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.nameDeleteElement
          }}”?
        </template>
      </ModalConfirm>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { isEqual, random } from 'lodash';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { InstansMaterial } from '@pksep/zod-shared';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import ModalType from '@/components/Materials/ModalType.vue';
import ModalSubtype from '@/components/Materials/ModalSubtype.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { MaterialTypeEnity } from '../../components/Materials/enums/enums';
import useMaterials from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryNumber,
  getQueryString,
  setQueryNumber,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import type {
  ISubtypeMaterial,
  ITypeMaterial,
  TItemCharacteristics
} from '@/components/Materials/interfaces/interfaces';
import type { TSettingsMaterialTableKey } from '@/views/Settings/interface';

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  settingsMaterialTypeId?: QueryProp;
  settingsMaterialSubtypeId?: QueryProp;
  settingsMaterialTypeQ?: QueryProp;
  settingsMaterialSubtypeQ?: QueryProp;
}>();

const materialStore = useMaterialStore();
const { fetchUpdatedSubtypeMaterial } = useMaterials();
const authStore = useAuthStore();
const route = useRoute();
const { setQueries } = useFilters();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  keyModalSubtype: null,
  isShowConfirm: false,
  isShowConfirmEdit: false,
  typeOpenModal: null,
  subtypeId: getQueryNumber(route.query.settingsMaterialSubtypeId, null),
  type: null,
  subtype: null,
  typeSearchString: getQueryString(route.query.settingsMaterialTypeQ),
  subtypeSearchString: getQueryString(route.query.settingsMaterialSubtypeQ),
  unmountPagination: {
    type: null,
    subType: null
  },
  tableLoaders: {
    type: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    },
    subType: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    }
  },
  dataToUpdate: null,
  nameDeleteElement: '',
  typeEntity: MaterialTypeEnity.TYPE, // SUBTYPE
  selectInstance: null,
  instance: null,
  typeMaterialId: getQueryNumber(route.query.settingsMaterialTypeId, null),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  ),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'material', true)
  ),
  modalTitle: 'Создание типа материала'
});

const selectedObjectRef = ref(null);
const isTypeMaterialId = computed<boolean>(() =>
  Boolean(!state.typeMaterialId)
);
const isSubtypeId = computed<boolean>(() => Boolean(!state.subtypeId));

const normalizeTypeCharacteristics = (
  characteristics?: Partial<TItemCharacteristics> | null
): Record<string, { edizmId: number; shortName: string; znach: unknown }> => {
  if (!characteristics) return {};

  return Object.keys(characteristics)
    .sort()
    .reduce<
      Record<string, { edizmId: number; shortName: string; znach: unknown }>
    >((acc, key) => {
      const value = characteristics[key];

      if (!value) return acc;

      acc[key] = {
        edizmId: value.edizmId,
        shortName: value.shortName,
        znach: value.znach
      };

      return acc;
    }, {});
};

const hasTypeMaterialChanges = (
  currentTypeMaterial: ITypeMaterial | null | undefined,
  nextValue: {
    name: string;
    characteristics?: Partial<TItemCharacteristics>;
    workpieceMassFormulaKey?: string | null;
  }
): boolean => {
  if (!currentTypeMaterial) return true;

  return !isEqual(
    {
      name: currentTypeMaterial.name,
      characteristics: normalizeTypeCharacteristics(
        currentTypeMaterial.characteristics
      ),
      workpieceMassFormulaKey:
        currentTypeMaterial.workpieceMassFormulaKey || null
    },
    {
      name: nextValue.name,
      characteristics: normalizeTypeCharacteristics(nextValue.characteristics),
      workpieceMassFormulaKey: nextValue.workpieceMassFormulaKey || null
    }
  );
};

const hasSubtypeMaterialChanges = (
  currentSubtypeMaterial: ISubtypeMaterial | null | undefined,
  nextValue: {
    name: string;
    density: number;
    typeIds: number[];
  }
): boolean => {
  if (!currentSubtypeMaterial) return true;

  const currentTypeIds = currentSubtypeMaterial.typeMaterials
    .filter(type => !type.ban)
    .map(type => Number(type.id))
    .sort((left, right) => left - right);

  const nextTypeIds = nextValue.typeIds
    .map(id => Number(id))
    .sort((left, right) => left - right);

  return !isEqual(
    {
      name: currentSubtypeMaterial.name,
      density: Number(currentSubtypeMaterial.density),
      typeIds: currentTypeIds
    },
    {
      name: nextValue.name,
      density: Number(nextValue.density),
      typeIds: nextTypeIds
    }
  );
};

const unmountUpdate = async (): Promise<void> => {
  state.isShowConfirmEdit = false;
  if (state.typeEntity === MaterialTypeEnity.TYPE) {
    await materialStore.updateTypeMaterial(state.dataToUpdate);
    const newValue = state.allTypeMaterials.find(
      type => type.name === state.dataToUpdate.name
    );

    state.type = newValue ? newValue : state.selectInstance;
    showMessage('', 'Тип обновлен успешно', 's');
  } else if (state.typeEntity === MaterialTypeEnity.SUBTYPE) {
    try {
      await fetchUpdatedSubtypeMaterial(state.dataToUpdate);
      state.subtype = await materialStore.getOneSubType(state.subtypeId);
      showMessage('', 'Подтип обновлен успешно', 's');
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
  }
  state.dataToUpdate = null;
};

const unmount = async (res): Promise<void> => {
  if (!res) return;

  state.dataToUpdate = {
    name: res.name
  };

  // Сохраняем/Обновляем ТИП
  if (state.typeEntity === MaterialTypeEnity.TYPE) {
    state.dataToUpdate.characteristics = res?.characteristics;
    state.dataToUpdate.workpieceMassFormulaKey =
      res?.workpieceMassFormulaKey || null;

    state.dataToUpdate.instance_type = state.instance;
    if (res?.typeMaterial) {
      if (
        !hasTypeMaterialChanges(res.typeMaterial, {
          name: res.name,
          characteristics: res.characteristics,
          workpieceMassFormulaKey: res.workpieceMassFormulaKey || null
        })
      ) {
        state.dataToUpdate = null;
        return;
      }

      state.loader = true;
      state.dataToUpdate.id = res.typeMaterial?.id;
      state.isShowConfirmEdit = true;
    } else {
      state.loader = true;
      showMessage('', 'Тип создался успешно', 's');
      await materialStore.createMaterialType(state.dataToUpdate);
    }
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeEntity === MaterialTypeEnity.SUBTYPE) {
    state.dataToUpdate.density = +res.density;
    state.dataToUpdate.instance_type = state.instance;

    state.dataToUpdate.parentMaterialIds = res.typeIds;

    if (res?.typeMaterial) {
      if (
        !hasSubtypeMaterialChanges(res.typeMaterial, {
          name: res.name,
          density: +res.density,
          typeIds: res.typeIds
        })
      ) {
        state.dataToUpdate = null;
        return;
      }

      state.loader = true;
      state.dataToUpdate.id = res.typeMaterial?.id;
      state.isShowConfirmEdit = true;
    } else {
      state.loader = true;
      showMessage('', 'Подтип создался успешно', 's');
      await materialStore.createSubType(state.dataToUpdate);
    }
  }

  state.loader = false;
};

const paginationFunction = {
  /**
   * Загружает типы материалов и сохраняет поиск по таблице типов.
   * @param data Параметры пагинации таблицы типов.
   */
  type: async data => {
    // Поиск живет внутри таблицы, поэтому синхронизируем его через параметры загрузки.
    state.typeSearchString = data.searchString || '';

    // Пустой поиск удаляет query-параметр.
    setQueries({
      settingsMaterialTypeQ: setQueryString(state.typeSearchString)
    });

    await updateTableData('type', data, async () => {
      // Загружаем типы материалов с текущими параметрами пагинации.
      await materialStore.fetchAllTypeMaterialPagination(data);
    });
  },
  /**
   * Загружает подтипы материалов и сохраняет поиск по таблице подтипов.
   * @param data Параметры пагинации таблицы подтипов.
   */
  subType: async data => {
    // Поиск живет внутри таблицы, поэтому синхронизируем его через параметры загрузки.
    state.subtypeSearchString = data.searchString || '';

    // Пустой поиск удаляет query-параметр.
    setQueries({
      settingsMaterialSubtypeQ: setQueryString(state.subtypeSearchString)
    });

    await updateTableData('subType', data, async () => {
      // Загружаем подтипы материалов с текущими параметрами пагинации.
      await materialStore.fetchAllSubtypeMaterialPagination(data);
    });
  }
};

/**
 * Включает нужный skeleton для таблицы настроек материалов.
 * @param key Ключ таблицы, в которой начался запрос.
 * @param data Параметры пагинации текущей таблицы.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (key: TSettingsMaterialTableKey, data): boolean => {
  // Страницы больше нулевой считаем догрузкой по пагинации.
  const isPaginating = Boolean(data?.page > 0);

  // Для первой страницы показываем полный skeleton таблицы.
  state.tableLoaders[key].isLoading = !isPaginating;

  // Для следующих страниц показываем skeleton пагинации.
  state.tableLoaders[key].isPaginating = isPaginating;

  // Возвращаем тип загрузки, чтобы корректно снять нужное состояние.
  return isPaginating;
};

/**
 * Выключает skeleton таблицы настроек материалов после завершения запроса.
 * @param key Ключ таблицы, в которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TSettingsMaterialTableKey,
  isPaginating: boolean
): void => {
  // Пагинационный skeleton всегда снимаем после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный skeleton снимаем только после загрузки первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Выполняет загрузку таблицы настроек материалов и удерживает skeleton до конца запроса.
 * @param key Ключ таблицы настроек материалов.
 * @param data Параметры пагинации и поиска.
 * @param callback Функция запроса данных таблицы.
 */
const updateTableData = async (
  key: TSettingsMaterialTableKey,
  data,
  callback: () => Promise<void>
): Promise<void> => {
  // Включаем подходящий skeleton и запоминаем тип загрузки.
  const isPaginating = startTableLoading(key, data);
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.tableLoaders[key].isErrorFetch = false;

  try {
    // Выполняем переданный запрос данных.
    await callback();
  } catch {
    // Показываем ошибку нужной таблицы, сохраняя текущие строки.
    state.tableLoaders[key].isErrorFetch = true;
  } finally {
    // Снимаем skeleton даже если запрос завершился ошибкой.
    stopTableLoading(key, isPaginating);
  }
};

const clearSubtypeMaterial = (): void => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = (): void => {
  materialStore.clearTypeMaterial();
};

const createMat = async (
  type: MaterialTypeEnity = MaterialTypeEnity.TYPE
): Promise<void> => {
  state.selectInstance = null;

  if (type === MaterialTypeEnity.SUBTYPE) {
    if (!state.type) return showMessage('', 'Сначала выберите тип', 'i');
    state.keyModalSubtype = random(1, 999);
    state.modalTitle = 'Создание подтипа материала';
    state.typeEntity = MaterialTypeEnity.SUBTYPE;
  } else if (type === MaterialTypeEnity.TYPE) {
    state.modalTitle = 'Создание типа материала';
    state.typeEntity = MaterialTypeEnity.TYPE;
    state.selectInstance = null;
    state.keyModals = random(1, 999);
  }
};

const showConfirmRemove = (): void => {
  const element = state.subtypeId
    ? state.subtype
    : state.typeMaterialId
      ? state.type
      : null;
  if (!element) return;

  state.nameDeleteElement = element.name;
  state.isShowConfirm = true;
};

const editMat = async (): Promise<void> => {
  const typeMat = state.subtypeId
    ? MaterialTypeEnity.SUBTYPE
    : MaterialTypeEnity.TYPE;

  state.typeEntity = typeMat;
  if (typeMat === MaterialTypeEnity.TYPE) {
    state.selectInstance = state.type;
    state.keyModals = random(1, 999);
  } else if (typeMat === MaterialTypeEnity.SUBTYPE) {
    state.selectInstance = state.subtype;
    state.keyModalSubtype = random(1, 999);
  } else state.selectInstance = null;

  state.modalTitle =
    typeMat === MaterialTypeEnity.TYPE
      ? 'Редактирование типа материала'
      : 'Редактирование подтипа материала';
  state.typeOpenModal = 'edit';
};

const closeModal = (): void => {
  state.keyModals = null;
  state.keyModalSubtype = null;
  state.isShowConfirm = false;
};

const closeModalEdit = (): void => {
  state.isShowConfirmEdit = false;
};

const clickMat = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeMaterialId === parametrs.id) {
      state.typeMaterialId = null;
      state.type = null;
    } else {
      state.typeMaterialId = parametrs.id;
      state.type = await materialStore.getOneTypeMaterial(state.typeMaterialId);
    }
    state.subtypeId = null;
    state.subtype = null;
    selectedObjectRef.value.clearFilters();

    // Выбор типа влияет на список подтипов, поэтому сохраненный подтип очищается.
    setQueries({
      settingsMaterialTypeId: setQueryNumber(state.typeMaterialId),
      settingsMaterialSubtypeId: undefined
    });
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subtypeId === parametrs.id) {
      state.subtypeId = null;
      state.subtype = null;
    } else {
      state.subtypeId = parametrs.id;
      state.subtype = await materialStore.getOneSubType(state.subtypeId);
    }

    // Сохраняем выбранный подтип отдельно от выбранного типа.
    setQueries({
      settingsMaterialSubtypeId: setQueryNumber(state.subtypeId)
    });
  }
};

const unmountUpdateTypeInSubtype = (): void => {
  const id = state.subtypeId;
  state.subtypeId = null;

  if (!id) return;
  clickMat({
    id,
    type: PaginationTableTypes.subtype
  });
};

const removeItem = (): void => {
  const type = state.subtypeId
    ? MaterialTypeEnity.SUBTYPE
    : MaterialTypeEnity.TYPE;

  if (type == MaterialTypeEnity.TYPE) {
    if (!state.typeMaterialId) return;
    materialStore.removeMaterialType(state.typeMaterialId);
    state.typeMaterialId = null;
    state.type = null;

    // После переноса в архив выбранный тип больше не должен оставаться в URL.
    setQueries({
      settingsMaterialTypeId: undefined,
      settingsMaterialSubtypeId: undefined
    });
  } else if (type === MaterialTypeEnity.SUBTYPE) {
    if (!state.subtypeId) return null;
    materialStore.deleteSubtype(state.subtypeId);
    state.subtypeId = null;
    state.subtype = null;

    // После переноса в архив выбранный подтип больше не должен оставаться в URL.
    setQueries({
      settingsMaterialSubtypeId: undefined
    });
  }

  closeModal();
};

onMounted(async () => {
  const { instance } = route.params;
  if (Number(instance) === InstansMaterial.parts)
    state.titlePage = 'Базы материалов; материалы для заготовок';
  if (Number(instance) === InstansMaterial.purchased)
    state.titlePage = 'Базы материалов; покупные детали';
  if (Number(instance) === InstansMaterial.consumable)
    state.titlePage = 'Базы материалов; расходные материалы';

  state.instance = Number(instance);

  // Восстанавливаем объекты выбранных строк, чтобы действия редактирования и архива работали после обновления страницы.
  if (state.typeMaterialId) {
    state.type = await materialStore.getOneTypeMaterial(state.typeMaterialId);
  }

  // Подтип подгружается отдельно, потому что в query хранится только id.
  if (state.subtypeId) {
    state.subtype = await materialStore.getOneSubType(state.subtypeId);
  }
});
</script>

<style scoped>
.materials-page__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.materials-page__row {
  display: flex;
  gap: 10px;
}

.materials-page__column {
  flex: 1 1 0;
  width: 480px;

  display: flex;
  flex-direction: column;
  gap: 10px;
}
.materials-page__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 10px 1px 10px 10px;
}

:deep(.materials-page__table .table__body) {
  min-height: 300px;
}

.materials-page__buttons {
  height: 40px;
  align-self: flex-end;
  display: flex;
  gap: 10px;
}

.materials-page .materials-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}
</style>
