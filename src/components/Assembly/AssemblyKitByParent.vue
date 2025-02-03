<template>
  <div
    class="right-menu-modal"
    data-testid="AssemblyKitByParent-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF()"
      data-testid="AssemblyKitByParent-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="AssemblyKitByParent-destroyModalRight"
    >
      <div :style="hiddens" data-testid="AssemblyKitByParent-hiddens">
        <div
          class="kits"
          v-if="state.entity"
          data-testid="AssemblyKitByParent-kits"
        >
          <h3 data-testid="AssemblyKitByParent-nabori-po-roditelyam">
            Наборы по родителям
          </h3>
          <table data-testid="AssemblyKitByParent-table1">
            <thead data-testid="AssemblyKitByParent-thead1">
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-oboznachenie"
              >
                Обозначение
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-naimenovanie"
              >
                Наименование
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-v-naborakh"
              >
                В наборах
              </th>
            </thead>
            <tbody data-testid="AssemblyKitByParent-tbody1">
              <tr data-testid="AssemblyKitByParent-tr1">
                <td
                  class="center"
                  data-testid="AssemblyKitByParent-td-designation"
                >
                  {{ state.entity?.designation }}
                </td>
                <td class="center" data-testid="AssemblyKitByParent-td-name">
                  {{ state.entity?.name }}
                </td>
                <td class="center" data-testid="AssemblyKitByParent-td-in-kit">
                  {{ state.entity?.in_kit }}
                </td>
              </tr>
            </tbody>
          </table>
          <h4 data-testid="AssemblyKitByParent-nabori">Наборы</h4>
          <table data-testid="AssemblyKitByParent-table2">
            <thead data-testid="AssemblyKitByParent-thead2">
              <th class="th_black" data-testid="AssemblyKitByParent-th-nomer">
                №
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-oboznachenie2"
              >
                Обозначение
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-naimenovanie2"
              >
                Наименование
              </th>
              <th class="th_black" data-testid="AssemblyKitByParent-th-tip">
                Тип
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-nomer-nabora"
              >
                Номер набора
              </th>
              <th class="th_black" data-testid="AssemblyKitByParent-th-sobrano">
                Собрано
              </th>
              <th
                class="th_black"
                data-testid="AssemblyKitByParent-th-oprihodovano"
              >
                Оприходовано
              </th>
            </thead>
            <tbody
              v-for="(item, inx) of state.parentKitList"
              :key="inx"
              data-testid="AssemblyKitByParent-tbody2"
            >
              <tr
                @click="openModalEntity(item.entity)"
                class="td-row"
                data-testid="AssemblyKitByParent-tr2"
              >
                <td
                  :rowspan="item.kits.length + 1 || 1"
                  class="center"
                  data-testid="AssemblyKitByParent-td-inx"
                >
                  {{ inx + 1 }}
                </td>
                <td
                  :rowspan="item.kits.length + 1 || 1"
                  class="center"
                  data-testid="AssemblyKitByParent-td-designation2"
                >
                  {{ item?.entity?.designation }}
                </td>
                <td
                  :rowspan="item.kits.length + 1 || 1"
                  class="center"
                  data-testid="AssemblyKitByParent-td-name2"
                >
                  {{ item?.entity?.name }}
                </td>
                <td
                  :rowspan="item.kits.length + 1 || 1"
                  class="center"
                  data-testid="AssemblyKitByParent-td-tip"
                >
                  {{
                    item?.entity?.type === ActionObjectTypes.cbed
                      ? 'СБ'
                      : item?.entity?.type === ActionObjectTypes.product
                        ? 'Изд.'
                        : '-'
                  }}
                </td>
              </tr>

              <tr
                v-for="kit of item.kits"
                :key="kit.id"
                data-testid="AssemblyKitByParent-tr3"
              >
                <td
                  class="center"
                  data-testid="AssemblyKitByParent-td-number-order"
                >
                  {{ kit.number_order }}
                </td>
                <td
                  class="center"
                  data-testid="AssemblyKitByParent-td-kolvo-collected"
                >
                  {{ kit.kolvo_collected }}
                </td>
                <td
                  class="center"
                  data-testid="AssemblyKitByParent-td-quantity-received"
                >
                  {{ kit.quantity_received }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <Loader v-if="state.loader" data-testid="AssemblyKitByParent-loader" />

    <ModalCbed
      :id="state.cbedIdModal"
      :key="state.cbedModalKey"
      v-if="state.cbedIdModal"
      data-testid="AssemblyKitByParent-modal-cbed"
    />
    <ModalProduct
      :id="state.productIdModal"
      :key="state.productModalKey"
      v-if="state.productIdModal"
      data-testid="AssemblyKitByParent-modal-product"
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
