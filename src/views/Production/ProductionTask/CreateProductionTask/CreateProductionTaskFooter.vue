<template>
  <div class="footer" data-testid="CreateProductionTaskFooter-Footer">
    <div>
      <span data-testid="CreateProductionTaskFooter-DateLabel"
        >Дата выполнения ПЗ:
      </span>
      <YCalendar
        @change="changeDatePicter"
        from-today-time
        is-small
        v-model="state.dueDate"
        data-testid="CreateProductionTaskFooter-DatePicter"
      />
    </div>
    <button
      class="btn-small btn-add btn"
      @click="saveEvent"
      data-testid="CreateProductionTaskFooter-SaveButton"
    >
      Создать ПЗ
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';

const emits = defineEmits(['unmountSaveEvent']);
const state = reactive({
  dueDate: new Date()
});

const changeDatePicter = date => (state.dueDate = date);

const saveEvent = () => emits('unmountSaveEvent', state.dueDate);
</script>

<style scoped>
.btn {
  padding: 0;
  margin: 0;
  margin-top: 5px;
}
.footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.footer > div {
  display: flex;
  align-items: center;
}
</style>
