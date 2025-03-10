<template>
  <div
    v-if="props.documents && props.documents.length"
    data-testid="TableDocument-Container"
  >
    <div class="scroll-table">
      <h3 data-testid="TableDocument-Title">{{ props.title }}</h3>
      <table data-testid="TableDocument-Table">
        <thead>
          <tr data-testid="TableDocument-TableHeader">
            <th data-testid="TableDocument-TableHeader-Number">№</th>
            <th data-testid="TableDocument-TableHeader-FileName">Файл</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="td-row"
            v-for="(doc, inx) in state.sort_documents"
            :key="doc"
            @click="e => setDocs(doc, (e.target as HTMLElement).parentElement)"
            @dblclick="openDocs()"
            :data-testid="`TableDocument-TableRow-${doc.id}`"
          >
            <td
              class="center"
              :style="doc.ava ? 'background: orange;' : ''"
              :data-testid="`TableDocument-TableData-Number${doc.id}`"
            >
              {{ inx + 1 }}
            </td>
            <td
              :style="doc.ava ? 'background: orange;' : ''"
              :data-testid="`TableDocument-TableData-FileName-${doc.id}`"
            >
              {{ doc.name }}
            </td>
          </tr>
        </tbody>
      </table>
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.showModalFiles"
        :key="state.keyWhenModalGenerateFileOpen"
        :data-testid="`TableDocument-ModalFiles${state.keyWhenModalGenerateFileOpen}`"
        @unmount_ava="unmount_ava"
      />
    </div>
    <div class="btn-control" data-testid="TableDocument-Button-Control">
      <button
        class="btn technology roles"
        v-if="state.arhive_documents.length"
        @click="state.is_archive_show = !state.is_archive_show"
        data-testid="TableDocument-Button-Archive"
      >
        {{ state.is_archive_show ? 'Все файлы' : 'Файлы в архиве' }}
      </button>
      <button
        class="btn-small"
        @click="printOneDoc"
        data-testid="TableDocument-Button-PrintSelected"
      >
        Печать Выборочно
      </button>
      <button
        class="btn-small"
        @click="printAllDoc"
        data-testid="TableDocument-Button-PrintAll"
      >
        Печать Всего
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { eSelectSpan, photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import { onMounted, reactive, watch } from 'vue';
import { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFiles: null,
  showModalFiles: false,
  keyWhenModalGenerateFileOpen: random(1, 999),

  white_documents: [],
  arhive_documents: [],
  sort_documents: [],
  is_archive_show: false,

  span_select: null
});

watch(
  () => state.is_archive_show,
  val => {
    val
      ? (state.sort_documents = state.arhive_documents)
      : (state.sort_documents = state.white_documents);
  }
);

const unmount_ava = doc => {
  state.sort_documents = state.sort_documents.map(el => {
    if (el.id == doc.id) el.ava = doc.ava;
    return el;
  });
};

const setDocs = (dc, e) => {
  state.span_select = eSelectSpan(state.span_select, e);
  state.itemFiles = dc;
};

const openDocs = () => {
  state.showModalFiles = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const printOneDoc = () => {
  if (!state.itemFiles) return showMessage('', 'Выберите документ', 'w');
  photoPreloadUrl(
    { name: state.itemFiles.path },
    res => {
      if (!res) return false;
      let type = 'image';
      if (res.type != 'img' && res.typename != 'pdf') return false;
      if (res.typename == 'pdf') type = 'pdf';
      print({
        printable: `${PATH_TO_FILE_CDN}${state.itemFiles.path}`,
        type: type,
        imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
      });
    },
    true
  );
};

const printAllDoc = () => {
  if (!state.white_documents.length)
    return showMessage('', 'Нет документов', 'w');
  const array_img = [];
  for (const doc of state.white_documents) {
    photoPreloadUrl(
      { name: doc.path },
      res => {
        if (res.type == 'img') array_img.push(`${PATH_TO_FILE_CDN}${doc.path}`);
      },
      true
    );
  }

  if (!array_img.length) return showMessage('', 'Нет объектов для печати', 'w');
  print({
    printable: array_img,
    type: 'image',
    imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
  });
};

onMounted(async () => {
  if (!props.documents) return false;

  for (const doc of props.documents) {
    if (doc.name.indexOf('_archive_v', 1) !== -1)
      state.arhive_documents.push(doc);
    else state.white_documents.push(doc);
  }
  state.sort_documents = state.white_documents;
});
</script>

<style scoped>
.scroll-table {
  width: 100%;
  height: fit-content;
}
.scroll-table > table {
  width: 100%;
  height: fit-content;
}
</style>
