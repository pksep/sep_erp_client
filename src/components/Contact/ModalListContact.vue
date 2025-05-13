<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-contacts right-menu-modal"
    :data-testid="`${props.dataTestid}`"
  >
    <div
      class="modal-contacts-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Компании</h3>

      <SelectContactTable
        @select="selectContact"
        :selected-contacts="state.selectedContacts"
        :data-testid="`${props.dataTestid}-SelectContactTable`"
      />

      <table
        class="table-yui-kit"
        v-if="state.selectedContacts.length > 0"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="table-yui-kit__thead"
          :data-testid="`${props.dataTestid}-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              :data-testid="`${props.dataTestid}-Thead-Name`"
              width="765"
            >
              Наименование
            </th>
            <th
              class="table-yui-kit__th colored"
              width="50"
              :data-testid="`${props.dataTestid}-Thead-Remove`"
            ></th>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody"
          :data-testid="`${props.dataTestid}-TableCell-Tbody`"
        >
          <tr
            class="table-yui-kit__tr"
            v-for="contact of state.selectedContacts"
            :key="contact.id"
            :data-testid="`${props.dataTestid}-TableRow`"
          >
            <td
              class="table-yui-kit__td table-yui-kit__td-left"
              :data-testid="`${props.dataTestid}-TableCell-Initial`"
            >
              {{ contact.initial
              }}<span class="warning-block small" v-if="contact.attention">
                <YIcon name="alert-triangle" width="16" height="16" />
              </span>
            </td>
            <td
              class="table-yui-kit__td center"
              @click="unselect(contact.id)"
              :data-testid="`${props.dataTestid}-TableCell-Delete${contact.id}`"
            >
              <YButton
                type="ghost"
                size="small"
                :data-testid="`${props.dataTestid}-Button-Delete${contact.id}`"
              >
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </table>

      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Button-Section`"
        >
          <YButton
            @click="closeModal"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
          >
            Отменить
          </YButton>
          <YButton
            @click="unmountContacts"
            :data-testid="`${props.dataTestid}-Button-Add`"
          >
            Добавить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import SelectContactTable from '@/components/Contact/SelectContactTable.vue';
import { ModelContact } from '@sep-erp-server/zod-shared';

type ModalListContact = {
  defaultContacts: ModelContact[];
  dataTestid: string;
};

const props = withDefaults(defineProps<ModalListContact>(), {
  defaultContacts: () => [],
  dataTestid: 'ModalListContact'
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedContacts: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('contactBase', 'changeEverything')
  )
});

const selectContact = (contacts: ModelContact[]) => {
  state.selectedContacts = [...contacts];
};

const unselect = (id: number) => {
  state.selectedContacts = state.selectedContacts.filter(p => p.id !== id);
};

const unmountContacts = () => {
  emits('change', state.selectedContacts);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('unmount');
  }, 100);
};

onMounted(async () => {
  state.selectedContacts = props.defaultContacts;
  state.openModal = true;
});
</script>

<style scoped>
.modal-contacts {
  width: 1123px;
  height: 100%;
  overflow-y: scroll;

  & .modal-contacts-content {
    display: grid;
    justify-items: left;
    gap: 15px;
    padding: 30px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }

  & .modal-contacts-content:after {
    content: '';
    display: block;
    height: 97px;
  }
}

table.table-yui-kit {
  margin-top: 20px;

  & th.table-yui-kit__th {
    font-size: 14px;
  }

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 1056px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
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
