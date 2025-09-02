<template>
  <ModalRight
    v-bind="props"
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Набо по родителям </template>

    <template #default>
      <table data-testid="AssemblyKitByParent-Table-ParentKits">
        <thead data-testid="AssemblyKitByParent-Thead-ParentKitsHeader">
          <tr data-testid="AssemblyKitByParent-Thead-TableRow">
            <th
              class="th_black"
              data-testid="AssemblyKitByParent-Col-Designation"
            >
              Обозначение
            </th>
            <th class="th_black" data-testid="AssemblyKitByParent-Col-Name">
              Наименование
            </th>
            <th class="th_black" data-testid="AssemblyKitByParent-Col-InKits">
              В наборах
            </th>
          </tr>
        </thead>
        <tbody data-testid="AssemblyKitByParent-Tbody-ParentKitsBody">
          <tr data-testid="AssemblyKitByParent-Row-ParentKitsRow">
            <td
              class="center"
              data-testid="AssemblyKitByParent-Cell-Designation"
            >
              {{ state.entity?.designation }}
            </td>
            <td class="center" data-testid="AssemblyKitByParent-Cell-Name">
              {{ state.entity?.name }}
            </td>
            <td class="center" data-testid="AssemblyKitByParent-Cell-InKit">
              {{ state.entity?.in_kit }}
            </td>
          </tr>
        </tbody>
      </table>
      <h4 data-testid="AssemblyKitByParent-Header-Nabori">Наборы</h4>
      <table data-testid="AssemblyKitByParent-Table-Kits">
        <thead data-testid="AssemblyKitByParent-Thead-KitsHeader">
          <tr data-testid="AssemblyKitByParent-Kits-TableRow">
            <th class="th_black" data-testid="AssemblyKitByParent-Col-Number">
              №
            </th>
            <th
              class="th_black"
              data-testid="AssemblyKitByParent-Col-Designation2"
            >
              Обозначение
            </th>
            <th class="th_black" data-testid="AssemblyKitByParent-Col-Name2">
              Наименование
            </th>
            <th class="th_black" data-testid="AssemblyKitByParent-Col-Type">
              Тип
            </th>
            <th
              class="th_black"
              data-testid="AssemblyKitByParent-Col-KitNumber"
            >
              Номер набора
            </th>
            <th
              class="th_black"
              data-testid="AssemblyKitByParent-Col-Collected"
            >
              Собрано
            </th>
            <th class="th_black" data-testid="AssemblyKitByParent-Col-Received">
              Оприходовано
            </th>
          </tr>
        </thead>
        <tbody
          v-for="(item, inx) of state.parentKitList"
          :key="inx"
          data-testid="AssemblyKitByParent-Tbody-KitsBody"
        >
          <tr
            @click="openModalEntity(item.entity)"
            class="td-row"
            data-testid="AssemblyKitByParent-Row-KitsRow1"
          >
            <td
              :rowspan="item.kits.length + 1 || 1"
              class="center"
              data-testid="AssemblyKitByParent-Cell-Index"
            >
              {{ inx + 1 }}
            </td>
            <td
              :rowspan="item.kits.length + 1 || 1"
              class="center"
              data-testid="AssemblyKitByParent-Cell-Designation2"
            >
              {{ item?.entity?.designation }}
            </td>
            <td
              :rowspan="item.kits.length + 1 || 1"
              class="center"
              data-testid="AssemblyKitByParent-Cell-Name2"
            >
              {{ item?.entity?.name }}
            </td>
            <td
              :rowspan="item.kits.length + 1 || 1"
              class="center"
              data-testid="AssemblyKitByParent-Cell-Type"
            >
              {{
                item?.entity?.type === ActionEntityTypes.cbed
                  ? 'СБ'
                  : item?.entity?.type === ActionEntityTypes.product
                    ? 'Изд.'
                    : '-'
              }}
            </td>
          </tr>
          <tr
            v-for="kit of item.kits"
            :key="kit.id"
            data-testid="AssemblyKitByParent-Row-KitsRow2"
          >
            <td
              class="center"
              data-testid="AssemblyKitByParent-Cell-KitNumberOrder"
            >
              {{ kit.number_order }}
            </td>
            <td
              class="center"
              data-testid="AssemblyKitByParent-Cell-CollectedQuantity"
            >
              {{ kit.kolvo_collected }}
            </td>
            <td
              class="center"
              data-testid="AssemblyKitByParent-Cell-ReceivedQuantity"
            >
              {{ kit.quantity_received }}
            </td>
          </tr>
        </tbody>
      </table>

      <ModalCbed
        :id="state.cbedIdModal"
        v-if="state.cbedIdModal"
        @unmount="state.cbedIdModal = null"
        :data-testid="`AssemblyKitByParent-Component-ModalCbed${state.cbedIdModal}`"
      />
      <ModalProduct
        :id="state.productIdModal"
        v-if="state.productIdModal"
        @unmount="state.productIdModal = null"
        :data-testid="`AssemblyKitByParent-Component-ModalProduct${state.productIdModal}`"
      />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { onMounted, reactive, watch } from 'vue';
import { IAssemblyKitByParent } from './interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';

const assemblyStore = useAssembleStore();

const props = withDefaults(defineProps<IAssemblyKitByParent>(), {});
const emits = defineEmits<IYModalEmit>();
const state = reactive({
  parentKitList: [],
  entity: null,
  loader: false,
  cbedIdModal: null,
  productIdModal: null
});

const openModalEntity = (item: any): void => {
  if (item.type === ActionEntityTypes.cbed) {
    state.cbedIdModal = item.id;
  }

  if (item.type === ActionEntityTypes.product) {
    state.productIdModal = item.id;
  }
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      try {
        state.loader = true;
        const data = await assemblyStore.getKitsByParents(
          props.entityId,
          props.entityType
        );
        state.loader = false;

        if (!data) return closeModal();
        state.parentKitList = data.parentKitList;
        state.entity = data.entity;
      } catch (error) {
        console.error(error);
      }
    }
  },
  {
    immediate: true
  }
);

onMounted(async () => {});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
</style>
