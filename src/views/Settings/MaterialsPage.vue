<template>
  <BasePage
    class="materials-page"
    data-testid="MaterialsPage"
    data-tour-id="MaterialsPage-Main"
    @unmount-support="startThisTour"
  >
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
              data-tour-id="MaterialsPage-TableType"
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
              data-tour-id="MaterialsPage-TableSubtype"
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
          class="materials-page__buttons"
          data-testid="MaterialsPage-Content-Buttons"
        >
          <YButton
            v-permission-disabled="SETTINGS_MATERIALS_PERMISSIONS.create"
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-1"
            data-tour-id="MaterialsPage-Button-SozdatTip-1"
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
              v-permission-disabled="SETTINGS_MATERIALS_PERMISSIONS.create"
              class="materials-page__button"
              data-testid="MaterialsPage-Content-Buttons-Button-2"
              data-tour-id="MaterialsPage-Button-SozdatPodtip-2"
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
            v-permission-disabled="SETTINGS_MATERIALS_PERMISSIONS.update"
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-3"
            data-tour-id="MaterialsPage-Button-Redaktirovat-3"
            size="small"
            :disabled="isEditDisabled"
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
            v-permission-disabled="SETTINGS_MATERIALS_PERMISSIONS.archive"
            class="materials-page__button"
            data-testid="MaterialsPage-Content-Buttons-Button-4"
            data-tour-id="MaterialsPage-Button-Arhiv-4"
            size="small"
            :disabled="isSelectionDisabled"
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
import { useTour } from '@/extensions/use-tour';
import { materialsPageTour } from './materials-page.tour';
import { isEqual, random } from 'lodash';
import { isAbortError, showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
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
import { SETTINGS_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  settingsMaterialTypeId?: QueryProp;
  settingsMaterialSubtypeId?: QueryProp;
  settingsMaterialTypeQ?: QueryProp;
  settingsMaterialSubtypeQ?: QueryProp;
}>();

const {
  fetchAllTypeMaterialPagination,
  fetchAllSubtypeMaterialPagination,
  fetchGetOneTypeMaterial,
  fetchGetOneSubtypeMaterial,
  fetchCreateTypeMaterial,
  fetchCreateSubtypeMaterial,
  fetchUpdateTypeMaterial,
  fetchUpdatedSubtypeMaterial,
  fetchDeleteTypeMaterial,
  fetchDeleteSubtypeMaterial
} = useMaterials();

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
  isSelectionFetchError: false,
  typeEntity: MaterialTypeEnity.TYPE, // SUBTYPE
  selectInstance: null,
  instance: null,
  typeMaterialId: getQueryNumber(route.query.settingsMaterialTypeId, null),
  allTypeMaterials: [] as ITypeMaterial[],
  allSubTypeMaterial: [] as ISubtypeMaterial[],
  getSubtypeMaterialsCount: 0,
  getMaterialTypesCount: 0,

  modalTitle: 'Создание типа материала'
});

const selectedObjectRef = ref(null);
const isTypeMaterialId = computed<boolean>(() =>
  Boolean(!state.typeMaterialId)
);
const isSubtypeId = computed<boolean>(() => Boolean(!state.subtypeId));
const isSelectionDisabled = computed<boolean>(
  () =>
    (isTypeMaterialId.value && isSubtypeId.value) || state.isSelectionFetchError
);

/** Блокирует редактирование до загрузки выбранного подтипа материала. */
const isEditDisabled = computed<boolean>(() => {
  // Проверяем ID, чтобы ответ для предыдущего выбора не разблокировал кнопку.
  const isSubtypeNotLoaded = Boolean(
    state.subtypeId && state.subtype?.id !== state.subtypeId
  );

  return isSelectionDisabled.value || isSubtypeNotLoaded;
});

/** Обрабатывает штатные ошибки API-запросов страницы материалов. */
const handleKnownRequestError = (error: unknown): boolean => {
  if (isAbortError(error)) {
    // Отменённый запрос не отображаем как ошибку интерфейса.
    return true;
  }

  if (isClientError(error)) {
    // Показываем сообщение только для клиентской ошибки.
    showMessage('', error.message, 'e');
    return true;
  }

  // Неизвестная ошибка должна быть обработана вызывающей функцией.
  return false;
};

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

  const currentTypeIds = (currentSubtypeMaterial.typeMaterials || [])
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

