<template>
  <div data-testid="MiniTable-main-container">
    <table style="width: 100%" data-testid="MiniTable-table">
      <thead data-testid="MiniTable-thead">
        <tr data-testid="MiniTable-thead-tr">
          <th data-testid="MiniTable-thead-tr-th">Файл</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="doc in props.arrFileGet"
          :key="`${doc}`"
          class="td-row"
          @click="element => select(doc, element.target)"
          @dblclick="openFiles(doc)"
          :style="doc.ava ? 'background: orange;' : ''"
          data-testid="MiniTable-tbody-tr"
        >
          <td data-testid="MiniTable-tbody-tr-td">{{ doc.name }}</td>
        </tr>
      </tbody>
    </table>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
      data-testid="MiniTable-ModalOpenFile"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { reactive } from 'vue';
import { IMiniTableProps } from '@/components/FileBase/interfaces/interfaces';

const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IMiniTableProps>(), {});

const state = reactive({
  tr: null,
  itemFiles: null,
  showFile: false,
  keyWhenModalGenerateFileOpen: random(10, 999)
});

const select = (doc, element) => {
  state.tr = eSelectSpan(state.tr, element);
  emit('unmount', doc);
};

const openFiles = doc => {
  state.itemFiles = doc;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
  state.showFile = true;
};
</script>
