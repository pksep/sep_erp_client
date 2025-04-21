<template>
  <div class="specification" :data-testid="props.dataTestid">
    <h3 class="specification__heading" data-testid="Spectification-Heading">
      {{ props.title }}
    </h3>
    <div class="specification__btns" data-testid="Spectification-Buttons">
      <YButton
        v-if="props.type !== ActionEntityTypes.detal"
        class="specification__btns-full"
        :disabled="props.disabled"
        size="small"
        type="outline"
        data-testid="Spectification-Buttons-openSpecification"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <YButton
        class="specification__btns-adding"
        v-if="!props.isShortInformation"
        size="small"
        @click="handleClickAddButton"
        data-testid="Spectification-Buttons-addingSpecification"
      >
        <YIcon width="16" height="16" name="plus16" />
        Добавить
      </YButton>
    </div>
    <TableSpecification
      ref="refTableSpecification"
      :table-specification="state.tableSpecification"
      :type="props.type"
      :disabled
      :data-testid="`Spectification-TableSpecification-${toPascalCase(props.type)}`"
      @click-function="(inx, id) => openFns[inx](id)"
      @unmount-draggable="unmountDraggable"
    />
    <YDialog
      :open="state.specificationDialog"
      class="specification-dialog"
      data-testid="Spectification-DialogSpecification"
      width="540px"
      height="419px"
      @close="state.specificationDialog = false"
    >
      <div
        class="specification-dialog__wrapper"
        data-testid="Spectification-Dialog-Wrapper"
      >
        <template
          v-for="(element, inx) in state.specificationDialogElements"
          :key="inx"
        >
          <YCard
            class="specification-dialog__card"
            @click="element.clickFn"
            :data-testid="`Spectification-Dialog-Card${element.icon}${inx}`"
          >
            <YIcon
              :class="[
                'specification-dialog__icon',
                {
                  'specification-dialog__icon-standart':
                    element.text === 'Cтандартную или покупную деталь'
                }
              ]"
              :data-testid="`Spectification-Dialog-Card${element.icon}${inx}`"
              :name="element.icon"
              color="#77A6FF"
            />
            <span
              :data-testid="`Spectification-Dialog-Text${element.icon}${inx}`"
              >{{ element.text }}</span
            >
          </YCard>
        </template>
      </div>
    </YDialog>
    <ModalBaseCbed
      v-if="state.show.createCbed"
      :data-testid="`Spectification-ModalBaseCbed${state.parametrs.createCbedKey}`"
      @respons-cbed="responsCbed"
      :get-list-cbed="true"
      :list-cbed="state.listCbed"
      @unmount="state.show.createCbed = false"
    />
    <ModalBaseDetal
      v-if="state.show.createDetal"
      :data-testid="`Spectification-ModalBaseDetal${state.parametrs.createDetalKey}`"
      @unmount-response-detal="responsDetal"
      :get-list-detal="true"
      :list-detal="state.listDetal"
      @unmount="state.show.createDetal = false"
    />
    <ModalBaseMaterial
      v-if="state.show.createMaterial"
      :data-testid="`Spectification-ModalBaseMaterial${state.parametrs.createMaterialKey}`"
      @respons-material="unmountMaterial"
      :instan-material="state.instanMaterial"
      :get-one-material="false"
      :list-material="state.listMaterial"
      @unmount="state.show.createMaterial = false"
    />
    <ModalCbed
      :data-testid="`Spectification-ModalCbed${state.parametrs.cbedId}`"
      v-if="!!state.parametrs.cbedId"
      :id="state.parametrs.cbedId"
      @unmount="state.parametrs.cbedId = null"
    />
    <ModalComplect
      v-if="state.showComplectModal && props.izd"
      :data-testid="`Spectification-ModalCbed${props.izd.id}`"
      :type="props.type"
      :id="props.izd.id"
      @unmount="state.showComplectModal = false"
    />
    <ModalDetal
      :data-testid="`Spectification-ModalDetal${state.parametrs.detalId}`"
      v-if="!!state.parametrs.detalId"
      :id="state.parametrs.detalId"
      @unmount="state.parametrs.detalId = null"
    />
    <ModalMaterialInformation
      :data-testid="`Spectification-ModalMaterialInformation${state.parametrs.materialId}`"
      v-if="!!state.parametrs.materialId"
      :id="state.parametrs.materialId"
      @unmount="state.parametrs.materialId = null"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, ref, watchEffect } from 'vue';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal.vue';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed.vue';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';

