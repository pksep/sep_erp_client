<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalKomplect-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalKomplect-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalKomplect-Hiddens">
        <h3 data-testid="ModalKomplect-Order-Number">
          Комплектация заказа {{ props.shipments?.number_order }}
        </h3>
        <div v-if="state.komplect.length">
          <table data-testid="ModalKomplect-Komplect-Table">
            <thead data-testid="ModalKomplect-TableHead">
              <tr data-testid="ModalKomplect-TableHead-Row">
                <th data-testid="ModalKomplect-TableHead-Number">№</th>
                <th
                  v-if="props.change_complect || props.is_change_komplit"
                  data-testid="ModalKomplect-TableHead-Action"
                >
                  <unicon
                    name="glass-tea"
                    fill="#ee0942d0"
                    width="20"
                    data-testid="ModalKomplect-TableHead-ActionIcon"
                  />
                </th>
                <th data-testid="ModalKomplect-TableHead-Designation">
                  Обозначение
                </th>
                <th data-testid="ModalKomplect-TableHead-Name">Наименование</th>
                <th data-testid="ModalKomplect-TableHead-Quantity">Кол-во</th>
              </tr>
            </thead>
            <tbody data-testid="ModalKomplect-TableBody">
              <tr
                v-for="(izd, inx) of state.komplect"
                :key="izd.id"
                class="td-row"
                :data-testid="`ModalKomplect-TableBody-row-${izd.id}`"
              >
                <td
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-row-number-${izd.id}`"
                >
                  {{ inx + 1 }}
                </td>
                <td
                  v-if="props.change_complect || props.is_change_komplit"
                  :data-testid="`ModalKomplect-TableBody-row-action-${izd.id}`"
                >
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    data-testid="ModalKomplect-TableBody-RowActionCheckbox"
                  >
                    <p
                      class="checkbox_block_del"
                      @click="delitComplect(izd)"
                      :data-testid="`ModalKomplect-TableBody-RowActionCheckboxDelete${izd.id}`"
                    ></p>
                  </div>
                </td>
                <td
                  style="width: 10%"
                  @click="openModal(izd.id, izd.type)"
                  :data-testid="`ModalKomplect-TableBody-row-Designation${izd.id}`"
                >
                  {{ izd.designation }}
                </td>
                <td
                  style="width: 99%"
                  @click="openModal(izd.id, izd.type)"
                  :data-testid="`ModalKomplect-TableBody-RowName${izd.id}`"
                >
                  {{ izd.name }}
                  <DiscontinuedIcon v-if="izd.discontinued" />
                </td>
                <td
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-RowQuantity${izd.id}`"
                >
                  <input
                    v-if="props.change_complect || props.is_change_komplit"
                    type="number"
                    style="width: 35px"
                    @change="e => changeKolIzd(inx, e.target)"
                    v-model="izd.quantity"
                    min="1"
                    :data-testid="`ModalKomplect-TableBody-RowQuantityInput${izd.id}`"
                  />
                  <span
                    v-else
                    :data-testid="`ModalKomplect-TableBody-RowQuantitySpan${izd.id}`"
                    >{{ izd.quantity }}</span
                  >
                </td>
              </tr>
            </tbody>
          </table>

          <PrintComplet
            :shipments="props.shipments"
            v-if="state.print_show"
            @unmount_print="unmount_print"
            data-testid="ModalKomplect-Print-Complet"
          />
          <div class="btn-control" data-testid="ModalKomplect-Button-Control">
            <button
              class="btn-add btn-small"
              @click="printComplit"
              data-testid="ModalKomplect-Button-Print"
            >
              Печать
            </button>
          </div>
        </div>
        <strong v-else data-testid="ModalKomplect-NoCompletation"
          >Комплектация отсутствует</strong
        >
      </div>
    </div>
    <ModalDetal
      v-if="state.parametrs_detal"
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
      :data-testid="`ModalKomplect-Modal-Detal${state.parametrs_detal}`"
    />
    <ModalCbed
      v-if="state.parametrs_cbed"
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      :data-testid="`ModalKomplect-Modal-Cbed${state.parametrs_cbed}`"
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
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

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
