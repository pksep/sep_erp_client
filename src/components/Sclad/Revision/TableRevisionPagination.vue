<template>
  <div class="table_content" @scroll="callPagination">
    <Loader v-if="state.loader" />
    <table class="table-base-detal">
      <tr>
        <th colspan="4" style="font-size: 12px">
          Кол-во: {{ props.totalCount }}
        </th>
      </tr>
      <tbody class="fixed_table_10">
        <tr>
          <th
            :colspan="props.typeObject === revisionObject.product ? '3' : '2'"
            scope="col"
          >
            {{ props.title }}
          </th>
          <th colspan="2" scope="col">Количество</th>
        </tr>
        <tr>
          <th v-if="props.typeObject === revisionObject.material">Тип</th>
          <th v-if="props.typeObject === revisionObject.product">
            Заводской номер
          </th>
          <th v-if="props.typeObject !== revisionObject.material">Артикул</th>
          <th>Наименование</th>
          <th>Текущее</th>
          <th>Фактическое</th>
        </tr>
        <tr>
          <td
            :colspan="props.typeObject === revisionObject.product ? '5' : '4'"
          >
            <Search
              :placeholder="props.searchStringPlaceholder"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </tbody>
      <tr v-for="item in props.items" :key="item" class="td-row">
        <td
          v-if="props.typeObject === revisionObject.material"
          @click="
            e =>
              setObjectDblClick(item, (e.target as HTMLElement).parentElement)
          "
        >
          {{ item?.material?.name }}
        </td>
        <td
          v-if="props.typeObject === revisionObject.product"
          @click="
            e => {
              clickItem({
                item,
                e: (e.target as HTMLElement).parentElement
              });
            }
          "
          @dblclick="
            e =>
              setObjectDblClick(item, (e.target as HTMLElement).parentElement)
          "
        >
          {{ item.fabricNumber }}
        </td>
        <td
          v-if="props.typeObject !== revisionObject.material"
          @click="
            e => {
              clickItem({
                item,
                e: (e.target as HTMLElement).parentElement
              });
            }
          "
          @dblclick="
            e =>
              setObjectDblClick(item, (e.target as HTMLElement).parentElement)
          "
        >
          {{ item.articl }}
        </td>
        <td
          @click="
            e => {
              clickItem({
                item,
                e: (e.target as HTMLElement).parentElement
              });
            }
          "
          @dblclick="
            e =>
              setObjectDblClick(item, (e.target as HTMLElement).parentElement)
          "
        >
          {{ item.name }}
          <span class="exclamation_item" v-if="item.attention">!</span>
        </td>
        <td class="center">{{ item?.update_kolvo || item.quantity }}</td>
        <td class="center">
          <div
            class="edit_pen"
            :contenteditable="true"
            @keyup.enter="e => updateKolvo(item, e)"
          >
            {{ item.quantity }}
          </div>
        </td>
      </tr>
    </table>

    <ModalPromptMini
      v-if="state.keyPromptModal"
      :key="state.keyPromptModal"
      :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
      @unmount="unmount_prompt"
    />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@/utils/methods';
import ModalPromptMini from '@/UI/ModalPromptMini';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { ITableRevisionPaginationProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { revisionObject } from '@/utils/enum';
import { useScladStore } from '@/stores/sclad';
import { handleScroll } from '@/utils/pagination';

const authStore = useAuthStore();
const scladStore = useScladStore();

const props = withDefaults(defineProps<ITableRevisionPaginationProps>(), {
  totalCount: 0,
  items: () => [],
  typeObject: revisionObject.none
});
const emit = defineEmits([
  'unmount_click',
  'unmount',
  'dbl_click_function',
  'clearData'
]);

const state = reactive({
  isScrolling: false,
  tr: null,
  update_kolvo: null,
  keyPromptModal: null,
  selected: null,
  type_object: null,
  page: 0,
  loader: false,
  searchString: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'revision', true)
  )
});
const { updateKolvo, unmount_prompt } = useRevisionTable(state, emit);

watch(
  () => props.typeObject,
  async () => {
    clearPaginationData();
    await updateData();
  }
);

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
  emit('clearData');
};

const clickItem = data => {
  state.tr = eSelectSpan(state.tr, data.e);
  emit('unmount_click', data);
};

const setObjectDblClick = async (item, e) => {
  state.selected = item;
  state.tr = eSelectSpan(state.tr, e);
  if (!item.id) return false;
  emit('dbl_click_function', item);
};

const keySearch = async str => {
  clearPaginationData();
  state.searchString = str.trim();
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await scladStore.fetchRemainsPagination({
    page: state.page,
    searchString: state.searchString,
    typeObject: props.typeObject
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    props.totalCount,
    props.items.length,
    changeScroll,
    state.isScrolling,
    '.table_content',
    document
  );
};

onMounted(async () => {
  emit('clearData');
  state.type_object = props.typeObject;
  await updateData();
});
</script>

<style>
.table_content {
  min-width: 800px !important;
  height: 700px;
  overflow: auto;
  display: block;
}
.edit_pen {
  border-bottom: 1px solid rgb(105, 105, 105);
  height: 20px;
}
</style>
