<template>
  <div class="table-yui-kit__border table-yui-kit-with-scroll">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead table-file-head">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="52px">
            <div class="table-yui-kit__wrapper">
              <YCheckbox
                size="small"
                @update:modelValue="checked => checkContactsAll(checked)"
                :modelValue="isCheckedAll()"
              />
            </div>
          </th>
          <th class="table-yui-kit__th colored" width="250px">ФИО</th>
          <th class="table-yui-kit__th colored" width="285px">Компания</th>
          <th class="table-yui-kit__th colored" width="158px">E-mail</th>
          <th class="table-yui-kit__th colored" width="248px">Тип</th>
          <th class="table-yui-kit__th colored" width="134px">Дата создания</th>
        </tr>
        <tr class="table-yui-kit__tr">
          <td class="table-yui-kit__td table-yui-kit__td-search" colspan="6">
            <YSearch
              v-model="state.searchString"
              :placeholder="`Поиск по ФИО`"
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
          v-for="contact in state.allContacts"
          :key="contact.id"
          class="table-yui-kit__tr"
          @click="checkContact(contact.id)"
        >
          <td class="table-yui-kit__td center" width="52px" @click.stop>
            <div class="table-yui-kit__wrapper">
              <YCheckbox
                size="small"
                @update:modelValue="checkContact(contact.id)"
                :modelValue="isChecked(contact.id)"
              />
            </div>
          </td>

          <td class="table-yui-kit__td link" width="255px">
            <div class="table-yui-kit__flex">
              <span @click.stop="openContactInfo(contact.id)">
                {{ contact.initial }}
              </span>

              <span class="warning-block">
                <YIcon
                  v-if="contact.attention"
                  name="alert-triangle"
                  width="16"
                  height="16"
                />
              </span>
            </div>
          </td>

          <td class="table-yui-kit__td" width="290px">
            <ol v-if="contact.companies.length > 1">
              <li
                class="link"
                v-for="company in contact.companies"
                :key="company.id"
                @click.stop="viewCompany(company.id)"
              >
                <div class="company">
                  {{ company.name }}
                  <span class="warning-block small" v-if="company.attention">
                    <YIcon name="alert-triangle" width="16" height="16" />
                  </span>
                </div>
              </li>
            </ol>
            <p
              v-else-if="contact.companies.length"
              class="company link"
              @click.stop="viewCompany(contact.companies[0].id)"
            >
              {{ contact.companies[0].name }}
              <span
                class="warning-block small"
                v-if="contact.companies[0].attention"
              >
                <YIcon name="alert-triangle" width="16" height="16" />
              </span>
            </p>
          </td>

          <td class="table-yui-kit__td" width="160px">
            {{ getEmails(contact.requisites) }}
          </td>

          <td class="table-yui-kit__td" width="252px">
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
          <td class="table-yui-kit__td" width="130px">
            {{ new Date(contact.createdAt).toLocaleDateString('ru-RU') }}
          </td>
        </tr>
      </tbody>
    </table>

    <ModalContact
      v-if="state.showModal"
      :id="state.selectedContactId"
      @close="closeModal"
      @update="unmountUpdateContact"
    />

    <ModalCompany
      v-if="state.showCompanyModal"
      :id="state.selectedCompanyId"
      @close="closeCompanyModal"
      @unmount-update="unmountSaveCompany"
    />
    <Loader v-if="state.loader" />
  </div>

  <YTableNew ref="table" class="table-company" @unmount-scroll="callPagination">
    <template #colspan>
      <col width="52" />

      <col width="162" />

      <col width="515" />

      <col width="280" />

      <col width="130" />
    </template>

    <template #head>
      <YHeadTableRowNew>
        <YTableTh class="table-company__th">
          <div class="table-company__wrapper">
            <YCheckbox
              size="small"
              @update:modelValue="checked => checkContactsAll(checked)"
              :modelValue="isCheckedAll()"
            />
          </div>
        </YTableTh>

        <YTableTh class="table-company__th">ФИО</YTableTh>

        <YTableTh class="table-company__th">Компания</YTableTh>

        <YTableTh class="table-company__th">E-mail</YTableTh>

        <YTableTh class="table-company__th">Тип</YTableTh>

        <YTableTh class="table-company__th">Дата создания</YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="table-company__search"
        :placeholder="`Поиск по ИНН и наименованию`"
        @input="keySearch"
        show-history
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="contact in state.allContacts"
        :key="contact.id"
        class="table-yui-kit__tr"
        @click="checkContact(contact.id)"
      >
        <YTableTd class="table-company__td">
          <div class="table-company__wrapper">
            <YCheckbox
              size="small"
              @update:modelValue="checkContact(contact.id)"
              :modelValue="isChecked(contact.id)"
            />
          </div>
        </YTableTd>

        <YTableTd class="table-company__td">
          <span @click.stop="openContactInfo(contact.id)">
            {{ contact.initial }}
          </span>

          <span class="warning-block">
            <YIcon
              v-if="contact.attention"
              name="alert-triangle"
              width="16"
              height="16"
            />
          </span>
        </YTableTd>

        <YTableTd class="table-company__td">
          <ol v-if="contact.companies.length > 1">
            <li
              class="link"
              v-for="company in contact.companies"
              :key="company.id"
              @click.stop="viewCompany(company.id)"
            >
              <div class="company">
                {{ company.name }}
                <span class="warning-block small" v-if="company.attention">
                  <YIcon name="alert-triangle" width="16" height="16" />
                </span>
              </div>
            </li>
          </ol>

          <p
            v-else-if="contact.companies.length"
            class="company link"
            @click.stop="viewCompany(contact.companies[0].id)"
          >
            {{ contact.companies[0].name }}
            <span
              class="warning-block small"
              v-if="contact.companies[0].attention"
            >
              <YIcon name="alert-triangle" width="16" height="16" />
            </span>
          </p>
        </YTableTd>

        <YTableTd class="table-company__td">
          {{ getEmails(contact.requisites) }}
        </YTableTd>

        <YTableTd class="table-company__td">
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
        </YTableTd>

        <YTableTd class="table-company__td">
          {{ dateToFormat(contact.createdAt) }}
        </YTableTd>
      </YTableRowNew>

      <tr
        v-for="contact in state.allContacts"
        :key="contact.id"
        class="table-yui-kit__tr"
        @click="checkContact(contact.id)"
      >
        <td class="table-yui-kit__td" width="252px">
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
        <td class="table-yui-kit__td" width="130px">
          {{ new Date(contact.createdAt).toLocaleDateString('ru-RU') }}
        </td>
      </tr>
    </template>
  </YTableNew>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useContactsStore } from '@/stores/contacts';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { ITableContactProps } from '@/views/Contact/interfaces/interface';
