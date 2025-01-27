<template>
  <div class="tooltiptext" data-testid="AssembleTooltip-tooltiptext-container">
    <table data-testid="AssembleTooltip-table">
      <thead data-testid="AssembleTooltip-thead">
        <tr data-testid="AssembleTooltip-thead-tr">
          <th data-testid="AssembleTooltip-thead-tr-th-order-number">
            Номер заказа
          </th>
          <th data-testid="AssembleTooltip-thead-tr-th-name">Наименование</th>
          <th data-testid="AssembleTooltip-thead-tr-th-product-type">
            Тип изделия
          </th>
          <th data-testid="AssembleTooltip-thead-tr-th-status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="AssembleTooltip-tbody">
        <tr class="td-row" data-testid="AssembleTooltip-tbody-tr">
          <td data-testid="AssembleTooltip-tbody-tr-td-order-number">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="AssembleTooltip-tbody-tr-td-name">
            {{
              state.entity.product?.name
                ? state.entity.product?.name
                : state.entity.cbed?.name || '-'
            }}
          </td>
          <td data-testid="AssembleTooltip-tbody-tr-td-product-type">
            {{
              state.entity.type_izd === IzdType.product
                ? ActionObjTypeRuLang.product
                : ActionObjTypeRuLang.cbed
            }}
          </td>
          <td data-testid="AssembleTooltip-tbody-tr-td-status">
            {{ state.entity.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="AssembleTooltip-loader-component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { ActionObjTypeRuLang, IzdType } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const assemblyStore = useAssembleStore();

const state = reactive({
  loader: false,
  entity: null
});

const getAsembleInfo = async (assembleId: number): Promise<void | boolean> => {
  if (!assembleId) return false;
  try {
    state.loader = true;
    state.entity = await assemblyStore.fetchAssembleByIdLight(assembleId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getAsembleInfo(props.entityId);
  state.loader = false;
});
</script>
