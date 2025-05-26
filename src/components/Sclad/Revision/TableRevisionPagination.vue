<template>
  <div
    class="main_container__table-content"
    @scroll="callPagination"
    :data-testid="props.dataTestid"
  >
    <Loader v-if="state.loader" data-testid="TableRevisionPagination-Loader" />
    <table class="table-base-detal" data-testid="TableRevisionPagination-Table">
      <thead>
        <tr data-testid="TableRevisionPagination-TableHead-RowCount">
          <th
            colspan="4"
            style="font-size: 12px"
            data-testid="TableRevisionPagination-TableHead-Count"
          >
            Кол-во: {{ props.totalCount }}
          </th>
        </tr>
      </thead>
      <tbody
        class="fixed_table_10"
        data-testid="TableRevisionPagination-TableBody-Header"
      >
        <tr data-testid="TableRevisionPagination-TableRow-Header">
          <th
            :colspan="props.typeObject === EntityTypes.product ? '3' : '2'"
            scope="col"
            data-testid="TableRevisionPagination-TableHead-Title"
          >
            {{ props.title }}
          </th>
          <th
            colspan="2"
            scope="col"
            data-testid="TableRevisionPagination-TableHead-Quantity"
          >
            Количество
          </th>
        </tr>
        <tr data-testid="TableRevisionPagination-TableRow-Columns">
          <th
            v-if="props.typeObject === EntityTypes.material"
            data-testid="TableRevisionPagination-TableHead-type"
          >
            Тип
          </th>
          <th
            v-if="props.typeObject === EntityTypes.product"
            data-testid="TableRevisionPagination-TableHead-FactoryNumber"
          >
            Заводской номер
          </th>
          <th
            v-if="props.typeObject !== EntityTypes.material"
            data-testid="TableRevisionPagination-TableHead-Designation"
          >
            Обозначение
          </th>
          <th data-testid="TableRevisionPagination-TableHead-Name">
            Наименование
          </th>
          <th data-testid="TableRevisionPagination-TableHead-Current">
            Текущее
          </th>
          <th data-testid="TableRevisionPagination-TableHead-Actual">
            Фактическое
          </th>
        </tr>
        <tr data-testid="TableRevisionPagination-SearchRow">
          <td
            :colspan="props.typeObject === EntityTypes.product ? '5' : '4'"
            data-testid="TableRevisionPagination-TableData-Search"
          >
            <Search
              :placeholder="props.searchStringPlaceholder"
              @unmount="keySearch"
              data-testid="TableRevisionPagination-SearchInput"
            />
          </td>
        </tr>
      </tbody>
      <tbody data-testid="TableRevisionPagination-TableBody">
        <tr
          v-for="item in props.items"
          :key="item.id"
          class="td-row"
          :data-testid="`TableRevisionPagination-TableRow-Item${item.id}`"
        >
          <td
            v-if="props.typeObject === EntityTypes.material"
            @click="
              e =>
                setObjectDblClick(item, (e.target as HTMLElement).parentElement)
            "
            data-testid="TableRevisionPagination-TableData-Type"
          >
            {{ item?.material?.name }}
          </td>
          <td
            v-if="props.typeObject === EntityTypes.product"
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
            data-testid="TableRevisionPagination-TableData-FactoryNumber"
          >
            {{ item.designation }}
            <DiscontinuedIcon v-if="item.discontinued" />
          </td>
          <td
            v-if="props.typeObject !== EntityTypes.material"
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
            data-testid="TableRevisionPagination-TableData-Designation"
          >
            {{ item.articl || item.designation }}
            <DiscontinuedIcon v-if="item.discontinued" />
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
            data-testid="TableRevisionPagination-TableData-Name"
          >
            {{ item.name
            }}<span
              class="exclamation_item"
              v-if="item.attention"
              data-testid="TableRevisionPagination-span-Attention"
              >!</span
            >
            <DiscontinuedIcon v-if="item.discontinued" />
          </td>
          <td
            class="center"
            data-testid="TableRevisionPagination-TableData-Current"
          >
            {{ item?.update_kolvo || item.quantity }}
          </td>
          <td
            class="center"
            data-testid="TableRevisionPagination-TableData-Actual"
          >
            <div
              class="edit_pen"
              :contenteditable="true"
              @keyup.enter="e => updateKolvo(item, e)"
              data-testid="TableRevisionPagination-EditPen"
            >
              {{ item.quantity }}
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <ModalPromptMini
      v-if="state.keyPromptModal"
      :key="state.keyPromptModal"
      :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
      @unmount="unmount_prompt"
      :data-testid="`TableRevisionPagination-ModalPrompt${state.keyPromptModal}`"
    />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalPromptMini from '@/UI/ModalPromptMini.vue';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { ITableRevisionPaginationProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { useScladStore } from '@/stores/sclad';
import { handleScroll } from '@/utils/pagination';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalStore } from '@/stores/detal';
import { useRoute } from 'vue-router';
import { GetRemainsDto } from '@/stores/dto/sclad/get-remains.dto';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const route = useRoute();

const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const authStore = useAuthStore();
const scladStore = useScladStore();
const props = withDefaults(defineProps<ITableRevisionPaginationProps>(), {
  totalCount: 0,
  items: () => [],
  isTypeChanged: true
});
const emit = defineEmits([
  'unmount_click',
  'unmount',
  'unmount_dbl_click',
  'unmount_clear_data'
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
  emit('unmount_clear_data');
};

const clickItem = data => {
  state.tr = eSelectSpan(state.tr, data.e);
  emit('unmount_click', data);
};

const setObjectDblClick = async (item, e) => {
  state.selected = item;
  state.tr = eSelectSpan(state.tr, e);
  if (!item.id) return false;
  emit('unmount_dbl_click', item);
};

const keySearch = async str => {
  clearPaginationData();
  state.searchString = str.trim();
  await updateData();
};

const updateData = async (entityId: number = null) => {
  state.loader = true;
  const paginationData: GetRemainsDto = {
    page: state.page,
    searchString: state.searchString,
    typeObject: props.typeObject
  };

  if (entityId) paginationData.entityId = entityId;

  const result = await scladStore.fetchRemainsPagination(paginationData);

  if (props.typeObject === EntityTypes.detal) {
    detalStore.addDetalPagination(result);
  } else if (props.typeObject === EntityTypes.product) {
    productStore.addProductsPagination(result);
  } else if (props.typeObject === EntityTypes.cbed) {
    cbedStore.addAllCbedPagination(result);
  } else if (props.typeObject === EntityTypes.material) {
    materialStore.pushAllMaterialsPagination(result);
  }

  state.loader = false;
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.totalCount,
    allFilesLength: props.items.length,
    state: state,
    scrollElement: '.main_container__table-content'
  });
};

onMounted(async () => {
  let entityId = null;
  emit('unmount_clear_data');
  state.type_object = props.typeObject;
  if (
    route.params.entityId !== 'null' &&
    route.params.entityType === props.typeObject &&
    !props.isTypeChanged
  )
    entityId = Number(route.params.entityId);

  await updateData(entityId);
});
</script>

<style scoped>
.main_container__table-content {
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
