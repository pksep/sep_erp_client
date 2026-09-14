<template>
  <div class="exception-body" :data-testid>
    <div class="exception-body__title" :data-testid="`${dataTestid}-Title`">
      {{ titleLabel }}
    </div>

    <ExceptionTable
      class="exception-body__table"
      :data-testid="`${dataTestid}-Table`"
      :data-tour-prefix="props.dataTourPrefix"
      :is-error-fetch="stateTable.isErrorFetch"
      :is-loading="stateTable.isLoading"
      :is-paginating="stateTable.isPagination"
      :items="stateTable.items"
      :type
      @unmount-refresh="unmountRefresh"
      @unmount-scroll="callPagination"
      @unmount-select="handleSelectException"
    />

    <div class="exception-body__buttons" :data-testid="`${dataTestid}-Buttons`">
      <YButton
        v-permission-disabled="SETTINGS_EXCLUSIONS_PERMISSIONS.create"
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Create`"
        :data-tour-id="`${props.dataTourPrefix}-CreateButton`"
        @click="handleClickCreateExecution"
      >
        <template #left-icon>
          <YIcon height="16" name="plus16" width="16" />
        </template>

        <template #default> Создать </template>
      </YButton>

      <YButton
        v-permission-disabled="SETTINGS_EXCLUSIONS_PERMISSIONS.update"
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Edit`"
        :data-tour-id="`${props.dataTourPrefix}-EditButton`"
        :disabled="disabledAction"
        @click="handleClickEditException"
      >
        <template #left-icon>
          <YIcon height="16" name="editing" width="16" />
        </template>

        <template #default> Редактировать </template>
      </YButton>

      <YButton
        v-permission-disabled="SETTINGS_EXCLUSIONS_PERMISSIONS.archive"
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Delete`"
        :data-tour-id="`${props.dataTourPrefix}-DeleteButton`"
        :disabled="disabledAction"
        @click="handleClickDeleteException"
      >
        <template #left-icon>
          <YIcon height="16" name="trash" width="16" />
        </template>

        <template #default> Удалить </template>
      </YButton>
    </div>

    <ModalException
      :entity-type="type"
      :exception-id="state.selectedId"
      :mode="state.modeExceptionModal"
      :open="state.isShowExceptionModal"
      @unmount-close="unmountCloseModal"
      @unmount-save="handleSaveException"
    />

    <ModalConfirm
      :data-testid="`${dataTestid}-DeleteConfirm`"
      :open="state.isShowDeleteConfirm"
      @unmount-close="unmountCloseModal"
      @unmount-confirm="handleConfirmDeleteException"
    >
      <template #title> Архив </template>

      <template #default>
        Вы уверены, что хотите удалить исключение “{{
          selectedExceptionLabel
        }}”?
      </template>
    </ModalConfirm>
  </div>
</template>

<script setup lang="ts">
import useException from '@/api/exception';
import ExceptionTable from '@/components/Exception/ExceptionTable.vue';
import useExceptionTable from '@/components/Exception/extension/use-exception-table';
import type { IExceptionBodyProps } from '@/components/Exception/interface';
import { showMessage } from '@/utils';
import { ModeInteractionEnum } from '@/utils/enums';
import { SETTINGS_EXCLUSIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import { isClientError, isConflictError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
import type { ModelExclusion } from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive
} from 'vue';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

const ModalException = defineAsyncComponent(
  () => import('@/components/Exception/ModalException.vue')
);

defineOptions({
  name: 'ExceptionBody'
});

const props = withDefaults(defineProps<IExceptionBodyProps>(), {
  dataTestid: 'ExceptionBody',
  dataTourPrefix: 'ExceptionBody'
});

const { fetchDeleteException } = useException();
const permissionsStore = usePermissionsStore();

const {
  fetchExceptions,
  state: stateTable,
  callPagination,
  clearData,
  upsertExceptionItem,
  removeExceptionItem
} = useExceptionTable(props.type);

const state = reactive<{
  selectedId: number | null;
  isShowExceptionModal: boolean;
  isShowDeleteConfirm: boolean;
  isDeleting: boolean;
  modeExceptionModal: ModeInteractionEnum;
}>({
  selectedId: null,
  isShowExceptionModal: false,
  isShowDeleteConfirm: false,
  isDeleting: false,
  modeExceptionModal: ModeInteractionEnum.create
});

const disabledAction = computed(() => {
  return state.selectedId === null || state.isDeleting;
});

/**
 * Повторно загружает текущую страницу исключений после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateTable.isLoading = true;

  try {
    // Повторяем запрос для текущего типа сущности и страницы.
    await fetchExceptions();
  } finally {
    // Снимаем skeleton независимо от результата повторного запроса.
    stateTable.isLoading = false;
  }
};

const selectedExceptionLabel = computed(() => {
  // Ищем выбранное исключение в текущих строках таблицы.
  const selectedException = stateTable.items.find(
    item => item.id === state.selectedId
  );

  // Возвращаем значение выбранной строки для текста подтверждения.
  return selectedException?.value ?? '';
});

const titleLabel = computed(() => {
  switch (props.type) {
    case IzdType.cbed:
      return 'Сборки';

    case IzdType.detal:
      return 'Детали';

    case IzdType.product:
      return 'Изделия';

    default:
      return 'Материалы';
  }
});

/**
 * Закрывает модальные окна блока исключений.
 * @returns {void}
 */
const unmountCloseModal = (): void => {
  // Скрываем модальное окно создания или редактирования.
  state.isShowExceptionModal = false;

  // Скрываем модальное окно подтверждения.
  state.isShowDeleteConfirm = false;
};

/**
 * Обновляет выбранный id исключения из таблицы.
 * @param {number | null} id id выбранного исключения или null
 * @returns {void}
 */
const handleSelectException = (id: number | null): void => {
  // Сохраняем выбранный id для кнопок действий и режима редактирования.
  state.selectedId = id;
};

/**
 * Открывает модальное окно создания исключения.
 * @returns {void}
 */
const handleClickCreateExecution = (): void => {
  // Программный вызов не должен открывать форму без права создания.
  if (!permissionsStore.canRequirement(SETTINGS_EXCLUSIONS_PERMISSIONS.create))
    return;

  // Переключаем модальное окно в режим создания.
  state.modeExceptionModal = ModeInteractionEnum.create;

  // Открываем модальное окно.
  state.isShowExceptionModal = true;
};

/**
 * Открывает модальное окно редактирования выбранного исключения.
 * @returns {void}
 */
const handleClickEditException = (): void => {
  // Программный вызов не должен открывать форму без права изменения.
  if (!permissionsStore.canRequirement(SETTINGS_EXCLUSIONS_PERMISSIONS.update))
    return;

  // Не открываем редактирование без выбранной строки.
  if (state.selectedId === null) return;

  // Переключаем модальное окно в режим редактирования.
  state.modeExceptionModal = ModeInteractionEnum.edit;

  // Открываем модальное окно.
  state.isShowExceptionModal = true;
};

/**
 * Открывает модальное окно подтверждения удаления выбранного исключения.
 * @returns {void}
 */
const handleClickDeleteException = (): void => {
  // Программный вызов не должен открывать подтверждение без права архивации.
  if (!permissionsStore.canRequirement(SETTINGS_EXCLUSIONS_PERMISSIONS.archive))
    return;

  // Не открываем подтверждение без выбранной строки.
  if (state.selectedId === null) return;

  // Показываем модальное окно подтверждения удаления.
  state.isShowDeleteConfirm = true;
};

/**
 * Локально применяет сохраненное исключение к таблице без перезагрузки.
 * @param {ModelExclusion} item сохраненное исключение
 * @returns {void}
 */
const handleSaveException = (item: ModelExclusion): void => {
  // Обновляем существующую строку или добавляем новую в конец списка.
  upsertExceptionItem(item, state.modeExceptionModal);

  // Закрываем модальное окно после успешного сохранения.
  unmountCloseModal();
};

/**
 * Удаляет выбранное исключение после подтверждения пользователя.
 * @returns {Promise<void>} Promise завершения удаления исключения
 */
const handleConfirmDeleteException = async (): Promise<void> => {
  // Повторно проверяем право непосредственно перед изменяющим API-запросом.
  if (!permissionsStore.canRequirement(SETTINGS_EXCLUSIONS_PERMISSIONS.archive))
    return;

  // Не отправляем запрос без выбранного исключения.
  if (state.selectedId === null) return;

  // Сохраняем id до очистки выбора.
  const deletedId = state.selectedId;

  // Включаем флаг удаления для блокировки кнопок действий.
  state.isDeleting = true;

  try {
    // Отправляем запрос удаления исключения.
    await fetchDeleteException(deletedId);

    // Удаляем строку из текущего списка таблицы.
    removeExceptionItem(deletedId);

    // Очищаем выбранный id после успешного удаления.
    state.selectedId = null;

    // Показываем успешный статус операции.
    showMessage('', 'Исключение удалено', 's');
  } catch (error) {
    if (isConflictError(error)) {
      const entityWords: Record<
        Exclude<IzdType, IzdType.material>,
        [string, string]
      > = {
        [IzdType.detal]: ['деталях', 'детали'],
        [IzdType.cbed]: ['сборках', 'сборки'],
        [IzdType.product]: ['продуктах', 'продукты']
      };
      showMessage(
        '',
        `Нельзя удалить исключение т.к оно уже используется в ${entityWords[props.type][0]}. Сначала удалите или измените ${entityWords[props.type][1]}`,
        'w'
      );

      return;
    }

    // Показываем сообщение API-ошибки, если ошибка пришла от клиента.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      return;
    }

    // Пробрасываем неизвестную ошибку выше.
    throw error;
  } finally {
    // Выключаем флаг удаления после завершения запроса.
    state.isDeleting = false;

    // Закрываем модальное окно подтверждения.
    unmountCloseModal();
  }
};

onMounted(async () => {
  try {
    // Включаем состояние первичной загрузки таблицы.
    stateTable.isLoading = true;

    // Загружаем первую страницу исключений.
    await fetchExceptions();
  } catch (error) {
    // Показываем сообщение API-ошибки, если ошибка пришла от клиента.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Пробрасываем неизвестную ошибку выше.
    throw error;
  } finally {
    // Выключаем состояние первичной загрузки таблицы.
    stateTable.isLoading = false;
  }
});

onUnmounted(() => {
  // Очищаем состояние таблицы при размонтировании блока.
  clearData();
});
</script>

<style scoped>
.exception-body {
  display: flex;
  flex-direction: column;
  gap: 15px;

  padding: 15px;

  background-color: var(--surface-overlay);

  border-radius: 5px;
}
.exception-body__title {
  color: var(--text-primary);
  font-size: 18px;
}

.exception-body__table {
  max-height: calc(100dvh - 290px);
}

.exception-body__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
