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
    />

    <div class="exception-body__buttons" :data-testid="`${dataTestid}-Buttons`">
      <YButton
        class="exception-body__button"
        :data-testid="`${dataTestid}-Buttons-Create`"
      >
        Создать
      </YButton>

      <YButton
        class="exception-body__button"
        :data-testid="`${dataTestid}-Buttons-Edit`"
      >
        Редактировать
      </YButton>

      <YButton
        class="exception-body__button"
        :data-testid="`${dataTestid}-Buttons-Delete`"
      >
        Удалить
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import ExceptionTable from '@/components/Exception/ExceptionTable.vue';
import {
  IExceptionBodyProps,
  IExceptionItem
} from '@/components/Exception/interface';
import { IzdType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'ExceptionBody'
});

const props = withDefaults(defineProps<IExceptionBodyProps>(), {
  dataTestid: 'ExceptionBody'
});

const state = reactive<{
  items: IExceptionItem[];
}>({
  items: []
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
</script>

<style scoped>
.exception-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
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
