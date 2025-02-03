<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Номер заказа</th>
          <th>Статус</th>
          <th>Тип изделия</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.number_order }}</td>
          <td>
            {{ state.entity?.status || '-' }}
          </td>
          <td>
            {{
              state.entity?.type_izd === IzdType.cbed
                ? ActionObjTypeRuLang.cbed
                : ActionObjTypeRuLang.product
            }}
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
