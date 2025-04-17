<template>
  <div data-testid="LibbaryPage-Container">
    <h3 data-testid="LibbaryPage-Title">14. Разделы библиотеки</h3>
    <div class="cont">
      <table data-testid="LibbaryPage-Table">
        <thead data-testid="LibbaryPage-TableHead">
          <tr data-testid="LibbaryPage-TableHeadRow">
            <th data-testid="LibbaryPage-TableHead-Number">№</th>
            <th
              class="width-350"
              data-testid="LibbaryPage-TableHead-ChapterName"
            >
              Наименование раздела
            </th>
          </tr>
        </thead>
        <tbody data-testid="LibbaryPage-TableBody">
          <tr
            class="td-row"
            v-for="(chapt, inx) of state.getChapter"
            @click="selected(chapt)"
            :key="chapt.id"
            :data-testid="`LibbaryPage-TableBody-ChapterRow${chapt.id}`"
          >
            <td data-testid="LibbaryPage-TableBody-ChapterNumber">
              {{ inx + 1 }}
            </td>
            <td data-testid="LibbaryPage-TableBody-ChapterName">
              {{ chapt.name }}
            </td>
          </tr>
        </tbody>
      </table>
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="LibbaryPage-ButtonControl"
      >
        <button
          class="btn-small btn-add"
          @click="create"
          data-testid="LibbaryPage-Button-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit"
          data-testid="LibbaryPage-Button-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove"
          data-testid="LibbaryPage-Button-Delete"
        >
          Удалить
        </button>
      </div>
    </div>
    <ModalAddEdit
      :key="state.keyGenerateModal"
      v-if="state.showGenerateModal"
      :type="state.type_open"
      :chapter="state.chapter_selected"
      @unmount="unmount_chapter"
      :data-testid="`LibbaryPage-ModalAddEdit${state.showGenerateModal}`"
    />
    <Loader v-if="state.loader" data-testid="LibbaryPage-Loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive } from 'vue';
import ModalAddEdit from '@/components/Library/ModalAddEdit.vue';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';

const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const state = reactive({
  keyGenerateModal: random(1, 999),
  showGenerateModal: false,
  chapter_selected: null,
  type_open: 'create' as 'edit' | 'create',

  loader: false,

  getChapter: computed(() => libraryStore.getChapter),

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'libraryChapter',
      true
    )
  )
});

const unmount_chapter = async () => {
  state.loader = true;
  await libraryStore.getAllChapter();
  state.loader = false;
};

const create = () => {
  state.keyGenerateModal = random(1, 999);
  state.showGenerateModal = true;
  state.type_open = 'create';
};

const edit = () => {
  if (!state.chapter_selected) return false;

  state.keyGenerateModal = random(1, 999);
  state.showGenerateModal = true;
  state.type_open = 'edit';
};

const remove = async () => {
  if (!state.chapter_selected) return false;

  state.loader = true;
  await libraryStore.removeChapter(state.chapter_selected.id);
  state.loader = false;
};

const selected = chapted => {
  state.chapter_selected = chapted;
};

onMounted(async () => {
  state.loader = true;
  await libraryStore.getAllChapter();
  state.loader = false;
});
</script>
