<template>
  <div class="create-production-task">
    <h3
      v-if="!state.inModal"
      class="create-production-task__title"
      data-testid="CreateProductionTask-title"
    >
      Формирование списка сборок/деталей
    </h3>
    <div class="header-block">
      <HeadFilter
        data-testid="CreateProductionTask-HeadFilter"
        :type="state.productionOperationType"
        @unmount="
          (filters, newPage) => emit('unmount-refresh-filter', filters, newPage)
        "
        @unmount-open-order-filter="
          open => emit('unmount-open-order-filter', open)
        "
      />
    </div>
    <div
      class="create-production-task__content"
      data-testid="CreateProductionTask-Content"
      :style="state.openOrderFilter ? { marginLeft: '390px' } : {}"
    >
      <YSwitch
        class="create-production-task__switch"
        :items="['Все', 'Дефициты']"
        @change="({ index }) => emit('handle-switch', { index })"
      />
      <div class="create-production-task__table">
        <CommonTable
          :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
          :items="
            state.items.filter(
              item =>
                !state.selectedPositionPO.some(
                  selectedItem => selectedItem.id === item.id
                )
            )
          "
          :type-working="state.productionOperationType"
          @unmount-change-position="items => emit('unmount-position', items)"
          @scroll="callPagination"
          @search="searchStr => emit('handle-search', searchStr)"
        />
        <MiniLoader
          v-if="state.loader && state.items.length === 0"
          data-testid="CreateProductionTask-ModalLoader"
        />
      </div>
    </div>

    <YButton
      class="create-production-task__button"
      size="small"
      :disabled="!state.items.filter(item => item.isSelected).length"
      @click="emit('handle-add-positions')"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
  </div>
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter.vue';
import {
  IFilterObjectProdTask,
  IDescriptionFilters
} from './interfaces/interface';
import { StockOrderType, EntityTypes } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import MiniLoader from '@/UI/MiniLoader.vue';

const state = defineModel<any>('state', { required: true });

const emit = defineEmits<{
  (e: 'unmount-position', selectedItems: any[]): void;
  (e: 'handle-add-positions'): void;
  (e: 'handle-search', searchStr: string): void;
  (
    e: 'unmount-refresh-filter',
    filters: IFilterObjectProdTask,
    newPage?: number
  ): void;
  (e: 'unmount-open-order-filter', open: boolean): void;
  (e: 'handle-switch', { index }: { index: number }): void;
}>();

const paginationFetch = async () => {
  state.value.loader = true;
  state.value.currentPage++;
  const res = await unmountRefreshFilter(
    state.value.filterObject,
    state.value.currentPage
  );
  state.value.loader = false;
  return res;
};

const callPagination = (event: any) => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allCount,
    itemsLength: state.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};
</script>

<style scoped>
.create-production-task {
  --height: calc(100vh - 170px);
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: var(--height);

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--blue15);
    border-radius: 10px;
    height: calc(var(--height) - 226px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }

    & .create-production-task__content__calendar {
      & :deep(.button-yui-kit) {
        min-height: 24px;
        padding: 5px;
      }
      & :deep(.date-picker-yui-kit__header-btn) {
        padding-left: 10px;
      }
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }
}

.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}

.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(var(--height) - 295px);
}

:deep(.create-production-task__table .table-th) {
  line-height: 18px;
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin: 5px 0 15px;
}
</style>
