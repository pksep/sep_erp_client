<template>
  <div class="tooltiptext" data-testid="ProductTooltip-tooltiptext-container">
    <table data-testid="ProductTooltip-table">
      <thead data-testid="ProductTooltip-thead">
        <tr data-testid="ProductTooltip-thead-row">
          <th data-testid="ProductTooltip-thead-row-name">Наименование</th>
          <th data-testid="ProductTooltip-thead-row-designation">
            Обозначение
          </th>
          <th data-testid="ProductTooltip-thead-row-articl">Артикул</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ProductTooltip-tbody">
        <tr class="td-row" data-testid="ProductTooltip-tbody-row">
          <td data-testid="ProductTooltip-tbody-row-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="ProductTooltip-tbody-row-designation">
            {{ state.entity.designation || '-' }}
          </td>
          <td data-testid="ProductTooltip-tbody-row-articl">
            {{ state.entity.articl }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ProductTooltip-loader" />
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
