<template>
  <div :data-testid="props.dataTestid">
    <div :data-testid="`${props.dataTestid}-Block`">
      <h3
        :data-testid="`${props.dataTestid}-Header-Editor`"
        v-if="props.inEditor"
        class="in-editor"
      >
        Комплектация
      </h3>
      <h3 :data-testid="`${props.dataTestid}-Header-Order`" v-else>
        Комплектация заказа {{ props.selectProduct?.articl }}
      </h3>
      <YButton
        :data-testid="`${props.dataTestid}-Button-Full`"
        class="specification__btns-full"
        size="small"
        type="outline"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <div :data-testid="`${props.dataTestid}-Table-Container`" id="table">
        <TableSpecification
          :data-testid="`${props.dataTestid}-Table-Spec`"
          ref="refTableSpecification"
          :table-specification="state.tableSpecification"
          :type="ActionEntityTypes.cbed"
        />
      </div>
      <YButton
        :data-testid="`${props.dataTestid}-Print-Button`"
        class="print-btn small"
        @click="printComplit"
        v-if="!props.inEditor"
      >
        <template #left-icon>
          <YIcon
            :data-testid="`${props.dataTestid}-Printer-Icon`"
            width="16"
            height="16"
            name="printer"
          />
        </template>
        Печать
      </YButton>
    </div>
  </div>
  <ModalComplect
    :data-testid="`${props.dataTestid}-Modal-Complect`"
    v-if="state.showComplectModal"
    :type="ActionEntityTypes.product"
    :id="props.selectProduct?.id"
    @unmount="state.showComplectModal = false"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import print from 'print-js';
import { useProductStore } from '@/stores/product';

const authStore = useAuthStore();
const productStore = useProductStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {
  dataTestid: 'ShipmensComplect',
  inEditor: false
});

const state = reactive({
  openModal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  tableSpecification: [
    {
      entities: [],
      title: 'Сборочная единица (Тип Сб)'
    },
    {
      entities: [],
      title: 'Детали (Тип Д)'
    },
    {
      entities: [],
      title: 'Стандартные или покупные детали (Тип ПД)'
    },
    {
      entities: [],
      title: 'Расходные материалы (Тип РМ)'
    }
  ],
  showComplectModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  loader: false
});

watch(
  () => props.kol,
  async () => {
    await updateData();
  }
);

const updateData = async () => {
  state.loader = true;

  if (!props.selectProduct?.id) return;
  const res = await productStore.getAllProductByIdLight(props.selectProduct.id);
  if (!res) {
    closeModal();
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: [],
        detal: [],
        pokDet: [],
        material: []
      },
      kol: props.kol
    });
    return;
  }

  if (props.selectProduct?.id) {
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: props.selectProduct.listCbed,
        detal: props.selectProduct.listDetal,
        pokDet: props.selectProduct.listPokDet,
        material: props.selectProduct.materialList
      },
      kol: props.kol
    });
  }

  state.loader = false;
  state.openModal = true;
};

const printComplit = () => {
  print({
    printable: 'table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Комплектация заказа ${props.selectProduct?.articl}`,
    font_size: '10pt'
  });
};

const openModalComplect = (): void => {
  state.showComplectModal = true;
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

watch(
  () => props.selectProduct?.id,
  async () => {
    await updateData();
  }
);

onMounted(async () => {
  updateData();
});
</script>

<style scoped>
h3 {
  font-weight: 700;
  font-size: 20px;
  line-height: 24.2px;
  margin: 0;

  &.in-editor {
    font-weight: 400;
    font-size: 18px;
    line-height: 21.78px;
    color: #181818;
  }
}

.specification__btns-full {
  width: 100%;
  margin-block: 15px;
  justify-content: center;
}

.print-btn {
  margin-left: auto;
  margin-top: 10px;
  padding-block: 5px;
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