/** Подтверждает и отправляет изменение типа или подтипа материала. */
const unmountUpdate = async (): Promise<void> => {
  // Закрываем подтверждение и включаем loader операции обновления.
  state.isShowConfirmEdit = false;
  state.loader = true;

  try {
    if (state.typeEntity === MaterialTypeEnity.TYPE) {
      // Обновляем тип материала напрямую через API.
      const updatedType = await fetchUpdateTypeMaterial(state.dataToUpdate);
      // Приводим ответ API к локальному типу строки страницы.
      const localUpdatedType = updatedType;

      // Заменяем обновлённый тип в локальном списке таблицы.
      state.allTypeMaterials = state.allTypeMaterials.map(type =>
        type.id === localUpdatedType.id ? localUpdatedType : type
      );
      // Сохраняем обновлённый объект как текущий выбор.
      state.type = localUpdatedType;
      // Показываем успешное сообщение только после ответа сервера.
      showMessage('', 'Тип обновлен успешно', 's');
    } else if (state.typeEntity === MaterialTypeEnity.SUBTYPE) {
      // Обновляем подтип материала напрямую через API.
      await fetchUpdatedSubtypeMaterial(state.dataToUpdate);

      if (state.subtypeId) {
        // Получаем полную актуальную модель выбранного подтипа.
        const updatedSubtype = await fetchGetOneSubtypeMaterial(
          state.subtypeId
        );
        // Приводим ответ API к локальному типу строки страницы.
        const localUpdatedSubtype = updatedSubtype;

        // Заменяем обновлённый подтип в локальном списке таблицы.
        state.allSubTypeMaterial = state.allSubTypeMaterial.map(subtype =>
          subtype.id === localUpdatedSubtype.id ? localUpdatedSubtype : subtype
        );
        // Сохраняем обновлённый объект как текущий выбор.
        state.subtype = localUpdatedSubtype;
      }

      // Показываем успешное сообщение только после ответа сервера.
      showMessage('', 'Подтип обновлен успешно', 's');
    }

    // Очищаем временные данные после успешного обновления.
    state.dataToUpdate = null;
  } catch (error) {
    if (handleKnownRequestError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем loader после любого результата обновления.
    state.loader = false;
  }
};

/** Обрабатывает данные формы создания или редактирования материала. */
const unmount = async (res): Promise<void> => {
  if (!res) return;

  state.dataToUpdate = {
    name: res.name
  };

  try {
    // Сохраняем/Обновляем ТИП.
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
          // Не отправляем запрос при отсутствии фактических изменений.
          state.dataToUpdate = null;
          return;
        }

        // Сохраняем идентификатор и показываем подтверждение изменения.
        state.dataToUpdate.id = res.typeMaterial?.id;
        state.isShowConfirmEdit = true;
      } else {
        // Показываем loader на время создания типа материала.
        state.loader = true;
        // Создаём тип материала напрямую через API.
        const createdType = await fetchCreateTypeMaterial(state.dataToUpdate);
        // Добавляем созданный тип в локальный список таблицы.
        state.allTypeMaterials.push(createdType);
        // Показываем успешное сообщение только после ответа сервера.
        showMessage('', 'Тип создался успешно', 's');
      }
    }

    // Сохраняем/Обновляем ПОДТИП.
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
          // Не отправляем запрос при отсутствии фактических изменений.
          state.dataToUpdate = null;
          return;
        }

        // Сохраняем идентификатор и показываем подтверждение изменения.
        state.dataToUpdate.id = res.typeMaterial?.id;
        state.isShowConfirmEdit = true;
      } else {
        // Показываем loader на время создания подтипа материала.
        state.loader = true;
        // Создаём подтип материала напрямую через API.
        const createdSubtype = await fetchCreateSubtypeMaterial(
          state.dataToUpdate
        );
        // Добавляем созданный подтип в локальный список таблицы.
        state.allSubTypeMaterial.push(createdSubtype);
        // Показываем успешное сообщение только после ответа сервера.
        showMessage('', 'Подтип создался успешно', 's');
      }
    }

    // Очищаем временные данные после успешного создания.
    if (!state.isShowConfirmEdit) state.dataToUpdate = null;
  } catch (error) {
    if (handleKnownRequestError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем loader после любого результата запроса формы.
    state.loader = false;
  }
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
      const result = await fetchAllTypeMaterialPagination(data);
      // Преобразуем ответ API в локальный тип строк таблицы.
      const rows = result.rows;

      if (data.page === 0) {
        // Первая страница полностью заменяет локальные строки таблицы.
        state.allTypeMaterials = rows;
      } else {
        // Следующие страницы добавляются к уже загруженным строкам.
        state.allTypeMaterials = state.allTypeMaterials.concat(rows);
      }

      // Сохраняем общее количество типов материалов локально.
      state.getMaterialTypesCount = result.count;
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
      const result = await fetchAllSubtypeMaterialPagination(data);
      // Преобразуем ответ API в локальный тип строк таблицы.
      const rows = result.rows;

      if (data.page === 0) {
        // Первая страница полностью заменяет локальные строки таблицы.
        state.allSubTypeMaterial = rows;
      } else {
        // Следующие страницы добавляются к уже загруженным строкам.
        state.allSubTypeMaterial = state.allSubTypeMaterial.concat(rows);
      }

      // Сохраняем общее количество подтипов с прежней нормализацией пустого ответа.
      state.getSubtypeMaterialsCount =
        result.count === 0 ? rows.length : result.count;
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
  } catch (error) {
    if (isAbortError(error)) {
      // Отменённый запрос не отображаем как ошибку таблицы.
      return;
    }

    // Показываем ошибку нужной таблицы, сохраняя текущие строки.
    state.tableLoaders[key].isErrorFetch = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Снимаем skeleton даже если запрос завершился ошибкой.
    stopTableLoading(key, isPaginating);
  }
};

