<template>
  <div v-if="documents && documents.length">
    <div class="scroll-table">
      <h3>{{ title }}</h3>
      <table>
        <tr>
          <th>№</th>
          <th>Файл</th>
        </tr>
        <tr
          class="td-row"
          v-for="(doc, inx) in sort_documents"
          :key="doc"
          @click="e => setDocs(doc, e.target.parentElement)"
          @dblclick="openDocs(doc)"
        >
          <td class="center" :style="doc.ava ? 'background: orange;' : ''">
            {{ inx + 1 }}
          </td>
          <td :style="doc.ava ? 'background: orange;' : ''">
            {{ doc.name }}
          </td>
        </tr>
      </table>
      <OpensFile
        :parametrs="itemFiles"
        v-if="showModalFiles"
        :key="keyWhenModalGenerateFileOpen"
        @unmount_ava="unmount_ava"
      />
    </div>
    <div class="btn-control">
      <button
        class="btn-small"
        v-if="arhive_documents.length"
        @click="is_archive_show = !is_archive_show"
      >
        {{ is_archive_show ? 'Все файлы' : 'Файлы в архиве' }}
      </button>
      <button class="btn-small" @click="printOneDoc">Печать Выборочно</button>
      <button class="btn-small" @click="printAllDoc">Печать Всего</button>
    </div>
  </div>
</template>
<script>
import print from 'print-js';
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { photoPreloadUrl, showMessage } from '@/js';
import OpensFile from '@/components/FileBase/OpenFile';

export default {
  props: ['documents', 'title'],
  data() {
    return {
      itemFiles: null,
      showModalFiles: false,
      keyWhenModalGenerateFileOpen: random(1, 999),

      white_documents: [],
      arhive_documents: [],
      sort_documents: [],
      is_archive_show: false,

      span_select: null
    };
  },
  watch: {
    is_archive_show: function (val) {
      val
        ? (this.sort_documents = this.arhive_documents)
        : (this.sort_documents = this.white_documents);
    }
  },
  components: { OpensFile },
  methods: {
    unmount_ava(doc) {
      this.sort_documents = this.sort_documents.map(el => {
        if (el.id == doc.id) el.ava = doc.ava;
        return el;
      });
    },
    setDocs(dc, e) {
      this.span_select = eSelectSpan(this.span_select, e);
      this.itemFiles = dc;
    },
    openDocs() {
      this.showModalFiles = true;
      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    printOneDoc() {
      if (!this.itemFiles) return showMessage('', 'Выберите документ', 'w');
      photoPreloadUrl(
        { name: this.itemFiles.path },
        res => {
          if (!res) return false;
          let type = 'image';
          if (res.type != 'img' && res.typename != 'pdf') return false;
          if (res.typename == 'pdf') type = 'pdf';
          print({
            printable: `${PATH_TO_FILE_CDN}${this.itemFiles.path}`,
            type: type,
            imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
          });
        },
        true
      );
    },
    printAllDoc() {
      if (!this.white_documents.length)
        return showMessage('', 'Нет документов', 'w');
      const array_img = [];
      for (const doc of this.white_documents) {
        photoPreloadUrl(
          { name: doc.path },
          res => {
            if (res.type == 'img')
              array_img.push(`${PATH_TO_FILE_CDN}${doc.path}`);
          },
          true
        );
      }

      if (!array_img.length)
        return showMessage('', 'Нет объектов для печати', 'w');
      print({
        printable: array_img,
        type: 'image',
        imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
      });
    }
  },
  async mounted() {
    if (!this.$props.documents) return false;

    for (const doc of this.$props.documents) {
      if (doc.name.indexOf('_archive_v', 1) !== -1)
        this.arhive_documents.push(doc);
      else this.white_documents.push(doc);
    }
    this.sort_documents = this.white_documents;
  }
};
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
