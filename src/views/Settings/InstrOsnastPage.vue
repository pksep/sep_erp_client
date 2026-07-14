<template>
  <BasePage class="instr-osnast-page">
    <template #title>База инструмента и оснастки</template>

    <template #default>
      <div class="instr-osnast-page__content">
        <div class="instr-osnast-page__row">
          <div class="instr-osnast-page__column">
            <PaginationTableNew
              ref="typeInstrumentRef"
              class="instr-osnast-page__table"
              title="Тип (Инструмента или оснастки)"
              is-type-table
              :count="state.allTypeInstrumentCount"
              :is-error-fetch="state.tableLoaders.type.isErrorFetch"
              :is-loading="state.tableLoaders.type.isLoading"
              :is-paginating="state.tableLoaders.type.isPaginating"
              :items="state.allTypeInstrument"
              :search-string="state.typeSearchString"
              :sub-type-id="state.subTypeId"
              :type="PaginationTableTypes.type"
              :type-id="state.typeId"
              @change="clickItem"
              @pagination-function="fetchTypeInstrumentPagination"
              @unmount-clear-items="unmountsClearTypeInstrument"
            />
          </div>

          <div class="instr-osnast-page__column">
            <PaginationTableNew
              ref="subtypeInstrumentRef"
              class="instr-osnast-page__table"
              title="Подтип"
              :count="state.allSubtypeInstrumentCount"
              :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
              :is-loading="state.tableLoaders.subType.isLoading"
              :is-paginating="state.tableLoaders.subType.isPaginating"
              :items="state.allSubtypeInstrument"
              :search-string="state.subtypeSearchString"
              :sub-type-id="state.subTypeId"
              :type="PaginationTableTypes.subtype"
              :type-id="state.typeId"
              @change="clickItem"
              @pagination-function="unmountsDebounceSubtypeFetch"
              @unmount-clear-items="unmountsClearSubtypeInstrument"
            />
          </div>
        </div>

        <div
          v-if="state.hasAcess"
          class="instr-osnast-page__buttons"
          data-testid="InstOsnastPage-Content-Buttons"
        >
          <YButton
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-1"
            size="small"
            @click="create(TypeSubTypeEntities.type)"
          >
            <template #left-icon>
              <YIcon
                data-testid="InstOsnastPage-Content-Buttons-Button-1-Icon"
                name="plus16"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            data-testid="InstOsnastPage-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
            position="top-center"
            :is-can-show="!state.typeId"
          >
            <YButton
              class="instr-osnast-page__button"
              data-testid="InstOsnastPage-Content-Buttons-Button-2"
              size="small"
              :disabled="!state.typeId"
              @click="create(TypeSubTypeEntities.subtype)"
            >
              <template #left-icon>
                <YIcon
                  data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-3"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="edit()"
          >
            <template #left-icon>
              <YIcon
                data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
                name="editing"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-4"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="unmountsShowConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
                name="archive"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalAddEditInstrument
        :open="state.showIs"
        :parametrs="state.parametrs"
        @unmount-action="unmount"
        @unmount-close="unmountsModal"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountsModal"
        @unmount-confirm="remove"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.choosenItemLabel
          }}”?
        </template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { debounce, random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useInstrumentStore } from '@/stores/instrument';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IModalInstrumentActionDto } from '@/components/Instrument/interfaces/interfaces';
import ModalAddEditInstrument from '@/components/Instrument/ModalAddEditInstrument.vue';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryNumber,
  getQueryString,
  setQueryNumber,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import type { TSettingsPaginationTableKey } from '@/views/Settings/interface';

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  settingsInstrumentTypeId?: QueryProp;
  settingsInstrumentSubtypeId?: QueryProp;
  settingsInstrumentTypeQ?: QueryProp;
  settingsInstrumentSubtypeQ?: QueryProp;
}>();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const route = useRoute();
const { setQueries } = useFilters();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  instrumentType: null,
  instrumentSubtype: null,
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
  typeId: getQueryNumber(route.query.settingsInstrumentTypeId, null),
  subTypeId: getQueryNumber(route.query.settingsInstrumentSubtypeId, null),
  typeSearchString: getQueryString(route.query.settingsInstrumentTypeQ),
  subtypeSearchString: getQueryString(route.query.settingsInstrumentSubtypeQ),
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  isShowConfirm: false,
  choosenItemLabel: computed(
    () => state.instrumentSubtype?.name || state.instrumentType?.name || ''
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'toolsAndAccessories',
      true
    )
  )
});

