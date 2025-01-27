<template>
  <div
    class="tooltiptext"
    data-testid="AssembleKitTooltip-tooltiptext-container"
  >
    <table data-testid="AssembleKitTooltip-table">
      <thead data-testid="AssembleKitTooltip-thead">
        <tr data-testid="AssembleKitTooltip-thead-tr">
          <th data-testid="AssembleKitTooltip-thead-tr-ThOrderNumber">
            Номер заказа
          </th>
          <th data-testid="AssembleKitTooltip-thead-tr-ThStatus">Статус</th>
          <th data-testid="AssembleKitTooltip-thead-tr-ThProductType">
            Тип изделия
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="AssembleKitTooltip-tbody">
        <tr class="td-row" data-testid="AssembleKitTooltip-TbodyTr">
          <td data-testid="AssembleKitTooltip-tbody-tr-TdOrderNumber">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="AssembleKitTooltip-Tr-TdStatus">
            {{ state.entity?.status || '-' }}
          </td>
          <td data-testid="AssembleKitTooltip-Tr-TdProductType">
            {{
              state.entity?.type_izd === IzdType.cbed
                ? ActionObjTypeRuLang.cbed
                : ActionObjTypeRuLang.product
            }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="AssembleKitTooltip-Loader-Component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { ActionObjTypeRuLang, IzdType } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const assembleKitStore = useAssembleStore();

const state = reactive({
  loader: false,
  entity: null
});

const getAsembleKitInfo = async (
  assembleKitId: number
): Promise<void | boolean> => {
  if (!assembleKitId) return false;
  try {
    state.loader = true;
    state.entity = await assembleKitStore.getAssembleKitById(assembleKitId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getAsembleKitInfo(props.entityId);
  state.loader = false;
});
</script>
