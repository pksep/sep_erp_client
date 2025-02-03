<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Комплектация заказа {{ props.shipments?.number_order }}</h3>
        <div v-if="state.komplect.length">
          <table>
            <thead>
              <tr>
                <th>№</th>
                <th v-if="props.change_complect || props.is_change_komplit">
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
                <th>Обозначение</th>
                <th>Наименование</th>
                <th>Кол-во</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(izd, inx) of state.komplect"
                :key="izd"
                class="td-row"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td v-if="props.change_complect || props.is_change_komplit">
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block_del"
                      @click="delitComplect(izd)"
                    ></p>
                  </div>
                </td>
                <td style="width: 10%" @click="openModal(izd.id, izd.type)">
                  {{ izd.designation }}
                </td>
                <td style="width: 99%" @click="openModal(izd.id, izd.type)">
                  {{ izd.name }}
                </td>
                <td class="center">
                  <input
                    v-if="props.change_complect || props.is_change_komplit"
                    type="number"
                    style="width: 35px"
                    @change="e => changeKolIzd(inx, e.target)"
                    v-model="izd.quantity"
                    min="1"
                  />
                  <span v-else>{{ izd.quantity }}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <PrintComplet
            :shipments="props.shipments"
            v-if="state.print_show"
            @unmount_print="unmount_print"
          />
          <div class="btn-control">
            <button class="btn-add btn-small" @click="printComplit">
              Печать
            </button>
          </div>
        </div>
        <strong v-else>Комплектация отсутствует</strong>
      </div>
    </div>
    <ModalDetal
      v-if="state.parametrs_detal"
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
    />
    <ModalCbed
      v-if="state.parametrs_cbed"
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import PrintComplet from '@/components/IssueShipment/PrintComplect';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalKomplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { organiseListToFormat } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();
const shipmentStore = useShipmentStore();

const emit = defineEmits([]);
const { destroyModalLeft, hiddens, destroyModalRight, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalKomplectProps>(), {});

const state = reactive({
  komplect: [],
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),

  print_show: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const unmount_print = () => {
  state.print_show = false;
};

const printComplit = () => {
  state.print_show = true;
};

const openModal = (id, type) => {
  if (type == 'cbed') {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'detal') {
    if (id) {
      state.parametrs_detal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const delitComplect = obj => {
  state.komplect =
    state.komplect ||
    [].filter(el => el.obj.id != obj.obj.id && el.type == obj.type);
};

const changeKolIzd = (inx, el) => {
  state.komplect[inx].kol = Number(el.value);
};

onMounted(async () => {
  const result: any = await shipmentStore.fetchAllShipmentsById({
    id: props.shipmentId,
    light: true
  });

  if (props.change_complect) return (state.komplect = props.change_complect);

  try {
    state.komplect = organiseListToFormat({
      kol: result.kol,
      listCbed: result.product.listCbed,
      listDetal: result.product.listDetal
    });
  } catch (e) {
    console.error(e);
    return destroyModalF();
  }
});
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}
</style>