const subtypeInstrumentRef = ref(null);
const typeInstrumentRef = ref(null);

/**
 * Загружает типы инструмента и сохраняет строку поиска в query.
 * @param data Параметры пагинации таблицы типов.
 */
const fetchTypeInstrumentPagination = async (data: any): Promise<void> => {
  // Поиск живет внутри таблицы, поэтому забираем его из параметров загрузки.
  state.typeSearchString = data.searchString || '';

  // Пустая строка очищает query.
  setQueries({
    settingsInstrumentTypeQ: setQueryString(state.typeSearchString)
  });

  await updateTableData('type', data, async () => {
    // Загружаем типы инструмента с текущими параметрами пагинации.
    await instrumentStore.fetchAllTypeInstrumentPagination(data);
  });
};

/**
 * Загружает подтипы инструмента и сохраняет строку поиска в query.
 * @param data Параметры пагинации таблицы подтипов.
 */
const fetchSubtypeInstrumentPagination = async (data: any): Promise<void> => {
  // Поиск живет внутри таблицы, поэтому забираем его из параметров загрузки.
  state.subtypeSearchString = data.searchString || '';

  // Пустая строка очищает query.
  setQueries({
    settingsInstrumentSubtypeQ: setQueryString(state.subtypeSearchString)
  });

  await updateTableData('subType', data, async () => {
    // Загружаем подтипы инструмента с текущими параметрами пагинации.
    await instrumentStore.fetchAllSubtypeInstrumentPagination(data);
  });
};

/**
 * Включает нужный skeleton для таблицы инструмента и оснастки.
 * @param key Ключ таблицы, в которой начался запрос.
 * @param data Параметры пагинации текущей таблицы.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (
  key: TSettingsPaginationTableKey,
  data: any
): boolean => {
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
 * Выключает skeleton таблицы инструмента и оснастки после завершения запроса.
 * @param key Ключ таблицы, в которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TSettingsPaginationTableKey,
  isPaginating: boolean
): void => {
  // Пагинационный skeleton всегда снимаем после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный skeleton снимаем только после загрузки первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Выполняет загрузку таблицы инструмента и оснастки и удерживает skeleton до конца запроса.
 * @param key Ключ таблицы инструмента и оснастки.
 * @param data Параметры пагинации и поиска.
 * @param callback Функция запроса данных таблицы.
 */
const updateTableData = async (
  key: TSettingsPaginationTableKey,
  data: any,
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

// Нужна задержка из-за дублирования запроса при обновлении typeId.
// Дублирование происходит при срабатывании watch внутри PaginationTableNew.
const unmountsDebounceSubtypeFetch = debounce(
  fetchSubtypeInstrumentPagination,
  200
);

const unmount = async (res: IModalInstrumentActionDto): Promise<void> => {
  if (res.type === TypeSubTypeEntities.type) {
    if (res.action == ActionsEnum.update) {
      await instrumentStore.updateTInstrument({
        id: state.typeId,
        name: res.name,
        instance_type: res.instance_type
      });

      state.instrumentType = await instrumentStore.getOneInstrumentType(
        state.typeId
      );
    }

    if (res.action == ActionsEnum.create)
      await instrumentStore.addNewTInstrument({
        name: res.name,
        instanceType: res.instance_type
      });
  }

  if (res.type === TypeSubTypeEntities.subtype) {
    if (res.action == ActionsEnum.create)
      await instrumentStore.addNewPTInstrument({
        name: res.name,
        parentId: state.typeId
      });

    if (res.action == ActionsEnum.update) {
      await instrumentStore.updatePTInstryment({
        id: state.subTypeId,
        name: res.name
      });

      state.instrumentSubtype = await instrumentStore.getOneInstrumentSubType(
        state.subTypeId
      );
    }
  }
};

const unmountsModal = (): void => {
  state.showIs = false;
  state.isShowConfirm = false;
};

const unmountsShowConfirmRemove = (): void => {
  state.isShowConfirm = true;
};
const unmountsClearSubtypeInstrument = (): void => {
  instrumentStore.clearSubtypeInstrument();
};
const unmountsClearTypeInstrument = (): void => {
  instrumentStore.clearTypeInstrument();
};

const clickItem = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.instrumentType = null;
    } else {
      state.typeId = parametrs.id;
      state.instrumentType = await instrumentStore.getOneInstrumentType(
        parametrs.id
      );
    }
    subtypeInstrumentRef.value.clearFilters();
    state.subTypeId = null;
    state.instrumentSubtype = null;

    // Выбор типа влияет на список подтипов, поэтому сохраненный подтип очищается.
    setQueries({
      settingsInstrumentTypeId: setQueryNumber(state.typeId),
      settingsInstrumentSubtypeId: undefined
    });
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.instrumentSubtype = null;
    } else {
      state.subTypeId = parametrs.id;
      state.instrumentSubtype = await instrumentStore.getOneInstrumentSubType(
        state.subTypeId
      );
    }

    // Сохраняем выбранный подтип отдельно от выбранного типа.
    setQueries({
      settingsInstrumentSubtypeId: setQueryNumber(state.subTypeId)
    });
  }
};

