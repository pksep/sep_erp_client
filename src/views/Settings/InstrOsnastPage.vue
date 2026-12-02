<template>
  <BasePage
    class="instr-osnast-page"
    data-tour-id="InstrOsnastPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>База инструмента и оснастки</template>

    <template #default>
      <div class="instr-osnast-page__content">
        <div class="instr-osnast-page__row">
          <div class="instr-osnast-page__column">
            <PaginationTableNew
              ref="typeInstrumentRef"
              class="instr-osnast-page__table"
              data-tour-id="InstrOsnastPage-TableType"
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
              data-tour-id="InstrOsnastPage-TableSubtype"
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
          class="instr-osnast-page__buttons"
          data-testid="InstOsnastPage-Content-Buttons"
        >
          <YButton
            v-permission-disabled="SETTINGS_TOOLS_PERMISSIONS.create"
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-1"
            data-tour-id="InstrOsnastPage-Button-SozdatTip-1"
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
              v-permission-disabled="SETTINGS_TOOLS_PERMISSIONS.create"
              class="instr-osnast-page__button"
              data-testid="InstOsnastPage-Content-Buttons-Button-2"
              data-tour-id="InstrOsnastPage-Button-SozdatPodtip-2"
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
            v-permission-disabled="SETTINGS_TOOLS_PERMISSIONS.update"
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-3"
            data-tour-id="InstrOsnastPage-Button-Redaktirovat-3"
            size="small"
            :disabled="isActionDisabled"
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
            v-permission-disabled="SETTINGS_TOOLS_PERMISSIONS.archive"
            class="instr-osnast-page__button"
            data-testid="InstOsnastPage-Content-Buttons-Button-4"
            data-tour-id="InstrOsnastPage-Button-Arhiv-4"
            size="small"
            :disabled="isActionDisabled"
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
import { useTour } from '@/extensions/use-tour';
import { instrOsnastPageTour } from './instr-osnast-page.tour';
import { debounce, random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { usePermissionsStore } from '@/stores/permissions';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IModalInstrumentActionDto } from '@/components/Instrument/interfaces/interfaces';
import ModalAddEditInstrument from '@/components/Instrument/ModalAddEditInstrument.vue';
import {
  ModelInstrument,
  ModelPInstrument,
  TypeSubTypeEntities
} from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryNumber,
  getQueryString,
  setQueryNumber,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import type { TSettingsPaginationTableKey } from '@/views/Settings/interface';
import useInstrument from '@/api/instrument';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { SETTINGS_TOOLS_PERMISSIONS } from '@/utils/permissions/permission-policies';

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  settingsInstrumentTypeId?: QueryProp;
  settingsInstrumentSubtypeId?: QueryProp;
  settingsInstrumentTypeQ?: QueryProp;
  settingsInstrumentSubtypeQ?: QueryProp;
}>();

const {
  fetchTypeInstrumentPagination: fetchTypeInstrumentPaginationApi,
  fetchSubtypeInstrumentPagination: fetchSubtypeInstrumentPaginationApi,
  fetchOneInstrumentType,
  fetchOneInstrumentSubtype,
  fetchCreateInstrumentType,
  fetchUpdateInstrumentType,
  fetchCreateInstrumentSubtype,
  fetchUpdateInstrumentSubtype,
  fetchDeleteInstrumentType,
  fetchDeleteInstrumentSubtype
} = useInstrument();
const permissionsStore = usePermissionsStore();
const route = useRoute();
const { setQueries } = useFilters();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  instrumentType: null as ModelInstrument | null,
  instrumentSubtype: null as ModelPInstrument | null,
  isSelectionFetchError: false,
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
  allTypeInstrument: [] as ModelInstrument[],
  allSubtypeInstrument: [] as ModelPInstrument[],
  allTypeInstrumentCount: 0,
  allSubtypeInstrumentCount: 0,
  isShowConfirm: false,
  choosenItemLabel: computed(
    () => state.instrumentSubtype?.name || state.instrumentType?.name || ''
  )
});

const subtypeInstrumentRef = ref(null);
const typeInstrumentRef = ref(null);
const isActionDisabled = computed<boolean>(
  () => (!state.typeId && !state.subTypeId) || state.isSelectionFetchError
);

