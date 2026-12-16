<template>
  <YModal
    class="modal-contacts right-menu-modal"
    data-tour-id="ModalListContact-Main"
    :data-testid="`${props.dataTestid}`"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-contacts-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <BaseTitle
        :data-testid="`${props.dataTestid}-Content-Title`"
        @unmount-support="startThisTour"
      >
        <span data-tour-id="ModalListContact-Title">Контакты</span>
      </BaseTitle>

      <SelectContactTable
        :data-testid="`${props.dataTestid}-SelectContactTable`"
        :selected-contacts="state.selectedContacts"
        @select="selectContact"
      />

      <div class="modal-contacts__selected">
        <YTable
          v-if="state.selectedContacts.length > 0"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #colspan>
            <col />
            <col style="width: 50px" />
          </template>
          <template #head>
            <YHeadTableRow
              data-tour-id="ModalListContact-Selected"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                class="colored"
                data-tour-id="ModalListContact-Column-Naimenovanie-1"
                style="height: 40px"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Наименование
              </YTableTh>
              <YTableTh
                class="colored"
                data-tour-id="ModalListContact-Column-Stolbec2-2"
                :data-testid="`${props.dataTestid}-Thead-Remove`"
              />
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow
              v-for="contact of state.selectedContacts"
              :key="contact.id"
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-TableRow`"
            >
              <YTableTd
                class="table-yui-kit__td table-yui-kit__td-left"
                :data-testid="`${props.dataTestid}-TableCell-Initial`"
              >
                {{ contact.initial }}
                <AlertTriangle
                  v-if="contact?.attention"
                  :text="contact?.description"
                />
              </YTableTd>
              <YTableTd
                class="table-yui-kit__td center"
                :data-testid="`${props.dataTestid}-TableCell-Delete${contact.id}`"
                @click="unselect(contact.id)"
              >
                <YButton
                  size="small"
                  type="ghost"
                  :data-testid="`${props.dataTestid}-Button-Delete${contact.id}`"
                  :data-tour-id="
                    contact.id === state.selectedContacts[0]?.id
                      ? 'ModalListContact-Remove'
                      : undefined
                  "
                >
                  <YIcon name="delete-small" style="color: red" />
                </YButton>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <p
          v-if="props.single && state.selectedContacts.length > 1"
          role="alert"
        >
          Выберите один контакт.
        </p>
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Button-Section`"
        >
          <YButton
            data-tour-id="ModalListContact-Button-Otmenit-2"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            data-tour-id="ModalListContact-Button-Dobavit-3"
            :data-testid="`${props.dataTestid}-Button-Add`"
            :disabled="
              !state.selectedContacts.length ||
              (props.single && state.selectedContacts.length !== 1)
            "
            @click="unmountContacts"
          >
            Добавить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { modalListContactTour } from './modal-list-contact.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { onMounted, reactive } from 'vue';
import SelectContactTable from '@/components/Contact/SelectContactTable.vue';
import { ModelContact } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

import type {
  ModalListContactProps,
  ModalListContactState
} from './interfaces/modal-list-contact';

const props = withDefaults(defineProps<ModalListContactProps>(), {
  defaultContacts: () => [],
  dataTestid: 'ModalListContact',
  single: false
});

const emits = defineEmits(['unmount', 'change']);

const state = reactive<ModalListContactState>({
  openModal: false,
  selectedContacts: []
});

/** Сохраняет текущий выбор штатного списка контактов. */
const selectContact = (contacts: ModelContact[]): void => {
  state.selectedContacts = [...contacts];
};

/** Убирает только выбор контакта, не запись справочника. */
const unselect = (id: number): void => {
  state.selectedContacts = state.selectedContacts.filter(p => p.id !== id);
};

/** В режиме CRM подтверждает только одну выбранную запись. */
const unmountContacts = (): void => {
  if (props.single && state.selectedContacts.length !== 1) return;
  emits('change', state.selectedContacts);
  closeModal();
};

/** Закрывает окно без изменения справочника. */
const closeModal = (): void => {
  state.openModal = false;

  emits('unmount');
};

onMounted(async () => {
  state.selectedContacts = props.defaultContacts;
  state.openModal = true;
});

const { startThisTour } = useTour(
  'modal-list-contact-tour',
  modalListContactTour
);
</script>

<style scoped>
.modal-contacts {
  width: 1123px;
  height: 100%;
  overflow-y: scroll;

  & .modal-contacts-content {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 15px;

    & > :deep(.base-title > .base-title__title) {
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
}

.modal-contacts__selected {
  width: min(820px, 100%);

  :deep(.table__table) {
    width: 100%;
    table-layout: fixed;
    overflow-wrap: anywhere;
  }
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px clamp(12px, 4vw, 30px);
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--surface-overlay);
  width: 100%;
  z-index: 9;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 10px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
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