const clearSubtypeMaterial = (): void => {
  // Очищаем локальные строки подтипов перед новой последовательностью загрузки.
  state.allSubTypeMaterial = [];
};

const clearTypeMaterial = (): void => {
  // Очищаем локальные строки типов перед новой последовательностью загрузки.
  state.allTypeMaterials = [];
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

/** Открывает редактирование успешно загруженного типа или подтипа. */
const editMat = async (): Promise<void> => {
  if (isEditDisabled.value) {
    // Не открываем форму по отсутствующим или ошибочно загруженным данным.
    return;
  }

  // Определяем вид выбранной сущности для подходящей модалки.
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

/** Загружает выбранный тип или подтип материала напрямую через API. */
const clickMat = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  // Новый выбор сбрасывает ошибку предыдущей попытки.
  state.isSelectionFetchError = false;

  if (parametrs.type === PaginationTableTypes.type) {
    // Определяем, снимает ли повторный клик текущий выбор.
    const isDeselecting = state.typeMaterialId === parametrs.id;
    // Сохраняем новый идентификатор или снимаем выбор типа материала.
    state.typeMaterialId = isDeselecting ? null : parametrs.id;
    // Исключаем использование предыдущего объекта при смене выбора.
    state.type = null;
    // Выбор типа всегда сбрасывает ранее выбранный подтип.
    state.subtypeId = null;
    state.subtype = null;
    // Обновляем связанную таблицу подтипов с первой страницы.
    selectedObjectRef.value?.clearFilters();

    // Синхронизируем query до запроса, чтобы старый подтип не восстановился после ошибки.
    setQueries({
      settingsMaterialTypeId: setQueryNumber(state.typeMaterialId),
      settingsMaterialSubtypeId: undefined
    });

    if (state.typeMaterialId) {
      try {
        // Загружаем полную модель выбранного типа напрямую через API.
        const selectedType = await fetchGetOneTypeMaterial(
          state.typeMaterialId
        );
        // Сохраняем успешно загруженный объект локально.
        state.type = selectedType;
      } catch (error) {
        // Блокируем редактирование выбранной строки после ошибки запроса.
        state.isSelectionFetchError = true;

        if (handleKnownRequestError(error)) return;

        // Неизвестную ошибку передаём глобальному обработчику.
        throw error;
      }
    }
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subtypeId === parametrs.id) {
      // Повторный клик снимает выбор подтипа материала.
      state.subtypeId = null;
      state.subtype = null;
    } else {
      // Сохраняем выбранный идентификатор до выполнения запроса.
      state.subtypeId = parametrs.id;
      // Исключаем редактирование предыдущего объекта во время нового запроса.
      state.subtype = null;

      try {
        // Загружаем полную модель выбранного подтипа напрямую через API.
        const selectedSubtype = await fetchGetOneSubtypeMaterial(
          state.subtypeId
        );
        // Сохраняем успешно загруженный объект локально.
        state.subtype = selectedSubtype;
      } catch (error) {
        // Блокируем редактирование выбранной строки после ошибки запроса.
        state.isSelectionFetchError = true;

        if (handleKnownRequestError(error)) return;

        // Неизвестную ошибку передаём глобальному обработчику.
        throw error;
      }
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

/** Перемещает выбранный тип или подтип материала в архив. */
const removeItem = async (): Promise<void> => {
  // Определяем вид выбранной сущности по текущему локальному выбору.
  const type = state.subtypeId
    ? MaterialTypeEnity.SUBTYPE
    : MaterialTypeEnity.TYPE;

  try {
    if (type === MaterialTypeEnity.TYPE) {
      if (!state.typeMaterialId) return;

      // Сохраняем идентификатор до асинхронного запроса архивирования.
      const typeMaterialId = state.typeMaterialId;
      // Архивируем тип материала напрямую через API.
      await fetchDeleteTypeMaterial(typeMaterialId);
      // Удаляем строку из локальной таблицы только после успешного ответа.
      state.allTypeMaterials = state.allTypeMaterials.filter(
        item => item.id !== typeMaterialId
      );
      // Сбрасываем локальный выбор архивированного типа.
      state.typeMaterialId = null;
      state.type = null;
      state.subtypeId = null;
      state.subtype = null;

      // После переноса в архив выбранный тип больше не должен оставаться в URL.
      setQueries({
        settingsMaterialTypeId: undefined,
        settingsMaterialSubtypeId: undefined
      });
    } else if (type === MaterialTypeEnity.SUBTYPE) {
      if (!state.subtypeId) return;

      // Сохраняем идентификатор до асинхронного запроса архивирования.
      const subtypeMaterialId = state.subtypeId;
      // Архивируем подтип материала напрямую через API.
      await fetchDeleteSubtypeMaterial(subtypeMaterialId);
      // Удаляем строку из локальной таблицы только после успешного ответа.
      state.allSubTypeMaterial = state.allSubTypeMaterial.filter(
        item => item.id !== subtypeMaterialId
      );
      // Сбрасываем локальный выбор архивированного подтипа.
      state.subtypeId = null;
      state.subtype = null;

      // После переноса в архив выбранный подтип больше не должен оставаться в URL.
      setQueries({
        settingsMaterialSubtypeId: undefined
      });
    }

    // Успешное архивирование снимает блокировку редактирования.
    state.isSelectionFetchError = false;
    // Закрываем подтверждение после успешного запроса.
    closeModal();
  } catch (error) {
    if (handleKnownRequestError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  }
};

/** Инициализирует заголовок страницы и восстанавливает выбранные объекты. */
onMounted(async () => {
  // Определяем заголовок страницы по типу базы материалов.
  const { instance } = route.params;
  if (Number(instance) === InstansMaterial.parts)
    state.titlePage = 'Базы материалов; материалы для заготовок';
  if (Number(instance) === InstansMaterial.purchased)
    state.titlePage = 'Базы материалов; покупные детали';
  if (Number(instance) === InstansMaterial.consumable)
    state.titlePage = 'Базы материалов; расходные материалы';

  state.instance = Number(instance);
  // Перед восстановлением выбора сбрасываем прошлую ошибку запроса.
  state.isSelectionFetchError = false;

  try {
    // Восстанавливаем объект выбранного типа после обновления страницы.
    if (state.typeMaterialId) {
      const selectedType = await fetchGetOneTypeMaterial(state.typeMaterialId);
      // Сохраняем успешно восстановленный тип локально.
      state.type = selectedType;
    }

    // Подтип подгружается отдельно, потому что в query хранится только id.
    if (state.subtypeId) {
      const selectedSubtype = await fetchGetOneSubtypeMaterial(state.subtypeId);
      // Сохраняем успешно восстановленный подтип локально.
      state.subtype = selectedSubtype;
    }
  } catch (error) {
    // Блокируем редактирование, если восстановить выбранный объект не удалось.
    state.isSelectionFetchError = true;

    if (handleKnownRequestError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  }
});

const { startThisTour } = useTour('materials-page-tour', materialsPageTour);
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

:deep(.materials-page__table .base-pagination-table__th) {
  height: 66px;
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