/** Обрабатывает штатные ошибки запросов инструмента и оснастки. */
const handleKnownInstrumentError = (error: unknown): boolean => {
  if (isAbortError(error)) {
    // Отменённый запрос не отображаем как ошибку интерфейса.
    return true;
  }

  if (isClientError(error)) {
    // Показываем сообщение только для клиентской ошибки.
    showMessage('', error.message, 'e');
    return true;
  }

  // Неизвестную ошибку должен обработать вызывающий сценарий.
  return false;
};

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
    const result = await fetchTypeInstrumentPaginationApi(data);

    if (data.page === 0) {
      // Первая страница полностью заменяет локальные строки типов.
      state.allTypeInstrument = result.rows;
      state.allTypeInstrumentCount = result.count;
    } else if (result.rows.length) {
      // Непустые следующие страницы добавляем к локальному списку.
      state.allTypeInstrument = state.allTypeInstrument.concat(result.rows);
    } else {
      // Пустая следующая страница ограничивает count фактической длиной.
      state.allTypeInstrumentCount = state.allTypeInstrument.length;
    }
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
    const result = await fetchSubtypeInstrumentPaginationApi(data);

    if (data.page === 0) {
      // Первая страница полностью заменяет локальные строки подтипов.
      state.allSubtypeInstrument = result.rows;
      state.allSubtypeInstrumentCount = result.count;
    } else if (result.rows.length) {
      // Непустые следующие страницы добавляем к локальному списку.
      state.allSubtypeInstrument = state.allSubtypeInstrument.concat(
        result.rows
      );
    } else {
      // Пустая следующая страница ограничивает count фактической длиной.
      state.allSubtypeInstrumentCount = state.allSubtypeInstrument.length;
    }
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

// Нужна задержка из-за дублирования запроса при обновлении typeId.
// Дублирование происходит при срабатывании watch внутри PaginationTableNew.
const unmountsDebounceSubtypeFetch = debounce(
  fetchSubtypeInstrumentPagination,
  200
);

