<template>
  <YSelectList
    class="filter-by-company"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isFilterByCompanyOpened"
    @change="val => (state.isFilterByCompanyOpened = val)"
  >
    <template #header>
      <p v-if="props.label" data-testid="FilterByCompany-Header-Label">
        {{ props.label }}
      </p>

      <YButton
        v-permission-disabled="{
          resource: 'catalog.companies',
          action: 'view'
        }"
        data-testid="FilterByCompany-Button-Choose"
        size="little"
        type="primary"
        @click="() => (state.showDialog = true)"
      >
        Выбрать компанию
      </YButton>

      <YButton
        data-testid="FilterByCompany-Button-Clear"
        size="little"
        type="outline"
        :disabled="!hasSelectedItems"
        @click.stop="removeAllItems"
      >
        Сбросить
      </YButton>

      <YIcon
        v-if="state.isFilterByCompanyOpened"
        class="parent-filter__close-icon"
        data-testid="FilterByCompany-Icon-Up"
        name="chevron-up"
      />

      <YIcon
        v-else
        class="parent-filter__close-icon"
        data-testid="FilterByCompany-Icon-Down"
        name="chevron-down"
      />

      <ModalListCompany
        :default-companies="state.entity.companies"
        :open="state.showDialog"
        @change="setCompany"
        @unmount="state.showDialog = false"
      />
    </template>

    <template #options>
      <YTable
        v-if="state.entity.companies.length"
        class="parent-filter__table"
        data-testid="FilterByCompany-Table"
      >
        <template #head>
          <YHeadTableRow>
            <YTableTh data-testid="FilterByCompany-Table-Head-Name">
              Наименование
            </YTableTh>

            <YTableTh
              class="parent-filter__th-remove"
              data-testid="FilterByCompany-Table-Head-Remove"
            />
          </YHeadTableRow>
        </template>

        <template #body>
          <YTableRow
            v-for="(item, i) in state.entity.companies"
            :key="item.id"
            data-testid="FilterByCompany-Table-Row-Item"
          >
            <YTableTd class="parent-filter__td">
              {{ item.name }}
            </YTableTd>

            <YTableTd class="parent-filter__td">
              <div class="parent-filter__wrapper">
                <YButton
                  class="remove-button"
                  data-testid="FilterByCompany-Table-Button-Remove"
                  size="little"
                  type="ghost"
                  @click="deleteCompany(i)"
                >
                  <YIcon height="24" name="delete-small" width="24" />
                </YButton>
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>

      <span
        v-else
        class="parent-filter__description"
        data-testid="FilterByCompany-Empty"
      >
        <span class="red">*</span>
        Ничего не выбрано. Нажмите «Выбрать компанию», чтобы добавить.
      </span>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import ModalListCompany from './ModalListCompany.vue';
import useCompany from '@/api/company';
import type { ModelCompany } from '@pksep/zod-shared';

const emits = defineEmits(['unmount']);
const { fetchOneCompany } = useCompany();
let syncRequestId = 0;

interface IFilterByCompanyProps extends IFilterProps {
  initialCompanyIds?: number[];
}

const state = reactive({
  isFilterByCompanyOpened: false,
  showDialog: false,
  showModal: false,
  entity: {
    companies: [] as ModelCompany[]
  }
});

/**
 * Проверяет, выбраны ли компании для фильтра.
 */
const hasSelectedItems = computed((): boolean => {
  // Непустой список компаний означает активный фильтр.
  return state.entity.companies.length > 0;
});

/**
 * Проверяет, совпадает ли текущий выбор с ids из сохраненного фильтра.
 * @param ids Список ids из query.
 */
const isSameCompanyIds = (ids: number[]): boolean => {
  // Сравниваем отсортированные списки, чтобы порядок выбора не создавал лишние загрузки.
  const currentIds = state.entity.companies
    .map(company => company.id)
    .sort((a, b) => a - b);
  const savedIds = [...ids].sort((a, b) => a - b);

  // Разная длина означает, что UI нужно синхронизировать.
  if (currentIds.length !== savedIds.length) return false;

  // Все ids должны совпасть после сортировки.
  return savedIds.every((id, index) => id === currentIds[index]);
};

