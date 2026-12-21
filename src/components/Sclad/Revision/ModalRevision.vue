<template>
  <ModalRight
    v-bind="props"
    class="modal-revision"
    display-close-btn
    :data-tour-id="props.open ? 'ModalRevision-Main' : undefined"
    @unmount-close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('revision.title') }}</template>

    <div v-if="props.open" ref="content" class="modal-revision__content">
      <YSwitch
        :key="state.typeObject"
        class="modal-revision__switch"
        data-testid="ModalRevision-Switch"
        data-tour-id="ModalRevision-Switch"
        :default-value="$tt('revisionEntityTypes', state.typeObject)"
        :disabled="state.isLoading || state.isPaginating || state.isSaving"
        :items="entityTypes.map(type => $tt('revisionEntityTypes', type))"
        @change="({ index }) => changeTypeObject(index)"
      />

      <p class="modal-revision__message">{{ $tt('revision.message') }}</p>

      <div v-if="state.isFetchError" role="alert">
        Не удалось загрузить остатки.
        <YButton size="small" type="outline" @click="loadItems()">
          Повторить
        </YButton>
      </div>

      <TableRevisionPagination
        :key="state.typeObject"
        ref="tableRevision"
        class="modal-revision__table-revision-pagination"
        data-testid="ModalRevision-Table"
        :is-loading="state.isLoading || state.isSaving"
        :is-paginating="state.isPaginating"
        :is-type-changed="true"
        :items="state.items"
        :search-string-placeholder="searchPlaceholder"
        :sync-query="false"
        :title="$tt('revisionEntityTypes', state.typeObject)"
        :total-count="state.totalCount"
        :type-object="state.typeObject"
        @unmount="saveQuantity"
        @unmount-dbl-click="openEntityModal"
        @unmount-scroll="callPagination"
        @unmount-search="searchItems"
      />

      <component
        :is="entityModals[state.typeObject]"
        :id="state.selectedItemId"
        :open="state.selectedItemId !== null"
        @unmount-close="closeEntityModal"
      />
    </div>

    <template #bottom>
      <div class="modal-revision__bottom">
        <YButton
          data-testid="ModalRevision-CloseButton"
          data-tour-id="ModalRevision-CloseButton"
          type="outline"
          @click="closeModal"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, ref, watch } from 'vue';