import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { toPascalCase } from '@/utils';
import { ISpecificationEmit } from './interfaces/interfaces';
import { specificationItemsType } from '@/extensions/interface/interface';

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  isShortInformation: false,
  title: 'Спецификация',
  dataTestid: 'Specification',
  disabled: false
});

const emits = defineEmits<ISpecificationEmit>();

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false,
  showComplectModal: false,
  tableSpecification: [],
  listDetal: [],
  listCbed: [],
  listPokDet: [],
  listMaterial: [],
  instanMaterial: 0,
  parametrs: {
    materialId: null,
    materialKey: random(1, 999),
    createMaterialKey: random(1, 999),
    detalId: null,
    createDetalKey: random(1, 999),
    detalKey: random(1, 999),
    cbedId: null,
    cbedKey: random(1, 999),
    createCbedKey: random(1, 999)
  },
  show: {
    createDetal: false,
    createCbed: false,
    createMaterial: false
  },
  specificationDialogElements: [
    {
      text: 'Сборочную единицу',
      icon: 'baseOfAssemblyUnits',
      modal: refTableSpecification.value?.cbed(),
      clickFn: () => createCbed()
    },
    {
      text: 'Деталь',
      icon: 'baseDetail',
      modal: refTableSpecification.value?.detal(),
      clickFn: () => createDetal()
    },
    {
      text: 'Cтандартную или покупную деталь',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(2)
    },
    {
      text: 'Расходный материал',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(3)
    }
  ]
});

const createCbed = (): void => {
  state.show.createCbed = true;
  state.parametrs.createCbedKey = random(1, 999);
  state.specificationDialog = false;
};

const createDetal = (): void => {
  state.show.createDetal = true;
  state.parametrs.createDetalKey = random(1, 999);
  state.specificationDialog = false;
};

const createMaterial = (id: number): void => {
  state.instanMaterial = id;
  state.parametrs.createMaterialKey = random(1, 999);
  state.show.createMaterial = true;
  state.specificationDialog = false;
};

const responsCbed = (res): void => {
  state.listCbed = res;
  emits('unmountResponseList', {
    type: ActionEntityTypes.cbed,
    data: res
  });
};

const responsDetal = (detal): void => {
  state.listDetal = detal;
  emits('unmountResponseList', {
    type: ActionEntityTypes.detal,
    data: detal
  });
};

const unmountMaterial = (mat): void => {
  state.listMaterial = mat.map(itm => ({
    ...itm,
    instan: state.instanMaterial
  }));

  emits('unmountResponseList', {
    type: state.instanMaterial === 2 ? 'pokDetal' : ActionEntityTypes.material,
    data: mat
  });
};

const unmountDraggable = (data: specificationItemsType[]): void => {
  emits('unmount-draggable-list', data);
};

const openModalComplect = (): void => {
  state.showComplectModal = true;
};

const openMaterial = (id: number): void => {
  state.parametrs.materialId = id;
  state.parametrs.materialKey = random(1, 999);
};

const openCbed = (id: number): void => {
  state.parametrs.cbedId = id;
  state.parametrs.cbedKey = random(1, 999);
};

const openDetal = (id: number): void => {
  state.parametrs.detalId = id;
};

const handleClickAddButton = (): void => {
  if (props.type === ActionEntityTypes.detal) {
    createMaterial(3);
  } else {
    state.specificationDialog = true;
  }
};

const openFns = [
  (id: number): void => openCbed(id),
  (id: number): void => openDetal(id),
  (id: number): void => openMaterial(id),
  (id: number): void => openMaterial(id)
];

watchEffect(() => {
  if (props.tableSpecification?.length) {
    state.tableSpecification = props.tableSpecification;
    state.listCbed = state.tableSpecification[0]?.entities;
    state.listDetal = state.tableSpecification[1]?.entities;
    state.listMaterial = [
      { entries: state.tableSpecification[2]?.entities, instan: 2 },
      { entries: state.tableSpecification[3]?.entities, instan: 3 }
    ];
  }
});
</script>

<style scoped>
.specification {
  display: grid;
  place-content: start;
  border-radius: 5px;
  background: var(--white);
  justify-content: var(--justify, start);
  padding: var(--padding, 0 15px);
  gap: 15px;
}

.specification__heading {
  font-size: 18px;
  margin: var(--margin, 15px 0 0);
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

.specification__btns-adding {
  width: max-content;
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
  gap: 5px !important;

  & > span {
    width: min-content;
  }
}

.specification-dialog__icon {
  width: 40px;
  height: 40px;
}
</style>