/**
 * Загружает компании по сохраненным ids.
 * @param ids Список ids компаний.
 */
const loadCompanies = async (ids: number[]): Promise<ModelCompany[]> => {
  // В query хранятся только ids, поэтому для отображения названий нужны объекты.
  const companies = await Promise.allSettled(
    ids.map(id => fetchOneCompany(id))
  );

  // Удаляем пустые ответы, если часть компаний стала недоступна.
  return companies.flatMap(res =>
    res.status === 'fulfilled' && res.value ? [res.value] : []
  );
};

/**
 * Выставляет сохраненные компании в локальное состояние фильтра.
 */
const syncInitialCompanyIds = async (): Promise<void> => {
  // Номер запроса защищает выбранные компании от устаревшего async-ответа.
  const requestId = ++syncRequestId;
  const ids = props.initialCompanyIds || [];

  // Если ids уже совпадают с локальным выбором, повторный запрос не нужен.
  if (isSameCompanyIds(ids)) return;

  // Пустой список из query должен очистить визуальное состояние фильтра.
  if (!ids.length) {
    state.entity.companies = [];
    return;
  }

  // Загружаем компании, чтобы таблица выбранного показывала названия.
  const companies = await loadCompanies(ids);

  // Если после старта загрузки пришел новый sync, старый результат игнорируем.
  if (requestId !== syncRequestId) return;

  // В локальном состоянии нужны объекты компаний, чтобы UI показал названия.
  state.entity.companies = companies;
};

/**
 * Сбрасывает выбранные компании.
 */
const removeAllItems = (): void => {
  // Очищаем локальный список компаний.
  state.entity.companies = [];

  // Родитель применяет очистку и сохраняет query.
  emits('unmount', state.entity.companies);
};

/**
 * Устанавливает выбранные в модальном окне компании.
 * @param res Новый список выбранных компаний.
 */
const setCompany = (res: ModelCompany[]): void => {
  // Модальное окно возвращает полноценные объекты компаний.
  state.entity.companies = res;

  // Родитель сохраняет ids выбранных компаний в query.
  emits('unmount', state.entity.companies);

  // После выбора закрываем модальное окно.
  state.showDialog = false;
};

/**
 * Удаляет одну выбранную компанию из фильтра.
 * @param index Индекс компании в списке выбранного.
 */
const deleteCompany = (index: number): void => {
  // Удаляем компанию по индексу из локального списка.
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);

  // Родитель применяет новый список и обновляет query.
  emits('unmount', state.entity.companies);
};

const props = withDefaults(defineProps<IFilterByCompanyProps>(), {
  initialCompanyIds: () => []
});

watch(
  () => props.initialCompanyIds,
  () => {
    // При открытии страницы и смене route props восстанавливаем визуальное состояние.
    syncInitialCompanyIds();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style scoped>
.filter-by-company {
  width: inherit;
}

.filter-by-company :deep(.select-list-yui-kit__current) {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
  padding: 6px 5px;
}

.filter-by-company :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom: 0;
}

.parent-filter__close-icon {
  margin-left: auto;
  font-size: 16px;
}

.filter-by-company :deep(.select-list-yui-kit__list) {
  border-top: 0;
  border-radius: 0 0 10px 10px;
  margin-top: -1px;
  padding: 5px;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;
}

.parent-filter__description .red {
  color: var(--status-error);
}

.parent-filter__table {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 5px;
  --border-radius: 10px;
  font-size: 12px;
}

.parent-filter__th-remove {
  width: 30px;
}

.parent-filter__sub-header {
  --td-vertical-padding: 2.5px;
  font-size: 12px;
  color: var(--text-brand);
  font-weight: bold;
  text-align: center;
}

.parent-filter__td {
  overflow: hidden;
  overflow-wrap: break-word;
}

.remove-button {
  padding: 1px;
}

.parent-filter__wrapper {
  display: flex;
  justify-content: center;
}

.remove-button :deep(.icon-yui-kit) {
  color: var(--color, var(--status-error));
}
</style>
