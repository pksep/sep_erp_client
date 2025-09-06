<template>
  <UniTable
    :data-testid="props.dataTestid"
    :data="props.data"
    translation-prefix="fileTable"
  >
    <template #header-row>
      <YTableTh>
        <YCheckbox
          size="small"
          @update:model-value="checked => checkFileAll(checked)"
          :model-value="isCheckedAll()"
          :data-testid="`${props.dataTestid}-Thead-Checkbox`"
        />
      </YTableTh>
    </template>
    <template #body-row>
      <YTableTd :data-testid="`${props.dataTestid}-Tbody-Checkbox`">
        <YCheckbox
          size="small"
          :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
          @update:model-value="checked => checkFile(file, checked)"
          :model-value="state.checkedDocuments.some(p => p.id === file.id)"
        />
      </YTableTd>
    </template>
  </UniTable>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type {
  ISelectUniTableProps,
  ISelectUniTableEmits
} from './interfaces/interfaces';
import { ModelDocuments } from '@sep-erp-server/zod-shared';

const emit = defineEmits<ISelectUniTableEmits>();

const props = withDefaults(defineProps<ISelectUniTableProps>(), {
  dataTestid: 'SelectUniTable'
});

const state = reactive({
  checkedDocuments: [],
  documents: []
});

const isCheckedAll = () => {
  return (
    state.checkedDocuments.length === state.documents.length &&
    state.documents.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedDocuments = [...state.documents];
  } else {
    state.checkedDocuments = [];
  }

  emit('unmount-select', state.checkedDocuments);
};

const checkFile = (file: ModelDocuments, checked: boolean) => {
  if (checked) {
    state.checkedDocuments = [...state.checkedDocuments, file];
  } else {
    state.checkedDocuments = [
      ...state.checkedDocuments.filter(p => p.id !== file.id)
    ];
  }

  emit('unmount-select', state.checkedDocuments);
};
</script>
