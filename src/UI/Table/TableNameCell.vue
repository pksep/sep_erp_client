<template>
  <div
    class="table-name-cell"
    :class="{ 'table-name-cell_with-footer': $slots.footer }"
    :date-testid="`${dataTestid}`"
  >
    <div
      v-if="$slots['icons'] || isOrderedByStockOrder"
      class="table-name-cell__states"
    >
      <slot name="icons"></slot>

      <StorageIcon v-if="isOrderedByStockOrder" @click.stop />
    </div>

    <div
      class="table-name-cell__wrapper"
      :date-testid="`${dataTestid}-Wrapper`"
    >
      <div
        class="table-name-cell__wrapper-name"
        :class="nameClass"
        :data-testid="`${dataTestid}-Wrapper-Name`"
      >
        <slot></slot>
      </div>

      <div
        class="table-name-cell__states"
        :data-testid="`${dataTestid}-Wrapper-States`"
      >
        <AlertTriangle
          v-if="attention"
          :data-testid="`${dataTestid}-Wrapper-States-Attention`"
          :text="description"
          @click.stop
        />

        <DiscontinuedIcon
          v-if="discontinued"
          :data-testid="`${dataTestid}-Wrapper-States-Discontinued`"
          @click.stop
        />
      </div>
    </div>

    <div
      v-if="$slots.footer"
      class="table-name-cell__footer"
      :data-testid="`${dataTestid}-Footer`"
    >
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import StorageIcon from '@/UI/Icons/StorageIcon.vue';
import { ITableItemState } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { computed } from 'vue';

defineOptions({
  name: 'TableNameCell'
});
const props = withDefaults(defineProps<IDataTestidProp & ITableItemState>(), {
  dataTestid: 'TableNameCell',
  isLink: true
});

const nameClass = computed(() => [
  {
    link: props.isLink
  }
]);
</script>

<style scoped>
.table-name-cell {
  
  display: flex;
  flex-direction: column;
  gap: 2px;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  padding: var(--table-name-cell-padding-y, 0px)
    var(--table-name-cell-padding-x, 0px);
}

.table-name-cell_with-footer {
  padding-bottom: calc(
    var(--table-name-cell-padding-y, 0px) +
      var(--table-name-cell-footer-reserve, 0px)
  );
}

.table-name-cell__wrapper {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 5px;
  justify-content: space-between;
  align-items: center;
}

.table-name-cell__wrapper-name {
  display: flex;
  align-items: center;
  min-width: 0;
  flex-shrink: 1;
}

.table-name-cell__states {
  display: flex;
  flex-shrink: 0;
}

.table-name-cell__footer {
  position: absolute;
  right: var(--table-name-cell-padding-x, 0px);
  bottom: var(--table-name-cell-padding-y, 0px);
  left: var(--table-name-cell-padding-x, 0px);
  width: auto;
  flex-shrink: 0;
  padding: 5px;
}
</style>
