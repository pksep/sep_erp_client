<template>
  <div class="specification">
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
        v-if="!props.isShortInformation"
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
          v-for="element in state.specificationDialogElements"
          :key="element.text"
        >
          <YCard class="specification-dialog__card" @click="element.clickFn">
            <YIcon
              class="specification-dialog__icon"
              :name="element.icon"
              color="#77A6FF"
            />
            {{ element.text }}
          </YCard>
        </template>
      </div>
    </YDialog>
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { ref, reactive } from 'vue';
import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';
import TableSpecification from '@/components/Specification/TableSpecification';

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  isShortInformation: false
});

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false,
  specificationDialogElements: [
    {
      text: 'Сборочную единицу',
      icon: 'baseOfAssemblyUnits',
      modal: refTableSpecification.value?.cbed(),
      clickFn: id => openCbed(id)
    },
    {
      text: 'Деталь',
      icon: 'baseDetail',
      modal: refTableSpecification.value?.detal(),
      clickFn: id => openDetal(id)
    },
    {
      text: 'Cтандартную или покупную деталь',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => openModalComplect()
    },
    {
      text: 'Расходный материал',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: id => openMaterial(id)
    }
  ]
});

const openModalComplect = () => {
  state.showComplectModal = true;
  state.keyComplectModal = random(1, 999);
};

const openMaterial = id => {
  state.material_key = random(1, 999);
  state.material_id = id;
};

const openCbed = id => {
  state.cbedModalKey = random(1, 999);
  state.parametrsCbed = id;
};

const openDetal = id => {
  state.parametrsDetal = id;
  state.detalModalKey = random(1, 999);
};
</script>

<style scoped>
.specification {
  display: grid;
  justify-content: start;
  border-radius: 5px;
  background: var(--white);
  /*
  padding-left: 15px;
  padding-right: 15px;
  */
  gap: 15px;
}

.specification__heading {
  font-size: 18px;
  margin: 15px 0 0;
}

.specification__btns {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: auto min-content;

  .button-yui-kit {
    text-align: center;
    justify-content: center;
  }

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
