<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>Принадлежность</h3>

          <p>
            <strong
              >{{ props.type === 'detal' ? 'Деталь' : 'Сборка' }}:
            </strong>
            <span npo-copy>
              {{ state.izd?.name }}
            </span>
          </p>
          <p>
            <strong>Обозначение: </strong>
            <span npo-copy>
              {{ state.izd?.designation }}
            </span>
          </p>
        </div>

        <div>
          <table>
            <thead>
              <tr>
                <th rowspan="2">№</th>
                <th rowspan="2">Тип</th>
                <th rowspan="2">Обозначение</th>
                <th rowspan="2">Наименование</th>
                <th rowspan="2">Заказы</th>
                <th colspan="2">Кол-во</th>
                <th>Потребность</th>
                <th rowspan="2">Итого по заказам склада</th>
              </tr>
              <tr>
                <th>ЗП</th>
                <th>ЗС</th>
                <th>На 1 шт</th>
              </tr>
            </thead>
            <tbody v-for="(item, inx) of state.parents" :key="item.id">
              <tr
                class="td-row"
                @dblclick="openModalInformation(item.type, item.id)"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td class="center">
                  <strong>
                    {{ item.type == 'cbed' ? 'СБ' : 'Изд.' }}
                  </strong>
                </td>
                <td>{{ item?.designation }}</td>
                <td>{{ item.name }}</td>
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="showShipments(item, item.type)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <td class="center">{{ item.shipments_kolvo }}</td>
                <td class="center">{{ item.production_ordered }}</td>
                <td class="center">{{ item.needs_for_izd }}</td>
                <td class="center">{{ item.needs_for_izd_sclad }}</td>
              </tr>
              <tr></tr>
            </tbody>
          </table>
        </div>

        <p><strong>Итого: </strong>{{ state.all_needs_count }}</p>

        <MiniLoader v-if="state.loader" />
        <ModalShipmentsToIzed
          v-if="state.shipments_key"
          :key="state.shipments_key"
          :id="state.idForSchipment"
          :type="state.typeForShipment"
          :acess="props.acess"
        />
        <ModalCbed
          v-if="state.modal_info_props_id && state.cbed_info_key"
          :id="state.modal_info_props_id"
          :key="state.cbed_info_key"
        />
        <ModalProduct
          v-if="state.modal_info_props_id && state.product_info_key"
          :id="state.modal_info_props_id"
          :key="state.product_info_key"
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
