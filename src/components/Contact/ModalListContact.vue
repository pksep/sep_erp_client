<template>
  <ModalRight
    class="modal-contacts"
    data-tour-id="ModalListContact-Main"
    width="100%"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @unmount-close="closeModal"
  >
    <div class="modal-contacts-content">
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
          data-tour-id="ModalListContact-Selected"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #colspan>
            <col />
            <col style="width: 50px" />
          </template>
          <template #head>
            <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-TableRow`">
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
    </div>

    <template #bottom>
      <div :data-testid="`${props.dataTestid}-Footer`">
        <p
          v-if="props.single && state.selectedContacts.length > 1"
          role="alert"
        >
          Выберите один контакт.
        </p>
        <div
          class="modal-contacts__buttons"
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
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { modalListContactTour } from './modal-list-contact.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { onBeforeUnmount, onMounted, reactive } from 'vue';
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
  // ModalRight также сообщает о закрытии при удалении компонента.
  if (!state.openModal) return;

  state.openModal = false;

  emits('unmount');
};

onBeforeUnmount((): void => {
  // При удалении окна родителем событие отмены больше не требуется.
  state.openModal = false;
});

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

.modal-contacts > :deep(.modal-yui-kit__modal-content > .modal-right__content) {
  --modal-right-horizontal-padding: clamp(12px, 4vw, 30px);

  height: auto;
  min-height: 100dvh;
}

.modal-contacts__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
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
