<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalNeedShipmentsToSclad-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalNeedShipmentsToSclad-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalNeedShipmentsToSclad-Hiddens">
        <div>
          <h3 data-testid="ModalNeedShipmentsToSclad-Title">Принадлежность</h3>

          <p data-testid="ModalNeedShipmentsToSclad-Type-Paragraph">
            <strong data-testid="ModalNeedShipmentsToSclad-Type"
              >{{ props.type === 'detal' ? 'Деталь' : 'Сборка' }}
            </strong>
            <span npo-copy data-testid="ModalNeedShipmentsToSclad-Name">
              {{ state.izd?.name }}
            </span>
          </p>
          <p data-testid="ModalNeedShipmentsToSclad-Designation-Paragraph">
            <strong data-testid="ModalNeedShipmentsToSclad-Designation-Label"
              >Обозначение:
            </strong>
            <span npo-copy data-testid="ModalNeedShipmentsToSclad-Designation">
              {{ state.izd?.designation }}
            </span>
          </p>
        </div>

        <div data-testid="ModalNeedShipmentsToSclad-TableWrapper">
          <table data-testid="ModalNeedShipmentsToSclad-Table">
            <thead data-testid="ModalNeedShipmentsToSclad-Thead">
              <tr data-testid="ModalNeedShipmentsToSclad-Thead-Row1">
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th1"
                >
                  №
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th2"
                >
                  Тип
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th3"
                >
                  Обозначение
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th4"
                >
                  Наименование
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th5"
                >
                  Заказы
                </th>
                <th
                  colspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th6"
                >
                  Кол-во
                </th>
                <th data-testid="ModalNeedShipmentsToSclad-Thead-Th7">
                  Потребность
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalNeedShipmentsToSclad-Thead-Th8"
                >
                  Итого по заказам склада
                </th>
              </tr>
              <tr data-testid="ModalNeedShipmentsToSclad-Thead-Row2">
                <th data-testid="ModalNeedShipmentsToSclad-Thead-Th9">ЗП</th>
                <th data-testid="ModalNeedShipmentsToSclad-Thead-Th10">ЗС</th>
                <th data-testid="ModalNeedShipmentsToSclad-Thead-Th11">
                  На 1 шт
                </th>
              </tr>
            </thead>
            <tbody
              v-for="(item, inx) of state.parents"
              :key="item.id"
              :data-testid="`ModalNeedShipmentsToSclad-Tbody${item.id}`"
            >
              <tr
                class="td-row"
                @dblclick="openModalInformation(item.type, item.id)"
                data-testid="ModalNeedShipmentsToSclad-Tbody-TableRow"
              >
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td1"
                >
                  {{ inx + 1 }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td2"
                >
                  <strong
                    data-testid="ModalNeedShipmentsToSclad-Tbody-Td2Strong"
                  >
                    {{ item.type == 'cbed' ? 'СБ' : 'Изд.' }}
                  </strong>
                </td>
                <td data-testid="ModalNeedShipmentsToSclad-Tbody-Td3">
                  {{ item?.designation }}
                </td>
                <td data-testid="ModalNeedShipmentsToSclad-Tbody-Td4">
                  {{ item.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td5"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click="showShipments(item, item.type)"
                    class="link_img"
                    atl="Показать"
                    data-testid="ModalNeedShipmentsToSclad-Tbody-Td5Img"
                  />
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td6"
                >
                  {{ item.shipments_kolvo }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td7"
                >
                  {{ item.production_ordered }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td8"
                >
                  {{ item.needs_for_izd }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNeedShipmentsToSclad-Tbody-Td9"
                >
                  {{ item.needs_for_izd_sclad }}
                </td>
              </tr>
              <tr data-testid="ModalNeedShipmentsToSclad-Tbody-Empty"></tr>
            </tbody>
          </table>
        </div>

        <p data-testid="ModalNeedShipmentsToSclad-Total">
          <strong data-testid="ModalNeedShipmentsToSclad-Total-Label"
            >Итого: </strong
          >{{ state.all_needs_count }}
        </p>

        <MiniLoader
          v-if="state.loader"
          data-testid="ModalNeedShipmentsToSclad-Loader"
        />
        <ModalShipmentsToIzed
          v-if="state.shipments_key"
          :key="state.shipments_key"
          :id="state.idForSchipment"
          :type="state.typeForShipment"
          :acess="props.acess"
          :data-testid="`ModalNeedShipmentsToSclad-ModalShipmentsToIzed${state.idForSchipment}`"
        />
        <ModalCbed
          v-if="state.modal_info_props_id && state.cbed_info_key"
          :id="state.modal_info_props_id"
          :key="state.cbed_info_key"
          :data-testid="`ModalNeedShipmentsToSclad-ModalCbed${state.modal_info_props_id}`"
        />
        <ModalProduct
          v-if="state.modal_info_props_id && state.product_info_key"
          :id="state.modal_info_props_id"
          :key="state.product_info_key"
          :data-testid="`ModalNeedShipmentsToSclad-ModalProduct${state.modal_info_props_id}`"
        />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке "Потребность по заказам склада"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useScladStore } from '@/stores/sclad';
import { IModalNeedShipmentsToScladProps } from '@/components/Sclad/interfaces/interfaces';
import { EntityTypes, IzdType } from '@sep-erp-server/zod-shared';

const scladStore = useScladStore();

const props = withDefaults(defineProps<IModalNeedShipmentsToScladProps>(), {});
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,

  parents: [],
  izd: null,

  shipments_key: null,
  idForSchipment: null,
  typeForShipment: null,

  all_needs_count: 0,

  cbed_info_key: null,
  product_info_key: null,

  modal_info_props_id: 0
});

const getCountForIzd = izd => {
  for (const item of izd.childrens) {
    if (item.id === props.id) {
      return Number(item.quantity || 1);
    }
  }
};

const showShipments = (izd, type) => {
  state.typeForShipment =
    type === IzdType.cbed ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = izd.id;
  state.shipments_key = random(1, 999);
};

const openModalInformation = (type, _id) => {
  state.modal_info_props_id = _id;

  if (type == IzdType.product) state.product_info_key = random(1, 999);
  else if (type == IzdType.cbed) state.cbed_info_key = random(1, 999);
};

onMounted(async () => {
  state.loader = true;

  const data = await scladStore.fetchNeedsByParents({
    type: props.type,
    id: props.id
  });
  if (!data) {
    showMessage('', 'Произошла ошибка', 'e');
    return destroyModalF();
  }

  state.izd = data.izd;
  for (const item of data.products) {
    item.needs_for_izd = getCountForIzd(item);
    item.needs_for_izd_sclad = item.needs_for_izd * item.production_ordered;

    item.type = IzdType.product;
    state.parents.push(item);

    state.all_needs_count += item.needs_for_izd_sclad;
  }

  for (const item of data.cbeds) {
    item.needs_for_izd = getCountForIzd(item);
    item.needs_for_izd_sclad = item.needs_for_izd * item.production_ordered;

    item.type = 'cbed';
    state.parents.push(item);

    state.all_needs_count += item.needs_for_izd_sclad;
  }

  state.loader = false;
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
input[type='number'] {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
.content-modal-right-menu {
  width: 35%;
}
.left-block-modal {
  width: 65%;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 35vw !important;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 65vw !important;
  }
}
@keyframes width-replace {
  from {
    width: 65vw !important;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 35vw !important;
  }
  to {
    width: 0vw;
  }
}
</style>
