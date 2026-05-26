<template>
  <YTableTh class="table-th-sort" :data-testid>
    <div class="table-th-sort__container">
      <div class="table-th-sort__content">
        <slot></slot>
      </div>

      <template v-if="sortAsc === true">
        <YIcon
          class="table-th-sort__icon"
          height="16"
          name="asc"
          width="16"
          @click="handleClickSort"
        />
      </template>

      <template v-else-if="sortAsc === false">
        <YIcon
          class="table-th-sort__icon"
          height="16"
          name="desc"
          width="16"
          @click="handleClickSort"
        />
      </template>

      <template v-else-if="sortAsc === undefined">
        <YIcon
          class="table-th-sort__icon"
          height="16"
          name="reset"
          width="16"
          @click="handleClickSort"
        />
      </template>
    </div>
  </YTableTh>
</template>

<script setup lang="ts">
import { IDataTestidProp } from '@/utils/types/types';

defineOptions({
  name: 'TableThSort'
});

defineProps<IDataTestidProp>();

const sortAsc = defineModel<boolean | undefined>({
  default: undefined
});

const handleClickSort = (): void => {
  if (sortAsc.value === undefined) {
    sortAsc.value = true;
  } else if (sortAsc.value === true) {
    sortAsc.value = false;
  } else if (sortAsc.value === false) {
    sortAsc.value = undefined;
  }
};
</script>

<style scoped></style>
