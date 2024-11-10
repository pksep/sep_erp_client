<template>
  <div class="specification">
     <h3 class="specification__heading">{{ props.title }}</h3>
    <div class="specification__btns">
      <YButton
        v-if="props.typeIzd"
        class="specification__btns-full"
        size="small"
        type="outline"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <YButton
        class="specification__btns-adding"
        v-if="!props.isShortInformation"
        size="small"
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
      :tableSpecification="state.tableSpecification"
      :type-izd="props.typeIzd"
      @clickFunction="(inx, id) => openFns[inx](id)"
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
    <ModalComplect
      v-if="state.showComplectModal && props.izd"
      :key="state.keyComplectModal"
      :parametrs="{ type: props.typeIzd, obj: props.izd }"
    />
    <ModalCbed
      :id="state.parametrs.cbedId"
      :key="state.parametrs.cbedKey"
      v-if="state.parametrs.cbedId"
    />
    <ModalDetal
      :key="state.parametrs.detalKey"
      v-if="state.parametrs.detalId"
      :id="state.parametrs.detalId"
    />
    <ModalMaterialInformation
      :key="state.parametrs.materialKey"
      v-if="state.parametrs.materialId"
      :id="state.parametrs.materialId"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { ref, reactive, watchEffect, defineAsyncComponent } from 'vue';
import TableSpecification from '@/components/Specification/TableSpecification';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  isShortInformation: false,
  title: 'Спецификация'
});

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false,
  showComplectModal: false,
  tableSpecification: [],
  keyComplectModal: 0,
  parametrs: {
    materialId: null,
    materialKey: random(1, 999),
    detalId: null,
    detalKey: random(1, 999),
    cbedId: null,
    cbedKey: random(1, 999)
  },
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
      clickFn: () => openModalComplect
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
  state.parametrs.materialKey = random(1, 999);
  state.parametrs.materialId = id;
};

const openCbed = id => {
  state.parametrs.cbedKey = random(1, 999);
  state.parametrs.cbedId = id;
};

const openDetal = id => {
  state.parametrs.detalId = id;
  state.parametrs.detalKey = random(1, 999);
};

const openFns = [
  id => openCbed(id),
  id => openDetal(id),
  id => openMaterial(id),
  id => openMaterial(id)
];

watchEffect(() => (state.tableSpecification = props.tableSpecification));
</script>

<style scoped>
.specification {
  --padding-left: 15px;
  --padding-right: 0px;
  --margin: 15px 0 0;
  display: grid;
  justify-content: start;
  border-radius: 5px;
  background: var(--white);
  padding-left: var(--padding-left);
  padding-right: var(--padding-right);
  gap: 15px;
}

.specification__heading {
  font-size: 18px;
  margin: 0;
  margin: var(--margin);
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
