<template>
  <section class="crm-documents" data-testid="CrmDocuments">
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="busy">Загрузка документов…</p>
    <TableDocument
      v-if="documents.length"
      :documents="documents"
      :enable-change="editable && access.detach"
      permission-resource="general.crm"
      detach-label="Открепить"
      show-all
      @unmount="selectDocuments"
    />
    <YButton
      v-if="editable && access.attach"
      v-permission-disabled="{
        allOf: [
          { resource: 'files.library', action: 'view' },
          { resource: 'general.crm', action: 'attach' }
        ]
      }"
      size="small"
      @click="showPicker = true"
      >Добавить из базы документов</YButton
    >
    <ModalBaseFiles
      v-if="showPicker"
      :file-arr-modal="documents"
      permission-resource="general.crm"
      @unmount="selectDocuments"
      @close="showPicker = false"
    />
  </section>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue';
import type { ModelDocuments } from '@pksep/zod-shared';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import useDocuments from '@/api/documents';
import type { CrmDocumentsProps } from './interface/crm-host';

const props = defineProps<CrmDocumentsProps>();
const model = defineModel<number[]>({ required: true });
const documents = ref<ModelDocuments[]>([]);
const showPicker = ref(false);
const busy = ref(false);
const error = ref('');
const { fetchFileById } = useDocuments();
let generation = 0;

/** Читает документы через существующий ERP API; сами файлы остаются в ERP. */
async function loadDocuments(ids: number[]): Promise<void> {
  const requestGeneration = ++generation;
  busy.value = true;
  error.value = '';
  try {
    const result: ModelDocuments[] = [];
    for (const id of ids) {
      const document = await fetchFileById(id, true);
      if (document) result.push(document);
    }
    if (requestGeneration === generation) documents.value = result;
  } catch (cause) {
    if (requestGeneration === generation)
      error.value =
        cause instanceof Error
          ? cause.message
          : 'Не удалось прочитать документы';
  } finally {
    if (requestGeneration === generation) busy.value = false;
  }
}

/** Меняет только черновик ссылок; сохранение сделки выполняет CRM. */
function selectDocuments(rows: ModelDocuments[]): void {
  if (!props.editable || busy.value) return;
  const visibleIds = new Set(documents.value.map(row => row.id));
  const unavailableIds = model.value.filter(id => !visibleIds.has(id));
  const next = [...new Set([...rows.map(row => row.id), ...unavailableIds])];
  const added = next.some(id => !model.value.includes(id));
  const removed = model.value.some(id => !next.includes(id));
  if ((added && !props.access.attach) || (removed && !props.access.detach))
    return;
  documents.value = rows;
  model.value = next;
}

watch(model, loadDocuments, { immediate: true });
onUnmounted(() => {
  generation += 1;
});
</script>

<style scoped>
.crm-documents {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
</style>
