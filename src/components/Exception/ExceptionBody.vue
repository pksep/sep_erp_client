<template>
  <div class="exception-body" :data-testid>
    <div class="exception-body__title" :data-testid="`${dataTestid}-Title`">
      {{ titleLabel }}
    </div>

    <ExceptionTable
      class="exception-body__table"
      :data-testid="`${dataTestid}-Table`"
      :items="state.items"
      :type
      @unmount-scroll="callPagination"
    />

    <div class="exception-body__buttons" :data-testid="`${dataTestid}-Buttons`">
      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Create`"
      >
        Создать
      </YButton>

      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Edit`"
        :disabled="disabledAction"
      >
        Редактировать
      </YButton>

      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Delete`"
        :disabled="disabledAction"
      >
        Удалить
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import useException from '@/api/exception';
import ExceptionTable from '@/components/Exception/ExceptionTable.vue';
import {
  IExceptionBodyProps,
  IExceptionItem
} from '@/components/Exception/interface';
import { showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { isClientError } from '@pksep/reqi';
import { IzdType, ModelExclusion } from '@pksep/zod-shared';
import { computed, onMounted, onUnmounted, reactive } from 'vue';

defineOptions({
  name: 'ExceptionBody'
});

const { fetchExceptionPagination } = useException();

const props = withDefaults(defineProps<IExceptionBodyProps>(), {
  dataTestid: 'ExceptionBody'
});

const state = reactive<{
  items: IExceptionItem[];
  itemsTotalCount: number;
  page: number;
  isLoading: boolean;
  isPagination: boolean;
  selectedId: number | number;
}>({
  items: [],
  page: 0,
  isLoading: false,
  isPagination: false,
  itemsTotalCount: 0,
  selectedId: null
});

const disabledAction = computed(() => {
  return !state.selectedId;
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

const getExceptionItems = (res: ModelExclusion[]): IExceptionItem[] => {
  return res.map(item => ({
    entityType: item.entityType,
    exceptiontype: item.exclusionType,
    id: item.id,
    value: item.exclusion
  }));
};

const fetchExceptions = async (): Promise<void> => {
  const res = await fetchExceptionPagination({
    entityType: props.type,
    page: state.page
  });

  state.items = state.items.concat(getExceptionItems(res.rows));
  state.itemsTotalCount = res.count;
};

const paginationFetch = async (): Promise<void> => {
  try {
    state.isPagination = true;
    state.page = state.page + 1;
    await fetchExceptions();
  } catch {
    state.page--;
  } finally {
    state.isPagination = false;
  }
};

const callPagination = (event: Event): void => {
  if (state.isPagination) return;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.itemsTotalCount,
    itemsLength: state.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const clearData = (): void => {
  state.items = [];
  state.itemsTotalCount = 0;
  state.page = 0;
};

onMounted(() => {
  try {
    state.isLoading = true;
    fetchExceptions();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.isLoading = false;
  }
});

onUnmounted(() => {
  clearData();
});
</script>

<style scoped>
.exception-body {
  display: flex;
  flex-direction: column;
  gap: 15px;

  padding: 15px;

  background-color: var(--white);

  border-radius: 5px;
}
.exception-body__title {
  color: var(--text-color);
  font-size: 18px;
}

.exception-body__table {
}

.exception-body__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.exception-body__button {
}
</style>
