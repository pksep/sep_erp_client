<template>
  <BaseModal
    v-bind="props"
    class="modal-attachment-company-entity"
    data-tour-id="ModalAttachmentCompanyEntity-Main"
    @unmount-close="unmountClose"
  >
    <DefaultTransition>
      <div
        v-if="state.isShowModal"
        class="modal-attachment-company-entity__wrapper"
        data-testid="AttachmentDialog-Wrapper"
      >
        <BaseTitle
          class="modal-attachment-company-entity__title"
          @unmount-support="startThisTour"
        >
          <span data-tour-id="ModalAttachmentCompanyEntity-Title"
            >Выбор поставок</span
          >
        </BaseTitle>
        <template
          v-for="element in state.attachmentDialogElements"
          :key="element.title"
        >
          <YCard
            class="modal-attachment-company-entity__card"
            data-testid="AttachmentDialog-Card"
            :data-tour-id="`ModalAttachmentCompanyEntity-Category-${element.typeRecource}`"
            @click="() => handleClickCard(element)"
          >
            <YIcon
              class="modal-attachment-company-entity__icon"
              color="var(--text-brand)"
              data-testid="AttachmentDialog-Icon"
              :name="element.icon"
            />
            <span
              class="modal-attachment-company-entity__span"
              data-testid="AttachmentDialog-Span"
            >
              {{ element.title }}
            </span>
          </YCard>
        </template>
      </div>
    </DefaultTransition>

    <SelectAttachmentModal
      data-testid="FilterByAttachment-SelectAttachmentModal"
      :list="state.list[state.typeRecource]"
      :open="state.isShowAttachmentModal"
      :type-recource="state.typeRecource"
      @response="unmountSetAttachment"
      @unmount="unmountCloseSelectModal"
      @unmount-end-animation="unmountAnimationEnd"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAttachmentCompanyEntityTour } from './modal-attachment-company-entity.tour';
import {
  IFilterAttachmentList,
  IModalAttachmentCompanyEntityEmit,
  IModalAttachmentCompanyEntityProps
} from '@/components/Company/interfaces/interface';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import DefaultTransition from '@/UI/Transitions/DefaultTransition.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import { TResource } from '@/utils/interface';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAttachmentCompanyEntity'
});

const props = defineProps<IModalAttachmentCompanyEntityProps>();
const emit = defineEmits<IModalAttachmentCompanyEntityEmit>();

const state = reactive<{
  isShowModal: boolean;
  isShowAttachmentModal: boolean;
  isClosed: boolean;
  typeRecource: RecourcesEntityEnum;
  list: IFilterAttachmentList;
  attachmentDialogElements: {
    title: string;
    icon: string;
    typeRecource: RecourcesEntityEnum;
  }[];
}>({
  isShowModal: true,
  isShowAttachmentModal: false,
  isClosed: false,
  typeRecource: RecourcesEntityEnum.material,
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      typeRecource: RecourcesEntityEnum.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      typeRecource: RecourcesEntityEnum.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      typeRecource: RecourcesEntityEnum.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      typeRecource: RecourcesEntityEnum.inventary
    }
  ],
  list: props.list
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountClose = (): void => emit('unmount-close');

/**
 * Обрабатывает закрытие модального окна выбора ресурса
 */
const unmountCloseSelectModal = (): void => {
  state.isShowAttachmentModal = false;
};

const unmountAnimationEnd = (): void => {
  // если были получены новые значение из модалки, то дожидаемся конца анимации и закрываем подмалку
  if (state.isClosed) {
    unmountClose();
    return;
  }

  state.isShowModal = true;
};

const unmountSetAttachment = (res: TResource): void => {
  state.list[state.typeRecource] = res;

  emit('unmount-select', state.list);
  state.isClosed = true;
};

watch(
  () => props.list,
  () => {
    // обновляем значения, если изменились вне компонента
    state.list = props.list;
  },
  {
    deep: true
  }
);

const handleClickCard = (element: any) => {
  state.isShowModal = false;
  state.isShowAttachmentModal = true;
  state.typeRecource = element.typeRecource;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.isShowModal = true;
    } else {
      state.isShowAttachmentModal = false;
      state.isClosed = false;
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour(
  'modal-attachment-company-entity-tour',
  modalAttachmentCompanyEntityTour
);
</script>

<style scoped>
.modal-attachment-company-entity__wrapper {
  padding: 38px 40px;
  display: grid;
  grid-template-areas:
    '. .'
    '. .';
  gap: 20px;

  background-color: var(--surface-input-secondary);

  border-radius: 15px;
}
.modal-attachment-company-entity__title {
  grid-column: 1 / -1;
  justify-self: start;
}
.modal-attachment-company-entity__card {
  width: 220px;
  height: 140px;
  padding: 20px;
}
.modal-attachment-company-entity__icon {
  width: 40px;
  height: 40px;
  margin-right: 5px;
}
.modal-attachment-company-entity__span {
  width: min-content;
}
</style>
