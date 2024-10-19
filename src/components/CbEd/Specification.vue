<template>
  <section class="specification">
    <h3 class="specification__heading">Спецификация</h3>
    <div class="specification__btns">
      <YButton
        v-if="props.izd"
        class="specification__btns-full"
        type="outline"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <YButton class="specification__btns-adding">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Добавить
      </YButton>
    </div>
    <TableSpecification
      :tableSpecification="props.tableSpecification"
      type-izd="props.typeIzd"
    />
  </section>
</template>

<script setup lang="ts">
import { ITableSpecificationProps } from '@/components/CbEd/interfaces/interfaces';
import TableSpecification from '@/components/CbEd/TableSpecification';

const props = withDefaults(defineProps<ITableSpecificationProps>(), {
  tableSpecification: () => []
});
</script>

<style scoped>
.specification {
  display: grid;
  justify-content: start;
  border-radius: 5px;
  background: var(--white);
  padding-left: 15px;
  gap: 15px;
}

.specification__heading {
  font-size: 18px;
  margin: 15px 0 0;
}

.specification__btns {
  display: grid;
  &:has(.specification__btns-full) {
    grid-template-columns: 1fr 0.1fr;
  }
  grid-template-columns: 0.1fr;
  gap: 10px;
}
</style>
