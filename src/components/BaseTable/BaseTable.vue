<template>
  <table class="base-table" data-testid="BaseTable">
    <slot name="colgroup"></slot>
    <thead
      ref="thead"
      class="base-table__header"
      data-testid="BaseTable-Header"
    >
      <slot name="head"></slot>
    </thead>
    <tbody class="base-table__body" data-testid="BaseTable-Body">
      <slot name="body" :count-column="state.countColumn"></slot>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import {
  computed,
  ComputedRef,
  onMounted,
  reactive,
  useTemplateRef
} from 'vue';

defineOptions({
  name: 'BaseTable'
});

const refThead = useTemplateRef('thead');
const state = reactive<{ countColumn: ComputedRef<number> }>({
  // Получаем количество столбцов
  countColumn: computed(() => {
    if (refThead.value && refThead.value.children[0]) {
      const tr = refThead.value.children[0];
      // Проверяем что передана строка с столбцами
      if (tr.nodeName === 'TR') return tr.children.length;
    }

    return 0;
  })
});

onMounted(() => {
  console.log(refThead.value);
});
</script>

<style scoped>
.base-table {
  --border-radius: 15px;
  --font-size: 14px;
  --td-font-size: var(--font-size);
  --th-font-size: var(--font-size);
  width: 100%;
  border: none;
  border-radius: 15px;
  border-collapse: separate;
  border-spacing: 0;

  overflow: hidden;
}

.base-table__header {
  border-radius: 15px;
  overflow: hidden;
  background-color: var(--blue9);
}
</style>
