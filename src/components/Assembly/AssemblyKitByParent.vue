<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="kits" v-if="state.entity">
          <h3>Наборы по родителям</h3>
          <table>
            <thead>
              <th class="th_black">Обозначение</th>
              <th class="th_black">Наименование</th>
              <th class="th_black">В наборах</th>
            </thead>
            <tbody>
              <tr>
                <td class="center">{{ state.entity?.designation }}</td>
                <td class="center">{{ state.entity?.name }}</td>
                <td class="center">{{ state.entity?.in_kit }}</td>
              </tr>
            </tbody>
          </table>
          <h4>Наборы</h4>
          <table>
            <thead>
              <th class="th_black">№</th>
              <th class="th_black">Обозначение</th>
              <th class="th_black">Наименование</th>
              <th class="th_black">Тип</th>
              <th class="th_black">Номер набора</th>
              <th class="th_black">Собрано</th>
              <th class="th_black">Оприходовано</th>
            </thead>
            <tbody v-for="(item, inx) of state.parentKitList" :key="inx">
              <tr @click="openModalEntity(item.entity)" class="td-row">
                <td :rowspan="item.kits.length + 1 || 1" class="center">
                  {{ inx + 1 }}
                </td>
                <td :rowspan="item.kits.length + 1 || 1" class="center">
                  {{ item?.entity?.designation }}
                </td>
                <td :rowspan="item.kits.length + 1 || 1" class="center">
                  {{ item?.entity?.name }}
                </td>
                <td :rowspan="item.kits.length + 1 || 1" class="center">
                  {{
                    item?.entity?.type === ActionObjectTypes.cbed
                      ? 'СБ'
                      : item?.entity?.type === ActionObjectTypes.product
                        ? 'Изд.'
                        : '-'
                  }}
                </td>
              </tr>

              <tr v-for="kit of item.kits" :key="kit.id">
                <td class="center">{{ kit.number_order }}</td>
                <td class="center">{{ kit.kolvo_collected }}</td>
                <td class="center">{{ kit.quantity_received }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <Loader v-if="state.loader" />

    <ModalCbed
      :id="state.cbedIdModal"
      :key="state.cbedModalKey"
      v-if="state.cbedIdModal"
    />
    <ModalProduct
      :id="state.productIdModal"
      :key="state.productModalKey"
      v-if="state.productIdModal"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { IAssemblyKitByParent } from './interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import random from 'lodash';

const emits = defineEmits([]);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const assemblyStore = useAssembleStore();

const props = withDefaults(defineProps<IAssemblyKitByParent>(), {});
const state = reactive({
  parentKitList: [],
  entity: null,
  loader: false,

  cbedIdModal: null,
  cbedModalKey: null,
  productIdModal: null,
  productModalKey: null
});

const openModalEntity = (item: any): void => {
  if (item.type === ActionObjectTypes.cbed) {
    state.cbedIdModal = item.id;
    state.cbedModalKey = random(1, 999);
  }

  if (item.type === ActionObjectTypes.product) {
    state.productIdModal = item.id;
    state.productModalKey = random(1, 999);
  }
};

onMounted(async () => {
  try {
    state.loader = true;
    const data = await assemblyStore.getKitsByParents(
      props.entityId,
      props.entityType
    );
    state.loader = false;

    if (!data) return destroyModalF();

    state.parentKitList = data.parentKitList;
    state.entity = data.entity;
  } catch (error) {
    console.error(error);
  }
});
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