import { isClientError, isForbiddenError } from '@pksep/reqi';
import {
  RevisionEntityTypes,
  type RevisionUpdateDtoZodType
} from '@pksep/zod-shared';
import useScladApi from '@/api/sclad';
import ModalRight from '@/UI/ModalRight.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { useTour } from '@/extensions/use-tour';
import { isAbortError, showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { $tt } from '@/utils/translate';
import TableRevisionPagination from './TableRevisionPagination.vue';
import { modalRevisionTour } from './modal-revision.tour';
import type {
  IModalRevisionEmits,
  IModalRevisionProps,
  IModalRevisionState
} from './interfaces/modal-revision';

const props = withDefaults(defineProps<IModalRevisionProps>(), {
  width: '1100px',
  dataTestid: 'ModalRevision'
});
const emit = defineEmits<IModalRevisionEmits>();
const { fetchRemainsPagination, putRemains } = useScladApi();
const permissionsStore = usePermissionsStore();
const { canViewCatalogEntity } = useCatalogEntityPermissions();
const { startThisTour } = useTour('modal-revision', modalRevisionTour);
const content = ref<HTMLElement | null>(null);
const tableRevision = ref<InstanceType<typeof TableRevisionPagination> | null>(
  null
);
let loadRequestId = 0;

const entityTypes = [
  RevisionEntityTypes.product,
  RevisionEntityTypes.cbed,
  RevisionEntityTypes.detal,
  RevisionEntityTypes.material,
  RevisionEntityTypes.instrument,
  RevisionEntityTypes.equipment,
  RevisionEntityTypes.inventary
];

const entityModals = {
  [RevisionEntityTypes.product]: defineAsyncComponent(
    () => import('@/components/BaseProduct/ModalProduct.vue')
  ),
  [RevisionEntityTypes.cbed]: defineAsyncComponent(
    () => import('@/components/CbEd/ModalCbed.vue')
  ),
  [RevisionEntityTypes.detal]: defineAsyncComponent(
    () => import('@/components/BaseDetal/ModalDetal.vue')
  ),
  [RevisionEntityTypes.material]: defineAsyncComponent(
    () => import('@/components/Materials/ModalMaterialInformation.vue')
  ),
  [RevisionEntityTypes.instrument]: defineAsyncComponent(
    () => import('@/components/Instrument/ModalInstrumentInformation.vue')
  ),
  [RevisionEntityTypes.equipment]: defineAsyncComponent(
    () => import('@/components/Equipment/ModalInformation.vue')
  ),
  [RevisionEntityTypes.inventary]: defineAsyncComponent(
    () => import('@/components/Inventary/ModalInformation.vue')
  )
};

const state = reactive<IModalRevisionState>({
  typeObject: props.typeObject,
  entityId: null,
  searchString: '',
  page: 0,
  items: [],
  totalCount: 0,
  isLoading: false,
  isPaginating: false,
  isScrolling: false,
  isSaving: false,
  isFetchError: false,
  selectedItemId: null
});

/** Выбирает подсказку поиска по полям текущего типа сущности. */
const searchPlaceholder = computed((): string => {
  // У изделий дополнительно доступен поиск по артикулу.
  if (state.typeObject === RevisionEntityTypes.product) {
    return $tt('revision.table.search');
  }

  // У деталей и СБ есть обозначение; у остальных типов — наименование.
  return $tt(
    [RevisionEntityTypes.cbed, RevisionEntityTypes.detal].includes(
      state.typeObject
    )
      ? 'revision.table.searchNotProduct'
      : 'revision.table.searchMaterial'
  );
});

/** Закрывает окно и исключает применение незавершённой загрузки. */
const closeModal = (): void => {
  // Поздний ответ не должен вернуть данные уже закрытой ревизии.
  loadRequestId += 1;
  emit('unmount-close');
};

/** Загружает остатки через общий API без изменения профильных store. */
const loadItems = async (page = 0): Promise<void> => {
  // Каждый новый поиск или повторное открытие отменяет применение старого ответа.
  const requestId = ++loadRequestId;
  state.isLoading = page === 0;
  state.isPaginating = page > 0;
  state.isFetchError = false;

  try {
    // Первое открытие ограничено позицией, по количеству которой кликнули.
    const result = await fetchRemainsPagination({
      page,
      searchString: state.searchString,
      entityId: state.entityId,
      entityType: state.typeObject
    });
    if (requestId !== loadRequestId || !props.open) return;
    if (!result) {
      state.isFetchError = true;
      return;
    }

    // Сохраняем дополнительные поля ответа и подготавливаем ввод количества.
    const items = result.rows.map(item => ({
      articl: '',
      attention: false,
      ...item,
      modalQuantity: Number(item.quantity)
    }));
    state.items = page === 0 ? items : state.items.concat(items);
    state.totalCount = result.count;
    state.page = page;
  } catch (error) {
    // Отмена и ответы предыдущего открытия не переводят новое окно в ошибку.
    if (requestId !== loadRequestId || isAbortError(error)) return;

    state.isFetchError = true;
    if (isForbiddenError(error)) {
      closeModal();
      return;
    }

    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось загрузить остатки',
      'e'
    );
  } finally {
    // Старый запрос не снимает индикатор более новой загрузки.
    if (requestId === loadRequestId) {
      state.isLoading = false;
      state.isPaginating = false;
    }
  }
};

/** Выполняет локальный поиск по текущему типу, как на странице ревизии. */
const searchItems = async (search: string): Promise<void> => {
  // Новый поиск снимает первоначальный фильтр одной позиции.
  state.entityId = null;
  state.searchString = search;
  state.items = [];
  state.totalCount = 0;
  await loadItems();
};

