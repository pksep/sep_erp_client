<template>
  <section class="specification">
    <h3 class="specification__heading">Спецификация</h3>
    <div class="specification__btns">
      <YButton type="outline" @click="openModalComplect">
        Полная спецификация
      </YButton>
      <YButton>
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Добавить
      </YButton>
    </div>
    <TableSpecification
      :list-cbed="props.listCbed"
      :list-detal="props.listDetal"
      :list-pok-det="props.listPokDet"
      :material-list="props.materialList"
      type-izd="cbed"
    />
  </section>
  <div>
    <ModalCbed
      :id="state.parametrsCbed.id"
      :key="state.parametrsCbed.key"
      v-if="state.parametrsCbed.id"
    />
    <ModalDetal
      :key="state.parametrsDetal.key"
      v-if="state.parametrsDetal.id"
      :id="state.parametrsDetal.id"
    />
    <ModalMaterialInformation
      :key="state.parametrsMaterial.key"
      v-if="state.parametrsMaterial.id"
      :id="state.parametrsMaterial.id"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="props.parametrsDetal.key"
      :parametrs="{ type: props.typeIzd, obj: props.izd }"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { ITableSpecificationProps } from '@/components/CbEd/interfaces/interfaces';
import TableSpecification from '@/components/CbEd/TableSpecification';

const props = withDefaults(defineProps<ITableSpecificationProps>(), {
  listDetal: () => [],
  listCbed: () => [],
  materialList: () => [],
  listPokDet: () => []
});

const state = reactive({
  parametrsCbed: {
    id: null,
    key: random(1, 999)
  },
  parametrsDetal: {
    id: null,
    key: random(1,999)
  },
  parametrsMaterial: {
    id: null,
    key: random(1,999)
  },
  show_complect_modal: false,
  key_complect_modal: random(1, 999)
});

const openModalComplect = () => {
  state.showComplectModal = props.showComplectModal;
  state.keyComplectModal = random(1, 999);
};

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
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
  grid-template-columns: 1fr 0.1fr;
  gap: 10px;
}
</style>
