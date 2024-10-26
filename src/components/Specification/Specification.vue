<template>
  <section class="specification">
    <h3 class="specification__heading">Спецификация</h3>
    <div class="specification__btns">
      <YButton
        v-if="props.typeIzd"
        class="specification__btns-full"
        type="outline"
      >
        <!-- @click="openModalComplect" -->
        Полная спецификация
      </YButton>
      <YButton
        class="specification__btns-adding"
        @click="state.specificationDialog = true"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Добавить
      </YButton>
    </div>
    <TableSpecification
      ref="refTableSpecification"
      :tableSpecification="props.tableSpecification"
      :type-izd="props.typeIzd"
    />
    <YDialog
      :open="state.specificationDialog"
      class="specification-dialog"
      width="540px"
      height="419px"
      @close="state.specificationDialog = false"
    >
      <div class="specification-dialog__wrapper">
        <template
          v-for="element in specificationDialogElements"
          :key="element.text"
        >
          <YCard class="specification-dialog__card">
            <YIcon
              class="specification-dialog__icon"
              :class="{ assembly: element.icon === 'base-of-assembly-units' }"
              :name="element.icon"
              color="#77A6FF"
            />
            {{ element.text }}
          </YCard>
        </template>
      </div>
    </YDialog>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ITableSpecificationProps } from '@/components/CbEd/interfaces/interfaces';
import TableSpecification from '@/components/CbEd/TableSpecification';

const props = withDefaults(defineProps<ITableSpecificationProps>(), {
  tableSpecification: () => []
});

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false
});

const specificationDialogElements = [
  {
    text: 'Сборочную единицу',
    icon: 'baseOfAssemblyUnits',
    modal: refTableSpecification.value?.cbed()
  },
  {
    text: 'Деталь',
    icon: 'baseDetail',
    modal: refTableSpecification.value?.detal()
  },
  {
    text: 'Cтандартную или покупную деталь',
    icon: 'theDatabaseOfMaterials',
    modal: refTableSpecification.value?.material()
  },
  {
    text: 'Расходный материал',
    icon: 'theDatabaseOfMaterials',
    modal: refTableSpecification.value?.material()
  }
];
</script>

<style scoped>
.specification {
  display: grid;
  justify-content: start;
  border-radius: 5px;
  background: var(--white);
  padding-left: 15px;
  padding-right: 15px;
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

.specification-dialog__wrapper {
  display: grid;
  grid-template-areas:
    '. .'
    '. .';
  gap: 20px;
}

.specification-dialog__card {
  width: 162px;
  height: 140px;
  margin-right: 20px;
}

.specification-dialog__icon {
  width: 40px;
  height: 40px;
  margin-right: 5px;
  &.assembly {
    width: 58px;
  }
}
</style>
