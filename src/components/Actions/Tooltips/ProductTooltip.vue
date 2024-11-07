<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Обозначение</th>
          <th>Артикул</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity.name }}
          </td>
          <td>
            {{ state.entity.designation || '-' }}
          </td>
          <td>
            {{ state.entity.articl }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const productStore = useProductStore();

const state = reactive({
  loader: false,
  entity: null
});

const getProductInfo = async (productId: number): Promise<void | boolean> => {
  if (!productId) return false;
  try {
    state.loader = true;
    state.entity = await productStore.getAllProductById({ id: productId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getProductInfo(props.entityId);
  state.loader = false;
});
</script>