/** Переключает таблицу на выбранный складской справочник. */
const changeTypeObject = async (index: number): Promise<void> => {
  // Повторный выбор и переключение во время записи не запускают запросов.
  const typeObject = entityTypes[index];
  if (!typeObject || typeObject === state.typeObject || state.isSaving) return;

  state.typeObject = typeObject;
  state.selectedItemId = null;
  await searchItems('');
};

/** Загружает следующую страницу только в пределах локальной таблицы. */
const callPagination = async (event: Event): Promise<void> => {
  // Исключаем параллельные запросы и поиск scroll-контейнера в соседнем окне.
  if (!content.value || state.isLoading || state.isPaginating || state.isSaving)
    return;

  await handleScroll({
    event,
    fetchFunction: (): Promise<void> => loadItems(state.page + 1),
    itemsCount: state.totalCount,
    itemsLength: state.items.length,
    state,
    scrollElement: '.revision__table-pagination',
    doc: content.value
  });
};

/** Сохраняет подтверждённое изменение через штатный сценарий ревизии. */
const saveQuantity = async (data: RevisionUpdateDtoZodType): Promise<void> => {
  // Один диалог подтверждения не должен создать несколько записей ревизии.
  if (state.isSaving) return;
  state.isSaving = true;

  try {
    // Сервер сохраняет историю, движение склада и запускает прежние пересчёты.
    const result = await putRemains(data);
    if (!result) {
      showMessage('', 'Произошла ошибка при изменении количества', 'e');
      return;
    }

    // Родитель обновит комплектацию после закрытия ревизии.
    emit('unmount-update', data);
    tableRevision.value?.closeConfirmModal();
    const item = state.items.find(item => item.id === data.entityId);
    if (item) {
      item.quantity = data.quantity;
      item.modalQuantity = data.quantity;
    }

    showMessage('', 'Количество изменено', 's');
  } catch (error) {
    // Общий перехватчик уже показывает сообщение об отказе в доступе.
    if (isAbortError(error) || isForbiddenError(error)) return;

    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Произошла ошибка при изменении количества',
      'e'
    );
  } finally {
    // После ошибки пользователь может повторить подтверждение.
    state.isSaving = false;
  }
};

/** Открывает существующую карточку позиции по двойному клику. */
const openEntityModal = (item: { id: number }): void => {
  // Сохраняем профильные ограничения доступа к карточкам справочников.
  if (!canViewCatalogEntity(state.typeObject)) return;

  state.selectedItemId = item.id;
};

/** Закрывает карточку позиции, сохраняя открытую таблицу ревизии. */
const closeEntityModal = (): void => {
  // Фильтры и введённые количества таблицы при этом сохраняются.
  state.selectedItemId = null;
};

watch(
  () => [props.open, props.entityId, props.typeObject],
  async (): Promise<void> => {
    // Смена параметров начинает независимый цикл и исключает старые ответы.
    loadRequestId += 1;
    state.selectedItemId = null;
    if (!props.open) return;

    // Раньше эту проверку выполнял guard отдельной страницы ревизии.
    if (!permissionsStore.can('warehouse.revision', 'view')) {
      showMessage('', 'Нет доступа к ревизии на складе', 'w');
      closeModal();
      return;
    }

    state.typeObject = props.typeObject;
    state.entityId = props.entityId || null;
    state.searchString = '';
    state.page = 0;
    state.items = [];
    state.totalCount = 0;
    state.isScrolling = false;
    await loadItems();
  },
  { immediate: true }
);
</script>

<style scoped>
.modal-revision__bottom {
  display: flex;
  justify-content: center;
}

.modal-revision__content {
  display: grid;
  gap: 15px;
}

.modal-revision__switch {
  overflow-x: auto;
}

.modal-revision__switch :deep(.switch-yui-kit-list) {
  gap: 6px;
}

.modal-revision__switch :deep(.switch-yui-kit-item) {
  width: initial;
}

.modal-revision__message {
  margin: 0;
  font-size: 14px;
}

.modal-revision__table-revision-pagination :deep(.revision__table-pagination) {
  height: auto;
  max-height: calc(100vh - 410px);
}
</style>
