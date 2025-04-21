<template>
  <div class="select_attachment">
    <template v-for="attachment in state.attachmentDialogElements">
      <div v-for="item in state.obj[attachment.is]" :key="item.id">
        <p>{{ item.name }}</p>
      </div>
    </template>

    <div class="select_attachment__accordion">
      <div class="accordion_summary">
        <YButton
          type="ghost"
          class="accordion_summary_button"
          @click.prevent="state.openedAccordion = !state.openedAccordion"
        >
          <YIcon
            width="24"
            height="24"
            :name="state.openedAccordion ? 'chevron-down' : 'chevron-right'"
          />
        </YButton>
        <span class="accordion_summary__title">Поставляемые позиции</span>
      </div>

      <div v-if="state.openedAccordion">
        <div class="divider" />

        <YSwitch
          class="switch__block"
          :items="state.attachmentDialogElements.map(a => a.title)"
          @change="handleSwitch"
          :defaultValue="
            state.attachmentDialogElements.find(a => a.is === state.is).title
          "
        />

        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="70">№</th>
              <th class="table-yui-kit__th colored">Наименование</th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td" colspan="2">
                <YSearch
                  placeholder="Поиск"
                  show-history
                  v-model="state.searchData"
                />
              </td>
            </tr>
            <tr
              class="table-yui-kit__tr"
              v-for="(attachment, i) in tableData.filter(a =>
                a.name.toLowerCase().includes(state.searchData.toLowerCase())
              )"
              :key="i"
            >
              <td class="table-yui-kit__td">{{ i + 1 }}</td>
              <td class="table-yui-kit__td left">{{ attachment.name }}</td>
            </tr>
          </tbody>
        </table>

        <YButton
          @click="state.showDialog = true"
          class="attach-contact-component__btn"
          size="small"
          v-if="state.isEdit"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus16" />
          </template>
          Добавить из базы
        </YButton>
      </div>
    </div>

    <YDialog
      :open="state.showDialog"
      class="attachment-dialog"
      width="540px"
      height="420px"
      @close="state.showDialog = false"
    >
      <div class="attachment-dialog__wrapper">
        <template
          v-for="element in state.attachmentDialogElements"
          :key="element.title"
        >
          <YCard
            class="attachment-dialog__card"
            @click="() => handleClickCard(element)"
          >
            <YIcon
              class="attachment-dialog__icon"
              :name="element.icon"
              color="#77A6FF"
            />
            <span class="attachment-dialog__span">
              {{ element.title }}
            </span>
          </YCard>
        </template>
      </div>
    </YDialog>
  </div>

  <SelectAttachmentModal
    v-if="state.showAttachmentModal"
    :list="tableData"
    @response="setAttachment"
    @unmount="state.showAttachmentModal = false"
    :is="state.is"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import {
  ActionEntityTypes,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@sep-erp-server/zod-shared';
import { IAttachmentList } from '@/components/Company/interfaces/interface';
import { ISelectAttachmentComponent } from '@/components/Contact/interfaces/interface';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<ISelectAttachmentComponent>(), {
  editable: false
});

const state = reactive({
  openedAccordion: false,
  showDialog: false,
  showAttachmentModal: false,
  is: ActionEntityTypes.material,
  isEdit: props.editable,
  obj: {
    materials: [] as ModelMaterial[],
    equipments: [] as ModelEquipment[],
    instruments: [] as ModelInstrument[],
    inventary: [] as ModelInventary[]
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: ActionEntityTypes.material
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: ActionEntityTypes.instrument
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: ActionEntityTypes.equipment
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: ActionEntityTypes.inventary
    }
  ],
  searchData: ''
});

const tableData = computed(() => {
  switch (state.is) {
    case ActionEntityTypes.material:
      return state.obj.materials;
    case ActionEntityTypes.equipment:
      return state.obj.equipments;
    case ActionEntityTypes.instrument:
      return state.obj.instruments;
    case ActionEntityTypes.inventary:
      return state.obj.inventary;
    default:
      return [];
  }
});

const obj = defineModel<IAttachmentList>();

onMounted(async () => {
  state.obj = obj.value;
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

watch(
  () => obj.value,
  () => {
    state.obj = obj.value;
  }
);

const handleClickCard = (element: any) => {
  state.showAttachmentModal = true;
  state.is = element.is;
};

const setAttachment = (res: any): void => {
  switch (state.is) {
    case ActionEntityTypes.material:
      state.obj.materials = res;
      break;
    case ActionEntityTypes.equipment:
      state.obj.equipments = res;
      break;
    case ActionEntityTypes.instrument:
      state.obj.instruments = res;
      break;
    case ActionEntityTypes.inventary:
      state.obj.inventary = res;
      break;
    default:
      break;
  }

  emits('unmount', state.obj);
  state.showDialog = false;
};

const handleSwitch = ({ index }): void => {
  state.is = state.attachmentDialogElements[index].is;
};
</script>

<style scoped>
p {
  margin: 0;
}

.select_attachment {
  & .select_attachment__accordion {
    --padding: 0;
    padding: 15px;
    margin-top: 30px;
    --background: #f8f9fd;
    background: #f8f9fd;

    & :deep(summary.accordion-yui-kit__summary):hover {
      background: #f8f9fd;
      opacity: 1;
    }

    & .accordion_summary {
      display: flex;
      align-items: center;
      gap: 15px;

      & .accordion_summary_button {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background-color: white;
        padding: 0;
        justify-content: center;

        &:hover {
          background-color: var(--blue10);
        }
      }
    }

    & .attach-contact-component__btn {
      margin-top: 10px;
      margin-left: auto;

      & svg {
        display: flex;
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

  & .divider {
    width: 100%;
    height: 1px;
    background-color: var(--grey3);
    margin-block: 20px;
  }

  .table-yui-kit {
    margin-top: 10px;
    overflow: hidden;
    width: 100%;
    max-height: 516px;
    --background: var(--white);

    & tr.table-yui-kit__tr {
      height: 40px;
      &:hover {
        background-color: var(--white);
        cursor: default;
      }

      & th.table-yui-kit__th {
        height: 66px;
      }

      & td.table-yui-kit__td {
        padding: 5px 8px;

        &.left {
          text-align: left;
        }
      }
    }
  }

  .switch-yui-kit-list {
    width: max-content;
  }
}

.accordion_summary__title {
  font-size: 18px;
}
</style>
