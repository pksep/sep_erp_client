<template>
  <div
    class="right-menu-modal"
    data-testid="ModalListWaybillForStock-RightMenuModal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalListWaybillForStock-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalListWaybillForStock-DestroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalListWaybillForStock-Hiddens">
        <h3 data-testid="ModalListWaybillForStock-Heading">Список отгрузок</h3>

        <table style="width: 100%" data-testid="ModalListWaybillForStock-Table">
          <thead data-testid="ModalListWaybillForStock-TableHead">
            <tr data-testid="ModalListWaybillForStock-TableHeadRow">
              <th data-testid="ModalListWaybillForStock-TableHeadNumber">№</th>
              <th data-testid="ModalListWaybillForStock-TableHeadDate">Дата</th>
              <th data-testid="ModalListWaybillForStock-TableHeadQuantity">
                Кол-во
              </th>
              <th data-testid="ModalListWaybillForStock-TableHeadFIO">ФИО</th>
            </tr>
          </thead>
          <tbody data-testid="ModalListWaybillForStock-TableBody">
            <tr
              v-for="(wb, inx) of state.waybils"
              :key="inx"
              data-testid="ModalListWaybillForStock-TableBodyRow"
            >
              <td data-testid="ModalListWaybillForStock-TableBodyRowNumber">
                {{ inx + 1 }}
              </td>
              <td
                class="center"
                data-testid="ModalListWaybillForStock-TableBodyRowDate"
              >
                {{ new Date(wb.createdAt).toLocaleString('ru-RU') }}
              </td>
              <td
                class="center"
                data-testid="ModalListWaybillForStock-TableBodyRowQuantity"
              >
                {{ wb.count }}
              </td>
              <td
                class="center"
                data-testid="ModalListWaybillForStock-TableBodyRowFIO"
              >
                -
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="ModalListWaybillForStock-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complect_kit/0 Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на иконку плюсик в графе  "Инфо об отгрузке"
 */

import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useProvidersStore } from '@/stores/providers';
import { IModalListWaybillForStockProps } from '@/components/Sclad/Complect/interfaces/interfaces';

const providerStore = useProvidersStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalListWaybillForStockProps>(), {});

const state = reactive({
  waybils: [],
  loader: false
});

onMounted(async () => {
  state.loader = true;
  const wbls = await providerStore.getWaybillByStockOrder({
    stock_order_id: props.stock_id,
    stock_type: props.stock_type
  });
  state.loader = false;
  try {
    for (const wb of wbls) {
      const products = wb.product ? JSON.parse(wb.product) : [];
      wb.count = 0;

      for (const pr of products) {
        if (pr.worker_id == props.stock_id) {
          wb.count = pr?.kol || 0;
        }
      }

      state.waybils.push(wb);
    }
  } catch (err) {
    console.error(err);
  }
});
</script>

<style scoped>
textarea {
  height: 130px;
}
table td:first-child {
  text-align: center;
}
</style>
