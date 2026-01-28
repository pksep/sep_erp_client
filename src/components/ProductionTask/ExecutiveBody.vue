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
        v-model="state.description"
        class="executive-body__description minor"
        readonly
      />
    </div>

    <div class="executive-body__table-wrapper">
      <ExecutiveTable
        class="executive-body__table"
        :is-show-extension-time
        :items="tasks"
      />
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

const props = withDefaults(defineProps<IExecutiveBodyProps>(), {
  isShowExtensionTime: false
});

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
  color: var(--text-color);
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
  color: var(--primary-color);
  font-weight: 700;
}

:deep(.executive-body__calendar button button) {
  display: none;
  padding: 0;
  min-height: auto;
}

.executive-body__description {
  max-width: 510px;
  width: 100%;
}

:deep(fieldset.input-yui-kit.executive-body__description textarea) {
  height: 86px;
}

.executive-body__table-wrapper {
  padding: 10px;
  border-radius: 10px;
  background-color: var(--background-light-color);
}

.executive-body__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.executive-body__table {
}
</style>