const create = (instrument): void => {
  const type = ActionsEnum.create;
  if (instrument === TypeSubTypeEntities.subtype) {
    if (!state.instrumentType) return;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType
    };
  }
  if (instrument === TypeSubTypeEntities.type)
    state.parametrs = { instrument, type };

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const edit = (): void => {
  let instrument: TypeSubTypeEntities = TypeSubTypeEntities.type;
  if (state.subTypeId) instrument = TypeSubTypeEntities.subtype;

  const type = ActionsEnum.update;
  if (instrument === TypeSubTypeEntities.type) {
    if (!state.instrumentType) return;
    state.parametrs = {
      instrument,
      type,
      data: {
        name: state.instrumentType.name,
        id: state.typeId,
        instance_type: state.instrumentType.instance_type
      }
    };
  }

  if (instrument === TypeSubTypeEntities.subtype) {
    if (!state.instrumentSubtype) return;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType || state.instrumentSubtype.instruments[0],
      data: { name: state.instrumentSubtype.name, id: state.subTypeId }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async (): Promise<void> => {
  const type = state.subTypeId
    ? TypeSubTypeEntities.subtype
    : TypeSubTypeEntities.type;

  if (type === TypeSubTypeEntities.type && state.typeId) {
    const res = await instrumentStore.banTInstrumen(state.typeId);

    if (res) {
      state.typeId = null;
      state.instrumentType = null;

      // После архивации выбранный тип и зависящий от него подтип очищаются из URL.
      setQueries({
        settingsInstrumentTypeId: undefined,
        settingsInstrumentSubtypeId: undefined
      });
    }
  }
  if (type === TypeSubTypeEntities.subtype && state.subTypeId) {
    const res = await instrumentStore.banPTInstrumen(state.subTypeId);

    if (res) {
      state.subTypeId = null;
      state.instrumentSubtype = null;

      // После архивации выбранный подтип очищается из URL.
      setQueries({
        settingsInstrumentSubtypeId: undefined
      });
    }
  }
};

onMounted(async () => {
  await fetchTypeInstrumentPagination({
    page: 0,
    searchString: state.typeSearchString
  });
  await fetchSubtypeInstrumentPagination({
    page: 0,
    searchString: state.subtypeSearchString,
    typeId: state.typeId
  });

  // Восстанавливаем выбранный тип, чтобы редактирование и архив работали после обновления страницы.
  if (state.typeId) {
    state.instrumentType = await instrumentStore.getOneInstrumentType(
      state.typeId
    );
  }

  // Восстанавливаем выбранный подтип отдельно, потому что в query хранится только id.
  if (state.subTypeId) {
    state.instrumentSubtype = await instrumentStore.getOneInstrumentSubType(
      state.subTypeId
    );
  }
});
</script>

<style scoped>
.instr-osnast-page__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.instr-osnast-page__row {
  display: flex;
  gap: 10px;
}

.instr-osnast-page__column {
  flex: 1 1 0;
  width: 480px;

  display: flex;
  flex-direction: column;
  gap: 10px;
}

.instr-osnast-page__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 10px 1px 10px 10px;
}

:deep(.instr-osnast-page__table .table__body) {
  min-height: 300px;
}

.instr-osnast-page__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  height: 40px;
}

.instr-osnast-page .instr-osnast-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.instr-osnast-page .instr-osnast-page__button:first-child .icon-yui-kit {
  display: flex;
}
</style>