import { getEmails } from '@/utils/requisites';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { dateToFormat, EnumCompanyType } from '@sep-erp-server/zod-shared';
import { IContactWithCompany } from '@/stores/interfaces/contacts';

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

const checkContact = (id: number) => {
  if (!isChecked(id)) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const unmountSaveCompany = async (companyId: number): Promise<void> => {
  const contactIds = state.allContacts
    .filter(c => c.companies.some(company => company.id === companyId))
    .map(c => c.id);

  await contactStore.updateContactInList(contactIds);
};

const unmountUpdateContact = async (
  contact: IContactWithCompany
): Promise<void> => {
  const id = contact.id;
  await contactStore.updateContactInList(id);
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
  await checkFirstOpenTable();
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
  state.currentPage += 1;
  const res = await updateData();
  return res;
};

const paginationWithLoad = async (): Promise<any> => {
  state.loader = true;
  const res = await paginationFetch();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationWithLoad,
    filesCount: state.allContactsCount,
    allFilesLength: state.allContacts.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

const openContactInfo = (id: number) => {
  state.selectedContactId = id;
  state.showModal = true;
};

const checkFirstOpenTable = async (): Promise<void> => {
  if (tbodyRef.value) {
    const clientHeight = tbodyRef.value.clientHeight;

    const children = tbodyRef.value.children;
    const tr = children[0];

    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationFetch();
      }
    }
  }
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  await checkFirstOpenTable();
  state.loader = false;
  state.params = JSON.parse(JSON.stringify(props.params));
});

watch(
  () => props.params,
  async () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    await updateData();
    await checkFirstOpenTable();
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
    --offset-height: -130px;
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

  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  word-break: break-all;
}

.link {
  cursor: pointer;
  color: var(--blue1);
  text-decoration: underline;
  text-decoration-skip-ink: none;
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

.table-yui-kit__wrapper {
  display: flex;
  justify-content: center;
}

.table-yui-kit__flex {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
</style>
