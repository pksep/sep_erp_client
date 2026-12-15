<template>
  <div
    :class="`archive-table archive-table__${props.data?.type}`"
    :data-testid="`${props.dataTestid}`"
  >
    <div
      class="archive-table__data-items"
      data-tour-id="ArchiveTable-Count"
      :data-testid="`${props.dataTestid}-Count`"
    >
      <span> Кол-во: </span>
      <span class="data-items__count">
        {{ props.totalCount ?? state.count }}
      </span>
    </div>
    <div
      class="archive-table__table uni-table__wrapper"
      :column-count="state.header.length"
      :data-testid="`${props.dataTestid}-Wrapper`"
    >
      <YTable
        class="uni-table__table"
        :data-testid="`${props.dataTestid}-Table`"
        :is-error="props.isErrorFetch"
        @error-handler="unmountRefreshTable"
        @unmount-scroll="unmountScroll"
      >
        <template #head>
          <YHeadTableRow
            class="uni-table__head-row"
            :data-testid="`${props.dataTestid}-TableRow`"
          >
            <YTableTh
              v-for="item of state.header"
              :key="item.label"
              :class="`uni-table__th uni-table__${item.label}`"
              :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
              :data-tour-id="`ArchiveTable-${toPascalCase(item.label)}`"
            >
              {{ $tt(`archiveTable.${item.label}`) }}
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="state.searchString"
            class="large-table__search"
            data-tour-id="ArchiveTable-Search"
            show-history
            :placeholder="props.data?.placeholder"
            @enter="unmountSearch"
          />
        </template>

        <template #body>
          <template v-if="props.isLoading">
            <YTableRow
              v-for="row in SKELETON_ROWS_COUNT"
              :key="row"
              class="uni-table__row"
              :data-testid="`${props.dataTestid}-SkeletonRow-${row}`"
            >
              <YTableTd
                v-for="column in skeletonColumnsCount"
                :key="column"
                class="uni-table__td"
                :data-testid="`${props.dataTestid}-SkeletonRow-${row}-Cell-${column}`"
              >
                <YSkeleton class="uni-table__skeleton" />
              </YTableTd>
            </YTableRow>
          </template>

          <template v-else>
            <YTableRow
              v-for="(item, inx) in state.body"
              :key="item.id ?? inx"
              :class="[
                'uni-table__row',
                {
                  'archive-table__row_selected': item.id === state.selectedId
                }
              ]"
              :data-table-page-row="item.id"
              :data-testid="`${props.dataTestid}-TableRow-${inx}`"
              @click="handleClickRow(item)"
            >
              <YTableTd
                v-for="entity of state.header"
                :key="entity.label"
                :class="['uni-table__td', `uni-table__${entity.label}`]"
                :data-testid="`${props.dataTestid}-TableCell-${entity.label}`"
              >
                <template v-if="entity.label === 'name'">
                  <TableNameCell
                    v-permission-disabled="
                      getCatalogEntityViewPermission(props.data?.type)
                    "
                    :data-testid="`${props.dataTestid}-TableCell-${entity.label}-TableNameCell`"
                    :is-link="isLinkCell(entity.label)"
                    @click.stop="handleClickNameCell(item)"
                  >
                    <div class="uni-table__name-cell">
                      <span>
                        {{ item[entity.label] }}
                      </span>

                      <div
                        v-if="getItemAliases(item).length"
                        class="uni-table__aliases"
                      >
                        <span
                          v-for="materialAlias in getItemAliases(item)"
                          :key="materialAlias.id"
                          class="uni-table__alias-badge"
                        >
                          {{ materialAlias.alias }}
                        </span>
                      </div>
                    </div>
                  </TableNameCell>
                </template>

                <template v-else-if="entity.label === 'number'">
                  {{ (props.rowOffset ?? 0) + inx + 1 }}
                </template>

                <template v-else>
                  {{ item[entity.label] }}
                </template>
              </YTableTd>
            </YTableRow>
          </template>
        </template>
      </YTable>
    </div>
    <Teleport to="body">
      <template v-if="props.data?.type === ActionEntityTypes.detal">
        <ModalDetal
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.product">
        <ModalProduct
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalProduct`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.cbed">
        <ModalCbed
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalCbed`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.material">
        <ModalMaterialInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalMaterial`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.equipment">
        <ModalEquipmentInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalEquipment`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.inventary">
        <ModalInventaryInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalInventary`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.document">
        <ModalOpenFile
          :data-testid="`${props.dataTestid}-ModalOpenFile`"
          :open="state.open"
          :parametrs="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
    </Teleport>
  </div>
</template>

<script setup lang="ts" generic="T">
import {
  onUnmounted,
  watch,
  onMounted,
  defineAsyncComponent,
  computed,
  type ComputedRef
} from 'vue';
import { useArchiveTable } from './extenstions/use-archive-folder';

import type {
  IArchiveTableProps,
  IArchiveTableEmits,
  TableBodyItem
} from './interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { getAliases } from '@/utils/helpers/alias.utils';
import { toPascalCase } from '@/utils';
import type { AliasItem } from '@/utils/helpers/alias.utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalEquipmentInformation = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);
const ModalInventaryInformation = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);

const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {
  dataTestid: `TableArchive`,
  isErrorFetch: false,
  isLoading: false
});

const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const { state, closeModal, processTableData, openModal } = useArchiveTable({
  filters: {
    searchString: props.searchValue
  }
});

const emits = defineEmits<IArchiveTableEmits>();

const SKELETON_ROWS_COUNT = 25;

const typesWithShortInformation = new Set<ActionEntityTypes>([
  ActionEntityTypes.product,
  ActionEntityTypes.cbed,
  ActionEntityTypes.detal,
  ActionEntityTypes.material
]);

/**
 * Возвращает список колонок, которые открывают карточку архивной сущности.
 */
const linkCellLabels: ComputedRef<string[]> = computed<string[]>(() => {
  // Для остальных архивных категорий кликабельная карточка не предусмотрена.
  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {
    return [];
  }

  // В текущей таблице карточку открывает только колонка с названием.
  return ['name'];
});

/**
 * Возвращает количество колонок для строк загрузки.
 */
const skeletonColumnsCount: ComputedRef<number> = computed<number>(() => {
  // Skeleton должен сохранять ширину текущей таблицы даже до прихода данных.
  return Math.max(state.header?.length || 0, 1);
});

/**
 * Определяет, должна ли ячейка визуально выглядеть ссылкой.
 */
const isLinkCell = (label: string): boolean => {
  // Кликабельные колонки зависят от выбранного типа архива.
  return linkCellLabels.value.includes(label);
};

/**
 * Возвращает alias-ы материала, совпадающие с текущей строкой поиска.
 */
const getItemAliases = (item: TableBodyItem): AliasItem[] => {
  // Alias-ы отображаются только в архиве материалов.
  if (props.data?.type !== ActionEntityTypes.material) return [];

  // Без поисковой строки показывать дополнительные alias-ы не нужно.
  const normalizedSearch = state.searchString.trim().toLowerCase();
  if (!normalizedSearch) return [];

  // Берём нормализованные alias-ы из существующего общего helper-а.
  return getAliases(item as { aliases?: unknown }).filter(
    (materialAlias: AliasItem): boolean =>
      materialAlias.alias.toLowerCase().includes(normalizedSearch)
  );
};

/**
 * Очищает локальные параметры открытой модалки.
 */
const clearState = (): void => {
  // Сбрасываем выбранную сущность.
  state.parameter = null;

  // Снимаем выделение строки вместе с очисткой табличных данных.
  state.selectedId = null;

  // Удаляем старые строки до новой обработки входных данных.
  state.body = [];

  // Удаляем старые заголовки до новой обработки входных данных.
  state.header = [];
};

/**
 * Передаёт событие прокрутки таблицы родительскому экрану архива.
 */
const unmountScroll = (event: Event): void => {
  // Родитель использует scroll для догрузки архивных документов.
  emits('unmount-scroll', event);
};

/**
 * Передаёт новую строку поиска родительскому экрану архива.
 */
const unmountSearch = (str: string): void => {
  // Запрос выполняется в родителе, чтобы сохранить текущий API-контракт.
  emits('unmount-search', str);
};

/**
 * Запрашивает повторную загрузку архива у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос для выбранной категории и текущего поиска.
  emits('unmount-refresh');
};

/**
 * Выбирает строку архива или снимает выбор при повторном клике.
 */
const handleClickRow = (item: TableBodyItem): void => {
  // Выделять можно только строки с числовым идентификатором.
  if (typeof item.id !== 'number') return;

  // Повторный клик по выбранной строке снимает текущее выделение.
  if (state.selectedId === item.id) {
    state.selectedId = null;
    emits('unmount-select', null);

    return;
  }

  // Клик по новой строке переносит выделение на её идентификатор.
  state.selectedId = item.id;
  emits('unmount-select', item.id);
};

/**
 * Открывает модалку карточки по клику на ячейку наименования.
 */
const handleClickNameCell = (item: TableBodyItem): void => {
  // Для типов без карточки клик по наименованию работает как обычный выбор строки.
  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {
    handleClickRow(item);

    return;
  }

  // Модалки каталога открываются только по числовому id.
  if (typeof item?.id !== 'number') {
    return;
  }

  // Если у пользователя нет права просмотра, клик по наименованию только выбирает строку.
  if (!canViewCatalogEntity(props.data.type)) {
    handleClickRow(item);

    return;
  }

  // Передаём id в существующий механизм открытия модалки.
  openModal({ id: item.id });
};

watch(
  () => props.data,
  () => {
    // При смене категории сбрасываем старую таблицу и готовим новые строки.
    clearState();
    processTableData(props.data);
  }
);

watch(
  () => props.searchValue,
  () => {
    // Синхронизируем поле поиска с query-параметром родительской страницы.
    state.searchString = props.searchValue || '';
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  // При уходе со страницы очищаем выбранную сущность и строки архива.
  clearState();
});

onMounted(() => {
  // Перед первым отображением строим строки из уже переданных данных.
  clearState();
  processTableData(props.data);
});
</script>

<style scoped>
.archive-table,
.archive-table__table {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

:deep(.uni-table__table) {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
}

.archive-table__data-items {
  display: flex;
  background-color: var(--surface-overlay);
}
.archive-table__data-items {
  display: flex;
  background-color: var(--table-surface);
  margin-bottom: 10px;
  border-radius: 5px;
  padding: 10px 15px;
  gap: 10px;

  & .data-items__count {
    color: var(--text-primary);
  }

  & span {
    color: var(--text-secondary);
    font-size: 16px;
  }
}

:deep(.uni-table__wrapper) {
  padding: 15px;
  padding-right: 6px;
  border-radius: 5px;
  display: grid;
  align-content: start;
  justify-items: center;
  height: calc(100vh - 325px);
  gap: 15px;
  color: var(--text-primary);
  background-color: var(--surface-overlay);
}

h3.archive-table__title {
  font-size: 16px;
  color: var(--primary-color);
  font-weight: bold;
  margin: 0;
}

:deep(.uni-table__th.table-th) {
  line-height: 100%;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
}

:deep(.uni-table__td) {
  min-height: 40px;
  height: 40px;
}

:deep(.archive-table__row_selected) {
  background-color: var(--table-surface-pressed);
}
</style>
