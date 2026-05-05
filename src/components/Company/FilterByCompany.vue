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
      />
    </template>

    <template #options>
      <YTableSimple
        v-if="state.entity.companies.length"
        class="parent-filter__table"
        data-testid="FilterByCompany-Table"
      >
        <template #head>
          <YHeadTableRowNew>
            <YTableTh data-testid="FilterByCompany-Table-Head-Name">
              Наименование
            </YTableTh>

            <YTableTh
              class="parent-filter__th-remove"
              data-testid="FilterByCompany-Table-Head-Remove"
            />
          </YHeadTableRowNew>
        </template>

        <template #body>
          <YTableRowNew
            v-for="(item, i) in state.entity.companies"
            :key="item.id"
            data-testid="FilterByCompany-Table-Row-Item"
          >
            <YTableTd class="parent-filter__td">
              {{ item.name }}
            </YTableTd>

            <YTableTd class="parent-filter__td">
              <YButton
                class="remove-button"
                data-testid="FilterByCompany-Table-Button-Remove"
                size="little"
                type="ghost"
                @click="deleteCompany(i)"
              >
                <YIcon height="24" name="delete-small" width="24" />
              </YButton>
            </YTableTd>
          </YTableRowNew>
        </template>
      </YTableSimple>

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
import { computed, reactive } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import ModalListCompany from './ModalListCompany.vue';

const hasSelectedItems = computed(() => {
  return state.entity.companies.length > 0;
});

const emits = defineEmits(['unmount']);

const state = reactive({
  isFilterByCompanyOpened: false,
  showDialog: false,
  showModal: false,
  entity: {
    companies: []
  }
});

const removeAllItems = (): void => {
  state.entity.companies = [];
  emits('unmount', state.entity.companies);
};

const setCompany = (res: any): void => {
  state.entity.companies = res;
  emits('unmount', state.entity.companies);
  state.showDialog = false;
};

const deleteCompany = (index: number): void => {
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);
  emits('unmount', state.entity.companies);
};

const props = withDefaults(defineProps<IFilterProps>(), {});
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
  color: var(--error-color);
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
  color: var(--primary-color);
  font-weight: bold;
  text-align: center;
}

.parent-filter__td {
  overflow: hidden;
  overflow-wrap: break-word;
}

.remove-button {
  padding: 1px;
  margin-left: -7px;
}

.remove-button :deep(.icon-yui-kit) {
  color: var(--color, var(--error-color));
}
</style>
