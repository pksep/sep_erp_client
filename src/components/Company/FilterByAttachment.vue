<template>
  <div class="filters_by_company" :data-testid="props.dataTestid">
    <div data-testid="FiltersByCompany-Wrapper">
      <p v-if="props.label" data-testid="FiltersByCompany-Label">
        {{ props.label }}
      </p>
      <YButton
        data-testid="FiltersByCompany-Button"
        type="outline"
        @click="() => (state.showDialog = true)"
        size="small"
        pill
        class="filters_by_company__button"
      >
        Выбрать
      </YButton>
    </div>
    <template v-for="attachment in state.attachmentDialogElements">
      <YAccordion
        :key="attachment.is"
        class="filters_by_company__accordion"
        v-if="state.entity[attachment.is].length"
        open
        data-testid="FiltersByCompany-Accordion"
      >
        <template v-slot:summary>
          <p data-testid="FiltersByCompany-Accordion-Title">
            {{ attachment.title }}
          </p>
        </template>
        <div
          class="filters_by_company__accordion__content"
          data-testid="FiltersByCompany-Accordion-Content"
        >
          <div
            v-for="(item, i) in state.entity[attachment.is]"
            :key="item.id"
            :data-testid="`FiltersByCompany-Accordion-Attachments${item.id}`"
          >
            <YIcon
              name="exit-small"
              class="filters-by-company__exit"
              @click="deleteAttachment(i, attachment.is)"
              data-testid="`FiltersByCompany-Accordion-Icon${item.id}`"
            />
            <p data-testid="FiltersByCompany-Accordion-Name">{{ item.name }}</p>
          </div>
        </div>
      </YAccordion>
    </template>
    <YDialog
      :open="state.showDialog"
      class="attachment-dialog"
      width="540px"
      height="420px"
      @close="state.showDialog = false"
      data-testid="FilterByAttachment-Dialog"
    >
      <div
        class="attachment-dialog__wrapper"
        data-testid="AttachmentDialog-Wrapper"
      >
        <template
          v-for="element in state.attachmentDialogElements"
          :key="element.title"
        >
          <YCard
            class="attachment-dialog__card"
            @click="() => handleClickCard(element)"
            data-testid="AttachmentDialog-Card"
          >
            <YIcon
              class="attachment-dialog__icon"
              :name="element.icon"
              color="#77A6FF"
              data-testid="AttachmentDialog-Icon"
            />
            <span
              class="attachment-dialog__span"
              data-testid="AttachmentDialog-Span"
            >
              {{ element.title }}
            </span>
          </YCard>
        </template>
      </div>
    </YDialog>
  </div>

  <SelectAttachmentModal
    :open="state.showAttachmentModal"
    :list="state.entity[state.is]"
    @response="setAttachment"
    @unmount="state.showAttachmentModal = false"
    :is="state.is"
    data-testid="FilterByAttachment-SelectAttachmentModal"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount']);

const state = reactive({
  showDialog: false,
  showAttachmentModal: false,
  is: ActionEntityTypes.material,
  entity: {
    [ActionEntityTypes.material]: [],
    [ActionEntityTypes.equipment]: [],
    [ActionEntityTypes.instrument]: [],
    [ActionEntityTypes.inventary]: []
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: ActionEntityTypes.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: ActionEntityTypes.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: ActionEntityTypes.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: ActionEntityTypes.inventary
    }
  ]
});

const deleteAttachment = (index: number, is: ActionEntityTypes) => {
  state.entity[is] = state.entity[is].filter((_, i) => i !== index);
  emits('unmount', state.entity);
};

const handleClickCard = (element: any) => {
  state.showAttachmentModal = true;
  state.is = element.is;
};

const setAttachment = (res: any): void => {
  state.entity[state.is] = res;

  emits('unmount', state.entity);
  state.showDialog = false;
};

const props = withDefaults(defineProps<IFilterProps>(), {});
</script>

<style scoped>
p {
  margin: 0;
}

.filters-by-company__exit {
  opacity: 0;
  transition: all 0.2s ease;
}

.filters_by_company {
  & > div {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  & .filters_by_company__button {
    height: 40px;
  }

  & .filters_by_company__accordion {
    --background: transparent;
    --padding: 0;
    margin-top: 10px;

    &:deep(summary.accordion-yui-kit__summary) {
      display: flex;
      align-items: center;
      justify-content: start;
      flex-direction: row-reverse;
      gap: 4px;

      &:hover {
        background-color: transparent;

        > svg {
          padding: 4px;
          color: inherit;
        }
      }

      & p {
        font-weight: 700;
      }

      & > svg {
        padding: 4px;
        color: black;
      }
    }

    & .filters_by_company__accordion__content {
      margin-top: 7px;
      display: grid;
      gap: 5px;

      & > div {
        height: 28px;
        border-radius: 3px;
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 3px;

        &:hover {
          background-color: var(--blue18);

          .filters-by-company__exit {
            opacity: 1;
          }
        }

        & svg {
          color: var(--grey4);
          flex-shrink: 0;

          &:hover {
            cursor: pointer;
            color: var(--blue1);
          }
        }
      }
    }
  }

  & .attachment-dialog {
    padding: 0;
    .attachment-dialog__wrapper {
      display: grid;
      grid-template-areas:
        '. .'
        '. .';
      gap: 20px;
    }

    .attachment-dialog__card {
      width: 220px;
      height: 140px;
      padding: 20px;
    }

    .attachment-dialog__icon {
      width: 40px;
      height: 40px;
      margin-right: 5px;
    }

    .attachment-dialog__span {
      width: min-content;
    }
  }
}
</style>