/** Создаёт или обновляет тип либо подтип инструмента через API. */
const unmount = async (res: IModalInstrumentActionDto): Promise<void> => {
  // Сопоставляем режим модалки с фактическим изменяющим разрешением.
  const permission =
    res.action === ActionsEnum.update
      ? SETTINGS_TOOLS_PERMISSIONS.update
      : SETTINGS_TOOLS_PERMISSIONS.create;

  // Событие модалки не должно обходить ограничение текущей роли.
  if (!permissionsStore.canRequirement(permission)) return;

  try {
    if (res.type === TypeSubTypeEntities.type) {
      if (res.action === ActionsEnum.update) {
        if (!state.typeId) return;

        // Обновляем выбранный тип напрямую через API.
        await fetchUpdateInstrumentType({
          id: state.typeId,
          name: res.name,
          instance_type: res.instance_type
        });

        // Получаем полную актуальную модель обновлённого типа.
        state.instrumentType = await fetchOneInstrumentType(state.typeId);
        // Заменяем обновлённую строку в локальной таблице.
        state.allTypeInstrument = state.allTypeInstrument.map(item =>
          item.id === state.typeId ? state.instrumentType : item
        );
        // Показываем успех только после ответа сервера.
        showMessage('', 'Тип успешно обновлен', 's');
      }

      if (res.action === ActionsEnum.create) {
        // Создаём тип напрямую через API.
        const createdType = await fetchCreateInstrumentType({
          name: res.name,
          instanceType: res.instance_type
        });
        // Добавляем созданный тип в локальную таблицу.
        state.allTypeInstrument.push(createdType);
        // Показываем успех только после ответа сервера.
        showMessage('', 'Тип успешно создан', 's');
      }
    }

    if (res.type === TypeSubTypeEntities.subtype) {
      if (res.action === ActionsEnum.create) {
        if (!state.typeId) return;

        // Создаём подтип напрямую через API.
        const createdSubtype = await fetchCreateInstrumentSubtype({
          name: res.name,
          parentId: state.typeId
        });
        // Добавляем созданный подтип в локальную таблицу.
        state.allSubtypeInstrument.push(createdSubtype);
        // Показываем успех только после ответа сервера.
        showMessage('', 'Подтип успешно создан', 's');
      }

      if (res.action === ActionsEnum.update) {
        if (!state.subTypeId) return;

        // Обновляем выбранный подтип напрямую через API.
        await fetchUpdateInstrumentSubtype({
          id: state.subTypeId,
          name: res.name
        });

        // Получаем полную актуальную модель обновлённого подтипа.
        state.instrumentSubtype = await fetchOneInstrumentSubtype(
          state.subTypeId
        );
        // Заменяем обновлённую строку в локальной таблице.
        state.allSubtypeInstrument = state.allSubtypeInstrument.map(item =>
          item.id === state.subTypeId ? state.instrumentSubtype : item
        );
        // Показываем успех только после ответа сервера.
        showMessage('', 'Подтип успешно обновлен', 's');
      }
    }

    // Успешная операция снимает блокировку действий выбранного элемента.
    state.isSelectionFetchError = false;
  } catch (error) {
    if (handleKnownInstrumentError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  }
};

const unmountsModal = (): void => {
  state.showIs = false;
  state.isShowConfirm = false;
};

/** Открывает подтверждение архивирования доступного выбранного элемента. */
const unmountsShowConfirmRemove = (): void => {
  // Программный вызов не должен открывать архивирование без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_TOOLS_PERMISSIONS.archive))
    return;

  if (isActionDisabled.value) return;

  state.isShowConfirm = true;
};
/** Очищает локальные данные таблицы подтипов инструмента. */
const unmountsClearSubtypeInstrument = (): void => {
  // Очищаем локальную таблицу и count подтипов.
  state.allSubtypeInstrument = [];
  state.allSubtypeInstrumentCount = 0;
};
/** Очищает локальные данные таблицы типов инструмента. */
const unmountsClearTypeInstrument = (): void => {
  // Очищаем локальную таблицу и count типов.
  state.allTypeInstrument = [];
  state.allTypeInstrumentCount = 0;
};

/** Загружает выбранный тип или подтип инструмента напрямую через API. */
const clickItem = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  // Новый выбор сбрасывает ошибку предыдущей попытки.
  state.isSelectionFetchError = false;

  if (parametrs.type === PaginationTableTypes.type) {
    // Определяем повторный клик по текущей строке.
    const isDeselecting = state.typeId === parametrs.id;
    // Сохраняем новый идентификатор или снимаем выбор типа.
    state.typeId = isDeselecting ? null : parametrs.id;
    // Исключаем использование предыдущей модели во время запроса.
    state.instrumentType = null;
    // Выбор типа всегда очищает зависимый подтип.
    state.subTypeId = null;
    state.instrumentSubtype = null;
    // Перезагружаем связанную таблицу подтипов с первой страницы.
    subtypeInstrumentRef.value?.clearFilters();

    // Выбор типа влияет на список подтипов, поэтому сохраненный подтип очищается.
    setQueries({
      settingsInstrumentTypeId: setQueryNumber(state.typeId),
      settingsInstrumentSubtypeId: undefined
    });

    if (state.typeId) {
      try {
        // Загружаем полную модель выбранного типа напрямую через API.
        state.instrumentType = await fetchOneInstrumentType(state.typeId);
      } catch (error) {
        // Ошибка выбранного элемента блокирует редактирование и архивирование.
        state.isSelectionFetchError = true;

        if (handleKnownInstrumentError(error)) return;

        // Неизвестную ошибку передаём глобальному обработчику.
        throw error;
      }
    }
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    // Определяем повторный клик по текущей строке.
    const isDeselecting = state.subTypeId === parametrs.id;
    // Сохраняем новый идентификатор или снимаем выбор подтипа.
    state.subTypeId = isDeselecting ? null : parametrs.id;
    // Исключаем использование предыдущей модели во время запроса.
    state.instrumentSubtype = null;

    // Сохраняем выбранный подтип отдельно от выбранного типа.
    setQueries({
      settingsInstrumentSubtypeId: setQueryNumber(state.subTypeId)
    });

    if (state.subTypeId) {
      try {
        // Загружаем полную модель выбранного подтипа напрямую через API.
        state.instrumentSubtype = await fetchOneInstrumentSubtype(
          state.subTypeId
        );
      } catch (error) {
        // Ошибка выбранного элемента блокирует редактирование и архивирование.
        state.isSelectionFetchError = true;

        if (handleKnownInstrumentError(error)) return;

        // Неизвестную ошибку передаём глобальному обработчику.
        throw error;
      }
    }
  }
};

