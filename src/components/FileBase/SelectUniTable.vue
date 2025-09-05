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
</script>
