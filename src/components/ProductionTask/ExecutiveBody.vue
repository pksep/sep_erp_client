<template>
  <div class="executive-body">
    <div class="executive-body__title">Прозводственное задание</div>

    <div class="executive-body__info">
      <div class="executive-body__column">
        <div class="executive-body__label">
          <div class="executive-body__label-name">Сотрудник:</div>

          <div class="executive-body__employee">Разнаробочий</div>
        </div>

        <div class="executive-body__label">
          <div class="executive-body__label-name">Дата выполнения:</div>

          <YCalendar class="executive-body__calendar" />
        </div>
      </div>

      <YTextarea class="executive-body__description minor" />
    </div>

    <div class="executive-body__table-wrapper">
      <ExecutiveTable class="executive-body__table" />
    </div>
  </div>
</template>

<script setup lang="ts">
import ExecutiveTable from '@/components/ProductionTask/ExecutiveTable.vue';

defineOptions({
  name: 'ExecutiveBody'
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
}

.executive-body__column {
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

.executive-body__calendar {
}

.executive-body__description {
}

.executive-body__table-wrapper {
}

.executive-body__table {
}
</style>