/** Открывает создание типа или подтипа при наличии разрешения роли. */
const create = (instrument: TypeSubTypeEntities): void => {
  // Программный вызов не должен открывать создание без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_TOOLS_PERMISSIONS.create))
    return;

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

/** Открывает редактирование успешно загруженного типа или подтипа. */
const edit = (): void => {
  // Программный вызов не должен открывать редактирование без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_TOOLS_PERMISSIONS.update))
    return;

  if (isActionDisabled.value) return;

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

/** Перемещает выбранный тип или подтип инструмента в архив. */
const remove = async (): Promise<void> => {
  // Повторно проверяем право непосредственно перед архивирующим запросом.
  if (!permissionsStore.canRequirement(SETTINGS_TOOLS_PERMISSIONS.archive))
    return;

  if (isActionDisabled.value) return;

  const type = state.subTypeId
    ? TypeSubTypeEntities.subtype
    : TypeSubTypeEntities.type;

  try {
    if (type === TypeSubTypeEntities.type && state.typeId) {
      // Сохраняем идентификатор до асинхронного запроса.
      const typeId = state.typeId;
      // Архивируем выбранный тип напрямую через API.
      const result = await fetchDeleteInstrumentType(typeId);

      if (result) {
        // Удаляем архивированный тип из локальной таблицы.
        state.allTypeInstrument = state.allTypeInstrument.filter(
          item => item.id !== typeId
        );
        // Очищаем выбранный тип и зависимый подтип.
        state.subTypeId = null;
        state.instrumentSubtype = null;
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
      // Сохраняем идентификатор до асинхронного запроса.
      const subtypeId = state.subTypeId;
      // Архивируем выбранный подтип напрямую через API.
      const result = await fetchDeleteInstrumentSubtype(subtypeId);

      if (result) {
        // Удаляем архивированный подтип из локальной таблицы.
        state.allSubtypeInstrument = state.allSubtypeInstrument.filter(
          item => item.id !== subtypeId
        );
        // Очищаем выбранный подтип.
        state.subTypeId = null;
        state.instrumentSubtype = null;

        // После архивации выбранный подтип очищается из URL.
        setQueries({
          settingsInstrumentSubtypeId: undefined
        });
      }
    }

    // Успешная архивация снимает ошибку выбранного элемента.
    state.isSelectionFetchError = false;
  } catch (error) {
    if (handleKnownInstrumentError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Закрываем confirm после любого результата запроса.
    state.isShowConfirm = false;
  }
};

/** Загружает таблицы и восстанавливает выбранные элементы страницы. */
onMounted(async () => {
  // Загружаем первую страницу типов с сохранённым поиском.
  await fetchTypeInstrumentPagination({
    page: 0,
    searchString: state.typeSearchString
  });
  await fetchSubtypeInstrumentPagination({
    page: 0,
    searchString: state.subtypeSearchString,
    typeId: state.typeId
  });
  // Перед восстановлением выбора сбрасываем предыдущую ошибку элемента.
  state.isSelectionFetchError = false;

  try {
    // Восстанавливаем выбранный тип, чтобы действия работали после обновления страницы.
    if (state.typeId) {
      state.instrumentType = await fetchOneInstrumentType(state.typeId);
    }

    // Восстанавливаем выбранный подтип отдельно, потому что в query хранится только id.
    if (state.subTypeId) {
      state.instrumentSubtype = await fetchOneInstrumentSubtype(
        state.subTypeId
      );
    }
  } catch (error) {
    // Ошибка восстановления выбранного элемента блокирует обе кнопки действий.
    state.isSelectionFetchError = true;

    if (handleKnownInstrumentError(error)) return;

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  }
});

const { startThisTour } = useTour(
  'instr-osnast-page-tour',
  instrOsnastPageTour
);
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

:deep(.instr-osnast-page__table .base-pagination-table__th) {
  height: 66px;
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
