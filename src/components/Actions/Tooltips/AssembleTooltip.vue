<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Номер заказа</th>
          <th>Наименование</th>
          <th>Тип изделия</th>
          <th>Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.number_order }}</td>
          <td>
            {{
              state.entity.product?.name
                ? state.entity.product?.name
                : state.entity.cbed?.name || '-'
            }}
          </td>
          <td>
            {{
              state.entity.type_izd === IzdType.product
                ? ActionObjTypeRuLang.product
                : ActionObjTypeRuLang.cbed
            }}
          </td>
          <td>
            {{ state.entity.status || '-' }}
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
