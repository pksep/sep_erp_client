<template>
  <div class="table-yui-kit__border table-yui-kit-with-scroll">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead table-file-head">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="52">
            <YCheckbox
              size="small"
              @update:modelValue="checked => checkContactsAll(checked)"
              :modelValue="isCheckedAll()"
            />
          </th>
          <th class="table-yui-kit__th colored" width="20%">ФИО</th>
          <th class="table-yui-kit__th colored" width="25%">Компания</th>
          <th class="table-yui-kit__th colored" width="14%">E-mail</th>
          <th class="table-yui-kit__th colored" width="19%">Тип</th>
          <th class="table-yui-kit__th colored" width="130">Дата создания</th>
        </tr>
        <tr class="table-yui-kit__tr">
          <td class="table-yui-kit__td table-yui-kit__td-search" colspan="6">
            <YSearch
              v-model="state.searchString"
              :placeholder="`Поиск по ИНН и Наименованию`"
              @input="keySearch"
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
          v-for="contact in state.allContacts"
          :key="contact.id"
          class="table-yui-kit__tr"
          @dblclick="openContactInfo(contact.id)"
        >
          <td class="table-yui-kit__td center" width="52">
            <YCheckbox
              size="small"
              @update:modelValue="checked => checkContact(contact.id, checked)"
              :modelValue="isChecked(contact.id)"
            />
          </td>
          <td class="table-yui-kit__td" width="20%">{{ contact.initial }}</td>
          <td class="table-yui-kit__td" width="25%">
            <ol v-if="contact.companies.length > 1">
              <li
                class="company"
                v-for="company in contact.companies"
                :key="company.id"
                @click="viewCompany(company.id)"
              >
                {{ company.name }}
              </li>
            </ol>
            <p
              v-else
              class="company"
              @click="viewCompany(contact.companies[0].id)"
            >
              {{ contact.companies[0].name }}
            </p>
            <span class="warning-block small" v-if="contact.attention">
              <YIcon name="alert-triangle" width="16" height="16" />
            </span>
          </td>
          <td class="table-yui-kit__td" width="14%">
            {{ getEmails(contact.requisites) }}
          </td>
          <td class="table-yui-kit__td" width="19%">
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
          <td class="table-yui-kit__td" width="130">
            {{ new Date(contact.createdAt).toLocaleDateString('ru-RU') }}
          </td>
        </tr>
      </tbody>
    </table>

    <ModalContact
      v-if="state.showModal"
      :id="state.selectedContactId"
      @close="closeModal"
    />

    <ModalCompany
      v-if="state.showCompanyModal"
      :id="state.selectedCompanyId"
      @close="closeCompanyModal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useContactsStore } from '@/stores/contacts';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { ITableContactProps } from '@/views/Contact/interfaces/interface';
import { getEmails } from '@/utils/requisites';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

const contactStore = useContactsStore();

const emit = defineEmits(['select']);

const props = withDefaults(defineProps<ITableContactProps>(), {
  params: () => ({
    isSortedByAttention: false,
    isSortedByDate: false
  })
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  allContacts: computed(() => contactStore.allContacts),
  allContactsCount: computed(() => contactStore.allContactsCount),
  selectedContactId: null,
  selectedCompanyId: null,
  showModal: false,
  showCompanyModal: false,
  checkedIds: [],
  params: null
});

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const isChecked = (id: number) => state.checkedIds.includes(id);

const checkContact = (id: number, checked: boolean) => {
  if (checked) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const isCheckedAll = () => {
  return (
    state.allContacts.length === state.checkedIds.length &&
    state.allContacts.length > 0
  );
};

const checkContactsAll = (checked: boolean) => {
  if (checked) {
    state.checkedIds = state.allContacts.map(c => c.id);
  } else {
    state.checkedIds = [];
  }

  emit('select', state.checkedIds);
};

const closeModal = () => {
  state.selectedContactId = null;
  state.showModal = false;
};

const viewCompany = id => {
  state.selectedCompanyId = id;
  state.showCompanyModal = true;
};

const closeCompanyModal = () => {
  state.selectedCompanyId = null;
  state.showCompanyModal = false;
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async (): Promise<void> => {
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

const openContactInfo = (id: number) => {
  state.selectedContactId = id;
  state.showModal = true;
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  state.loader = false;
  state.params = JSON.parse(JSON.stringify(props.params));
});

watch(
  () => props.params,
  () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    updateData();
  },
  { deep: true }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

div.table-yui-kit__border {
  overflow: visible;

  & tbody.table-yui-kit__tbody.table-file-body {
    --width: calc(100vw - 780px);
    height: calc(100vh - 400px);
  }

  & tr.table-yui-kit__tr {
    background-color: transparent;
  }

  & tr.table-yui-kit__tr:nth-child(2n + 1) {
    background-color: var(--blue15);
  }
}

table.table-yui-kit td.center {
  text-align: center;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 7px 8px;

  .warning-block {
    margin-top: 1px;
  }
}

.table-yui-kit__td ol {
  padding-left: 16px;
}

.company {
  margin: 0;
  cursor: pointer;
  color: var(--blue1);
  text-decoration: underline;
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
