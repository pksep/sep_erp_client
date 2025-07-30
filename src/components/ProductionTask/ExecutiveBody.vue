<template>
  <div class="executive-body">
    <div class="executive-body__title">
      Прозводственное задание {{ numberTask }}
    </div>

    <div class="executive-body__info">
      <div class="executive-body__column">
        <div v-if="executer" class="executive-body__label">
          <div class="executive-body__label-name">Сотрудник:</div>

          <div class="executive-body__employee">
            {{ executer }}
          </div>
        </div>

        <div class="executive-body__label">
          <div class="executive-body__label-name">Дата выполнения:</div>

          <YCalendar
            class="executive-body__calendar"
            disabled
            :set-date="state.dateExecution"
          />
        </div>
      </div>

      <YTextarea
        class="executive-body__description minor"
        v-model="state.description"
        readonly
      />
    </div>

    <div class="executive-body__table-wrapper">
      <ExecutiveTable :items="tasks" class="executive-body__table" />
    </div>
  </div>
</template>

<script setup lang="ts">
import ExecutiveTable from '@/components/ProductionTask/ExecutiveTable.vue';
import { IExecutiveBodyProps } from '@/components/ProductionTask/interface';
import { reactive } from 'vue';

defineOptions({
  name: 'ExecutiveBody'
});

const props = defineProps<IExecutiveBodyProps>();

const state = reactive<{
  description: string;
  dateExecution: Date | null;
}>({
  description: props.descripiton || '',
  dateExecution: props.dateExecution || null
});
</script>

<style scoped>
.executive-body {
  padding: 15px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  background-color: var(--white);
  border-radius: 10px;
}
.executive-body__title {
  color: var(--black3);
  font-size: 18px;
  font-weight: 700;
}

.executive-body__info {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.executive-body__column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.executive-body__label {
  display: flex;
  align-items: center;
  gap: 10px;

  font-size: 18px;
}

.executive-body__label-name {
}

.executive-body__employee {
  color: var(--blue1);
  font-weight: 700;
}

:deep(.executive-body__calendar button button) {
  display: none;
  padding: 0;
  min-height: auto;
}

.executive-body__description {
  max-width: 490px;
  width: 100%;
}

:deep(fieldset.input-yui-kit.executive-body__description textarea) {
  height: 86px;
}

.executive-body__table-wrapper {
  padding: 10px;
  border-radius: 10px;
  background-color: var(--blue15);
}

.executive-body__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.executive-body__table {
}
</style>
