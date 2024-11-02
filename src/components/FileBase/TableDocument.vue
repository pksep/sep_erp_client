<template>
  <div class="table-document" v-if="props.documents && props.documents.length">
    <h4 class="table-document__title">{{ props.title }}</h4>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="5%">№</th>
            <th class="table-yui-kit__th colored" width="27%">Файл</th>
            <th class="table-yui-kit__th colored" width="4%">
              <YCheckbox
                @change="val => (state.allChecked = val ?? null)"
                size="small"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="table-yui-kit__tr"
            v-for="(doc, inx) in state.sort_documents"
            :key="doc"
            @click="e => setDocs(doc, (e.target as HTMLElement).parentElement)"
            @dblclick="openDocs()"
          >
            <td class="table-yui-kit__td">
              {{ inx + 1 }}
            </td>
            <td class="table-yui-kit__td">
              {{ doc.name }}
            </td>
            <td class="table-yui-kit__td">
              <YCheckbox size="small" :checked="state.allChecked" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      @unmount_ava="unmount_ava"
    />
  </div>
  <YButton class="table-document__btn" disabled>
    <template v-slot:left-icon>
      <YIcon width="16" height="16" name="printer" />
    </template>
    Печать
  </YButton>
  <!--
    <div class="btn-control">
      <button
        class="btn-small"
        v-if="state.arhive_documents.length"
        @click="state.is_archive_show = !state.is_archive_show"
      >
        {{ state.is_archive_show ? 'Все файлы' : 'Файлы в архиве' }}
      </button>
      <button class="btn-small" @click="printOneDoc">Печать Выборочно</button>
      <button class="btn-small" @click="printAllDoc">Печать Всего</button>
    </div>
    -->
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { eSelectSpan } from '@/utils/methods';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { photoPreloadUrl, showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import { onMounted, reactive, watch } from 'vue';
import { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFiles: null,
  showModalFiles: false,
  allChecked: false,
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
  state.span_select = eSelectSpan(state.span_select, e, 'active');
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
div.table-yui-kit__border {
  margin-bottom: 0px;
  width: 31.5vw;
  overflow-x: hidden;
}
table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  table-layout: fixed;
}

.table-document {
  display: grid;
  gap: 10px;
}

.table-document__title {
  font-size: 18px;
  margin: 0;
  font-weight: 400;
  margin-bottom: 5px;
}

.table-document__btn {
  justify-self: end;
}
</style>
