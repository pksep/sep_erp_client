<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Тип</th>
          <th>Версия</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity.name }}
          </td>
          <td>
            {{ state.entity.type }}
          </td>
          <td>
            {{ state.entity.version }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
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
