<template>
  <div class="tooltiptext" data-testid="DocumentTooltip-tooltiptext-container">
    <table data-testid="DocumentTooltip-table">
      <thead data-testid="DocumentTooltip-thead">
        <tr data-testid="DocumentTooltip-thead-tr">
          <th data-testid="DocumentTooltip-thead-tr-th-name">Наименование</th>
          <th data-testid="DocumentTooltip-thead-tr-th-type">Тип</th>
          <th data-testid="DocumentTooltip-thead-tr-th-version">Версия</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DocumentTooltip-tbody">
        <tr class="td-row" data-testid="DocumentTooltip-tbody-tr">
          <td data-testid="DocumentTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="DocumentTooltip-tbody-tr-td-type">
            {{ state.entity.type }}
          </td>
          <td data-testid="DocumentTooltip-tbody-tr-td-version">
            {{ state.entity.version }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="DocumentTooltip-loader-component"
    />
  </div>
</template>
<script setup lang="ts">
import { useFilesStore } from '@/stores/files';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const documentStore = useFilesStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDocumentInfo = async (documentId: number): Promise<void | boolean> => {
  if (!documentId) return false;
  try {
    state.loader = true;
    state.entity = await documentStore.fetchFileById(documentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDocumentInfo(props.entityId);
  state.loader = false;
});
</script>
