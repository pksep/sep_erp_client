<template>
  <div class="attach-contact-component" :data-testid="props.dataTestid">
    <YTable
      class="attach-contact-component__table"
      :data-testid="`${props.dataTestid}-Table`"
    >
      <template #head>
        <YHeadTableRow class="attach-contact-component__head-row">
          <YTableTh
            class="attach-contact-component__th attach-contact-component__th_number"
            :data-testid="`${props.dataTestid}-Thead-Number`"
          >
            №
          </YTableTh>

          <YTableTh
            class="attach-contact-component__th attach-contact-component__th_name"
            :data-testid="`${props.dataTestid}-Thead-Initial`"
          >
            ФИО
          </YTableTh>

          <YTableTh
            class="attach-contact-component__th attach-contact-component__th_job"
            :data-testid="`${props.dataTestid}-Thead-JobTitle`"
          >
            Должность
          </YTableTh>

          <YTableTh
            v-if="state.isEdit"
            class="attach-contact-component__th attach-contact-component__th_edit"
            :data-testid="`${props.dataTestid}-Thead-Edit`"
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          class="attach-contact-component__row"
          v-for="(contact, i) in state.entity.contacts"
          :key="i"
          :data-testid="`${props.dataTestid}-Tbody-TableRow${i}`"
          @dblclick="openContactInfo(contact.id)"
        >
          <YTableTd
            class="attach-contact-component__td center"
            :data-testid="`${props.dataTestid}-Tbody-Number${i}`"
          >
            {{ i + 1 }}
          </YTableTd>

          <YTableTd
            class="attach-contact-component__td"
            :data-testid="`${props.dataTestid}-Tbody-Intial${i}`"
          >
            {{ contact.initial }}
          </YTableTd>

          <YTableTd
            class="attach-contact-component__td"
            :data-testid="`${props.dataTestid}-Tbody-PhoneNumber${i}`"
          >
            {{ getPhoneNumbers(contact.requisites) }}
          </YTableTd>

          <YTableTd
            v-if="state.isEdit"
            class="attach-contact-component__td attach-contact-component__td_delete"
            :data-testid="`${props.dataTestid}-Tbody-Remove${i}`"
          >
            <div class="attach-contact-component__wrapper">
              <YIcon
                class="attach-contact-component__icon"
                name="trash-small"
                width="24"
                heigth="24"
                @click="deleteContact(i)"
              />
            </div>
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="state.isEdit"
          class="attach-contact-component__row attach-contact-component__row_add"
          :data-testid="`${props.dataTestid}-TableRow-Edit`"
        >
          <YTableTd
            class="attach-contact-component__td attach-contact-component__td_add"
            colspan="4"
            :data-testid="`${props.dataTestid}-TableCell-Edit`"
          >
            <div class="attach-contact-component__wrapper">
              <YButton
                :disabled="!state.entity.contacts.length"
                type="ghost"
                size="small"
                class="attach-contact-component__button_add"
                :data-testid="`${props.dataTestid}-YButton-AddContact`"
                @click="addContact"
              >
                <template v-slot:left-icon>
                  <YIcon width="16" height="16" name="plus" />
                </template>
                Добавить
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <YButton
      @click="state.showSelectContactModal = true"
      class="attach-contact-component__btn"
      size="small"
      v-if="state.isEdit"
      :data-testid="`${props.dataTestid}-YButton-ShowModal`"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>
      Добавить из базы
    </YButton>

    <ModalContact
      :open="state.showModal"
      :id="state.selectedContactId"
      :data-testid="`${props.dataTestid}-ModalContact`"
      @close="closeModal"
      @update="handleUpdateData"
    />

    <ModalListContact
      v-if="state.showSelectContactModal"
      @unmount="state.showSelectContactModal = false"
      @change="unmountContactsModal"
      :data-testid="`${props.dataTestid}-ModalListContact`"
      :default-contacts="state.entity.contacts"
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
  editable: false,
  dataTestid: 'AttachContactComponent'
});

const state = reactive({
  isEdit: props.editable,
  selectedContactId: null,
  showModal: false,
  showSelectContactModal: false,
  entity: {
    contacts: []
  }
});

const entity = defineModel();

const handleUpdateData = (contact: ModelContact): void => {
  const updatedContactIndex = state.entity.contacts.findIndex(
    c => c.id === contact.id
  );
  if (updatedContactIndex > -1) {
    state.entity.contacts[updatedContactIndex] = contact;
  } else {
    state.entity.contacts.push(contact);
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
  state.entity.contacts = contacts;
  entity.value = state.entity.contacts;
};

const addContact = () => {
  state.selectedContactId = null;
  state.showModal = true;
};

const deleteContact = (index: number): void => {
  state.entity.contacts = state.entity.contacts.filter((_, i) => i !== index);
  entity.value = state.entity.contacts;
};

const closeModal = () => {
  state.selectedContactId = null;
  state.showModal = false;
};

watch(
  () => entity.value,
  () => {
    state.entity = Object.assign(state.entity, { contacts: entity.value });
  }
);

onMounted(async () => {
  state.entity = Object.assign(state.entity, { contacts: entity.value });
});
</script>

<style scoped>
.attach-contact-component {
  width: 100%;
  margin-top: 15px;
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

th.attach-contact-component__th {
  --th-vertical-padding: 5.5px;
}

.attach-contact-component__th_number {
  width: 68px;
}

.attach-contact-component__th_name {
  width: 284px;
}

.attach-contact-component__th_job {
  width: 166px;
}

.attach-contact-component__th_edit {
  width: 50px;
}

.attach-contact-component__table:has(.attach-contact-component__th_edit)
  .attach-contact-component__th_name {
  width: 234px;
}

.attach-contact-component__wrapper {
  display: flex;
  justify-content: center;
}

.attach-contact-component__td {
  --td-vertical-padding: 10.5px;
}

.attach-contact-component__td_add {
  --td-vertical-padding: 5px;
}
.attach-contact-component__td_delete {
  --td-vertical-padding: 7px;
}

tr.attach-contact-component__row_add {
  cursor: auto;
}

tr.attach-contact-component__row_add:hover {
  background-color: var(--white);
}

.attach-contact-component__button_add {
  justify-content: center;
  width: clamp(100px, 45%, 300px);
}

.attach-contact-component__icon {
  color: var(--red5);
}
</style>
