<template>
  <div>
    <div class="select_contact_filters">
      <FilterType
        label="По типу:"
        placeholder="Тип:"
        is="companyType"
        @change="unmountFilterTypes"
      />
      <Filter
        class="base_contact__content__filter_component"
        @unmount="unmountFilterParams"
        label="По особенностям:"
        disable-sort-by-own
      />
    </div>

    <div class="select_contact_table">
      <div class="table-yui-kit__border table-yui-kit-with-scroll">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead table-file-head">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored center" width="52">
                <YCheckbox
                  size="small"
                  @update:modelValue="checked => checkFileAll(checked)"
                  :modelValue="isCheckedAll()"
                />
              </th>
              <th class="table-yui-kit__th colored" width="677">
                Наименование
              </th>
              <th class="table-yui-kit__th colored" width="302">
                Тип компании
              </th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td
                colspan="3"
                class="table-yui-kit__td table-yui-kit__td-search"
              >
                <YSearch
                  placeholder="Поиск по наименованию"
                  v-model="state.searchString"
                  @input="keySearch"
                  show-history
                />
              </td>
            </tr>
          </thead>

          <tbody
            class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
            @scroll="e => nextTick(() => callPagination(e))"
            ref="tbodyRef"
          >
            <tr
              v-for="contact in filteredContacts"
              :key="contact.id"
              class="table-yui-kit__tr"
              @click="checkContact(contact)"
            >
              <td class="table-yui-kit__td center" width="52" @click.stop>
                <YCheckbox
                  size="small"
                  @update:modelValue="checkContact(contact)"
                  :modelValue="isChecked(contact.id)"
                />
              </td>
              <td class="table-yui-kit__td" width="677">
                {{ contact.initial }}
                <span class="warning-block small" v-if="contact.attention">
                  <YIcon name="alert-triangle" width="16" height="16" />
                </span>
              </td>
              <td class="table-yui-kit__td" width="302">
                <div class="badges">
                  <YBadges
                    v-if="contact.type?.includes(EnumCompanyType.buyer)"
                    text="Покупатель"
                    type="green"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="contact.type?.includes(EnumCompanyType.provider)"
                    text="Поставщик"
                    type="blue"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="contact.type?.includes(EnumCompanyType.dealer)"
                    text="Дилер"
                    type="violet"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="!contact.type || contact.type?.length === 0"
                    text="Не выбрано"
                    type="orange"
                    readonly
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <YButton
      size="small"
      class="add_button"
      @click="setSelected"
      :disabled="!state.checkedContacts.length"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useContactsStore } from '@/stores/contacts';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { ISelectContactTableProps } from '@/components/Contact/interfaces/interface';
import { EnumCompanyType, ModelContact } from '@sep-erp-server/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import Filter from '@/UI/Filter.vue';

const contactStore = useContactsStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ISelectContactTableProps>(), {
  selectedContacts: () => []
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  allContacts: computed(() => contactStore.allContacts),
  allContactsCount: computed(() => contactStore.allContactsCount),
  checkedContacts: [],
  selectedContacts: [],
  params: null
});

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const filteredContacts = computed(() =>
  state.allContacts.filter(
    p => !state.selectedContacts.some(s => s.id === p.id)
  )
);

const unmountFilterParams = async (params): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };
  await updateData();
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  await updateData();
};

const isChecked = (id: number) => state.checkedContacts.some(p => p.id === id);

const checkContact = (contact: ModelContact) => {
  if (!isChecked(contact.id)) {
    state.checkedContacts = [...state.checkedContacts, contact];
  } else {
    state.checkedContacts = [
      ...state.checkedContacts.filter(p => p.id !== contact.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedContacts.length === filteredContacts.value.length &&
    filteredContacts.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedContacts = [...filteredContacts.value];
  } else {
    state.checkedContacts = [];
  }
};

const setSelected = () => {
  state.selectedContacts = [
    ...state.selectedContacts,
    ...state.checkedContacts
  ];
  emit('select', state.selectedContacts);
  state.checkedContacts = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async () => {
  await contactStore.fetchAllContactsPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  if (state.currentPage === 0) {
    tbodyRef.value.scrollTop = 1;
  }
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.allContactsCount,
    allFilesLength: state.allContacts.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll',
    el: document
  });
};

onMounted(async () => {
  state.loader = true;
  state.selectedContacts = props.selectedContacts;
  await updateData();
  state.loader = false;
});

watch(
  () => props.selectedContacts,
  () => {
    state.selectedContacts = props.selectedContacts;
  }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.select_contact_filters {
  display: grid;
  gap: 15px;
}

.select_contact_table {
  margin-top: 15px;
  background-color: #f8f9fd;
  border-radius: 5px;
  padding: 12px;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
  background-color: var(--white);
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 8px;
  height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(table.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 1030px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}
</style>
