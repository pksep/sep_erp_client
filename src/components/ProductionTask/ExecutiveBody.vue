<template>
  <div class="executive-body" :data-testid>
    <div class="executive-body__title" :data-testid="`${dataTestid}-Title`">
      Прозводственное задание {{ numberTask }}
    </div>

    <div class="executive-body__info" :data-testid="`${dataTestid}-Info`">
      <div
        class="executive-body__column"
        :data-testid="`${dataTestid}-Info-Column`"
      >
        <div
          v-if="executer"
          class="executive-body__label"
          :data-testid="`${dataTestid}-Info-Column-LabelEmployee`"
        >
          <div
            class="executive-body__label-name"
            :data-testid="`${dataTestid}-Info-Column-LabelEmployee-PreName`"
          >
            Сотрудник:
          </div>

          <div
            class="executive-body__employee"
            :data-testid="`${dataTestid}-Info-Column-LabelEmployee-Name`"
          >
            {{ executer }}
          </div>
        </div>

        <div
          class="executive-body__label"
          :data-testid="`${dataTestid}-Info-Column-LabelDate`"
        >
          <div
            class="executive-body__label-name"
            :data-testid="`${dataTestid}-Info-Column-LabelDate-PreName`"
          >
            Дата выполнения:
          </div>

          <YCalendar
            class="executive-body__calendar"
            disabled
            :data-testid="`${dataTestid}-Info-Column-LabelDate-Date`"
            :set-date="state.dateExecution"
          />
        </div>
      </div>

      <YTextarea
        v-model="state.description"
        class="executive-body__description minor"
        readonly
        :data-testid="`${dataTestid}-Info-Description`"
      />
    </div>

    <div
      class="executive-body__table-wrapper"
      :data-testid="`${dataTestid}-TableWrapper`"
    >
      <ExecutiveTable
        class="executive-body__table"
        :data-testid="`${dataTestid}-Table`"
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
  isShowExtensionTime: false,
  dataTestid: 'ExecutiveBody'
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
