<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список отгрузок</h3>

        <table style="width: 100%">
          <thead>
            <tr>
              <th>№</th>
              <th>Дата</th>
              <th>Кол-во</th>
              <th>ФИО</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(wb, inx) of state.waybils" :key="inx">
              <td>{{ inx + 1 }}</td>
              <td class="center">
                {{ new Date(wb.createdAt).toLocaleString('ru-RU') }}
              </td>
              <td class="center">{{ wb.count }}</td>
              <td class="center">-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" />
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
