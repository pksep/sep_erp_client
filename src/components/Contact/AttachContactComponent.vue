<template>
  <div class="attach-contact-component">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="68">№</th>
          <th class="table-yui-kit__th colored" width="284">ФИО</th>
          <th class="table-yui-kit__th colored" width="175">Должность</th>
          <th
            class="table-yui-kit__th colored"
            width="50"
            v-if="state.isEdit"
          ></th>
        </tr>
      </thead>
      <tbody class="table-yui-kit__tbody">
        <tr
          class="table-yui-kit__tr"
          v-for="(contact, i) in state.obj.contacts"
          :key="i"
          @dblclick="openContactInfo(contact.id)"
        >
          <td class="table-yui-kit__td center">{{ i + 1 }}</td>
          <td class="table-yui-kit__td">{{ contact.initial }}</td>
          <td class="table-yui-kit__td">
            {{ contact.position }}
          </td>
          <td class="table-yui-kit__td" v-if="state.isEdit" width="50">
            <YButton
              class="table-yui-kit__td__delete-button"
              type="ghost"
              size="small"
              @click="deleteContact(i)"
            >
              <YIcon name="delete-small" />
            </YButton>
          </td>
        </tr>
        <tr class="table-yui-kit__tr" v-if="state.isEdit">
          <td class="table-yui-kit__td__add-button" colspan="4">
            <div>
              <YButton
                class="table-yui-kit__button"
                type="ghost"
                @click="addContact"
                size="small"
              >
                <template v-slot:left-icon>
                  <YIcon width="16" height="16" name="plus16" />
                </template>
                Добавить
              </YButton>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <YButton
      @click="state.showSelectContactModal = true"
      class="attach-contact-component__btn"
      size="small"
      v-if="state.isEdit"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalContact
      v-if="state.showModal"
      :id="state.selectedContactId"
      @close="closeModal"
      @update="handleUpdateData"
    />

    <ModalListContact
      v-if="state.showSelectContactModal"
      @unmount="state.showSelectContactModal = false"
      @change="unmountContactsModal"
      :default-contacts="state.obj.contacts"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachContactComponent } from '@/components/Contact/interfaces/interface';
import ModalContact from '@/components/Contact/ModalContact.vue';
import ModalListContact from '@/components/Contact/ModalListContact.vue';
import { getPhoneNumbers } from '@/utils/requisites';
import { ModelContact } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IAttachContactComponent>(), {
  editable: false
});

const state = reactive({
  isEdit: props.editable,
  selectedContactId: null,
  showModal: false,
  showSelectContactModal: false,
  obj: {
    contacts: []
  }
});

const obj = defineModel();

const handleUpdateData = (contact: ModelContact): void => {
  const updatedContactIndex = state.obj.contacts.findIndex(
    c => c.id === contact.id
  );
  if (updatedContactIndex > -1) {
    state.obj.contacts[updatedContactIndex] = contact;
  } else {
    state.obj.contacts.push(contact);
  }
};

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

const openContactInfo = (id: number): void => {
  state.selectedContactId = id;
  state.showModal = true;
};

const unmountContactsModal = (contacts: ModelContact[]): void => {
  state.obj.contacts = contacts;
};

const addContact = () => {
  state.selectedContactId = null;
  state.showModal = true;
};

const deleteContact = (index: number): void => {
  state.obj.contacts = state.obj.contacts.filter((_, i) => i !== index);
};

const closeModal = () => {
  state.selectedContactId = null;
  state.showModal = false;
};

watch(
  () => obj.value,
  () => {
    state.obj = Object.assign(state.obj, { contacts: obj.value });
  }
);

onMounted(async () => {
  state.obj = Object.assign(state.obj, { contacts: obj.value });
});
</script>

<style scoped>
.attach-contact-component {
  width: 100%;
  margin-top: 15px;

  & table {
    overflow: hidden;

    & tr {
      --cursor: default;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--grey4);
        }

        & .icon-yui-kit {
          color: var(--red6);
        }

        &.disabled-yui-kit {
          &:hover .icon-yui-kit,
          & .icon-yui-kit {
            color: var(--grey2);
          }
        }
      }

      & .table-yui-kit__td__add-button {
        border: none;
        text-align: center;
        vertical-align: middle;

        & > div {
          display: grid;
          justify-items: center;

          & > button {
            width: 241px;
            justify-content: center;
          }
        }
      }

      & th {
        font-size: 14px;
        font-weight: 700;
        line-height: 16.94px;
        color: #1d2433;
        text-align: center;
      }

      & td {
        font-size: 14px;
        font-weight: 400;
        line-height: 19.36px;
        text-align: left;
        color: #181818;

        &.center {
          text-align: center;
        }
      }
    }
  }
}

.attach-contact-component__btn {
  margin-top: 10px;
  justify-self: end;
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
  --background: var(--blue18);
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__list) {
  width: 158px;
  max-height: max-content;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__current) {
  height: 30px;
}
:deep(.table-yui-kit__button span:first-child),
:deep(.attach-contact-component__btn span:first-child) {
  display: flex;
  align-items: center;
}
</style>
