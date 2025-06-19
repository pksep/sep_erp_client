<template>
  <div class="select_file_table" :data-testid="props.dataTestid">
    <div
      class="table-yui-kit__border table-yui-kit-with-scroll"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table
        ref="tableRef"
        class="table-yui-kit"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="table-yui-kit__thead table-file-head"
          :data-testid="`${props.dataTestid}-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored table-yui-kit__center"
              width="52px"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="table-yui-kit__warpper"
                :data-testid="`${props.dataTestid}-Checkbox-Wrapper`"
              >
                <YCheckbox
                  size="small"
                  @update:model-value="checked => checkFileAll(checked)"
                  :model-value="isCheckedAll()"
                  :data-testid="`${props.dataTestid}-Thead-Checkbox`"
                />
              </div>
            </th>

            <th
              :data-testid="`${props.dataTestid}-Thead-Number`"
              class="table-yui-kit__th colored"
              width="68px"
            >
              №
            </th>

            <th
              class="table-yui-kit__th colored"
              width="104px"
              :data-testid="`${props.dataTestid}-Thead-Type`"
            >
              Тип
            </th>

            <th
              class="table-yui-kit__th colored"
              width="395px"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </th>

            <th
              class="table-yui-kit__th colored"
              width="104px"
              :data-testid="`${props.dataTestid}-Thead-Date`"
            >
              Дата
            </th>

            <th
              class="table-yui-kit__th colored"
              width="206px"
              :data-testid="`${props.dataTestid}-Thead-Note`"
            >
              Примечание
            </th>
          </tr>
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-TableRow-Search`"
          >
            <td
              colspan="6"
              class="table-yui-kit__td table-yui-kit__td-search"
              :data-testid="`${props.dataTestid}-TableCell-Search`"
            >
              <YSearch
                placeholder="Поиск по наименованию"
                v-model="state.searchData"
                show-history
                :data-testid="`${props.dataTestid}-Search`"
                @enter="handleSearch"
              />
            </td>
          </tr>
        </thead>

        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          ref="tbodyRef"
          @scroll="e => nextTick(() => callPagination(e))"
          :data-testid="`${props.dataTestid}-Tbody`"
        >
          <tr
            v-for="(file, inx) in state.documents"
            :key="file.id"
            @dblclick="dbEvent(file)"
            @click="
              () =>
                checkFile(
                  file,
                  !state.checkedDocuments.some(p => p.id === file.id)
                )
            "
            :class="['table-yui-kit__tr', { ban: file.ban, ava: file.ava }]"
            :data-testid="`${props.dataTestid}-Tbody-TableRow${file.id}`"
          >
            <td
              class="table-yui-kit__td center"
              width="52px"
              @dblclick.stop
              @click.stop
              :data-testid="`${props.dataTestid}-Tbody-Checkbox${file.id}`"
            >
              <div
                class="table-yui-kit__warpper"
                :data-testid="`${props.dataTestid}-Checkbox-Wrapper${file.id}`"
              >
                <YCheckbox
                  size="small"
                  @update:model-value="checked => checkFile(file, checked)"
                  :model-value="
                    state.checkedDocuments.some(p => p.id === file.id)
                  "
                  :data-testid="`${props.dataTestid}-Checkbox${file.id}`"
                />
              </div>
            </td>

            <td
              class="table-yui-kit__td center"
              width="68px"
              :data-testid="`${props.dataTestid}-Number${file.id}`"
            >
              {{ inx + 1 }}
            </td>

            <td
              class="table-yui-kit__td"
              width="104px"
              :data-testid="`${props.dataTestid}-Type${file.id}`"
            >
              {{ file.type }}
            </td>

            <td
              class="table-yui-kit__td table-yui-kit__td-left"
              width="395px"
              :data-testid="`${props.dataTestid}-Name${file.id}`"
            >
              {{ file.name }}
            </td>

            <td
              class="table-yui-kit__td"
              width="104px"
              :data-testid="`${props.dataTestid}-Date${file.id}`"
            >
              {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
            </td>

            <td
              class="table-yui-kit__td table-yui-kit__td-left"
              width="206px"
              :data-testid="`${props.dataTestid}-Description${file.id}`"
            >
              {{ file.description }}
            </td>
          </tr>
          <tr
            class="table-yui-kit__empty"
            :data-testid="`${props.dataTestid}-EmptyRow`"
          ></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { getReversDate, ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive, ref, nextTick, watch, onMounted } from 'vue';
import { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITableDocumentProps>(), {
  documents: () => [],
  dataTestid: 'SelectFileTable'
});
const emit = defineEmits(['dbPushFile', 'keySearch', 'pagination', 'select']);

const state = reactive({
  td: null,
  searchData: '',
  checkedDocuments: [],
  documents: []
});

const tableRef = ref<HTMLTableElement | null>(null);
const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const getDateRevers = date => {
  return getReversDate(date).date;
};

const dbEvent = file => {
  emit('dbPushFile', file);
};

const getScrollValue = () => {
  if (!tbodyRef.value) return;
  return tbodyRef.value.scrollTop;
};

const callPagination = (event: Event): void => {
  if (getScrollValue() > 100) {
    emit('pagination', event);
  }
};

const checkFile = (file: ModelDocuments, checked: boolean) => {
  if (checked) {
    state.checkedDocuments = [...state.checkedDocuments, file];
  } else {
    state.checkedDocuments = [
      ...state.checkedDocuments.filter(p => p.id !== file.id)
    ];
  }

  emit('select', state.checkedDocuments);
};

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

  emit('select', state.checkedDocuments);
};

const scrollToTop = (): void => {
  if (!tbodyRef.value) return;
  tbodyRef.value.scrollTop = 1;
};

const handleSearch = (): void => {
  emit('keySearch', state.searchData);
};

watch(
  () => props.documents,
  () => {
    state.documents = props.documents;
    state.checkedDocuments = [];
  }
);

onMounted(() => {
  state.documents = props.documents;
});

defineExpose({
  scrollToTop
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.select_file_table {
  background-color: #f8f9fd;
  border-radius: 5px;
}

table.table-yui-kit {
  table-layout: fixed;
  border: none;
  width: 100%;
}

div.table-yui-kit__border {
  margin: 15px;
  box-sizing: content-box;
  overflow-x: unset;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 11px 8px;
}

table.table-yui-kit td.table-yui-kit__td.center {
  text-align: center;
}

table.table-yui-kit th.table-yui-kit__th {
  font-size: 14px;
  color: #1d2433;
  padding: 13px 8px;
  height: 66px;
}

table.table-yui-kit tbody {
  tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
    border-bottom: 0.5px solid #e0e0e0;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e0e0e0 !important;
  }

  &:hover,
  &.active {
    cursor: pointer;
    background-color: var(--blue21) !important;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  &.ava:hover {
    background-color: #ffebc1 !important;
  }

  &.ava.active {
    background-color: #ffebc1 !important;
  }

  &.ban:hover {
    background-color: #ffd3ca !important;
  }

  &.ban.active {
    background-color: #ffd3ca !important;
  }
}

.table-yui-kit__td-search {
  padding: 5px !important;
  overflow: initial !important;
}

table.table-yui-kit {
  background: var(--white);

  & tr.table-yui-kit__tr:has(td.table-yui-kit__td-search):hover {
    --background: var(--white);
    background: var(--background) !important;
  }
}

:deep(table.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 930px;
}

:deep(.checkbox-yui-kit) {
  cursor: pointer;
}

.table-yui-kit__center {
  vertical-align: center;

  & .checkbox-yui-kit {
    margin-top: 7px;
  }
}

.table-yui-kit__warpper {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
