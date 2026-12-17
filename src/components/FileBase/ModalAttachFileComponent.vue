<template>
  <YModal
    class="modal-files right-menu-modal"
    data-tour-id="ModalAttachFileComponent-Main"
    :open="state.openModal"
    @close="handleClose"
  >
    <div class="modal-files-content">
      <BaseTitle
        class="modal-files-title"
        data-testid="ModalAttachFileComponent-Title"
        data-tour-id="ModalAttachFileComponent-Title"
        @unmount-support="startThisTour"
      >
        Библиотека документов
      </BaseTitle>
      <AttachFileComponent v-model="entity" :editable="props.editable" />
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAttachFileComponentTour } from './modal-attach-file-component.tour';
import { onMounted, reactive, watch } from 'vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { IAttachFileComponentModal } from '@/components/Contact/interfaces/interface';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';

const props = withDefaults(defineProps<IAttachFileComponentModal>(), {
  editable: false
});

const entity = defineModel();
const emit = defineEmits(['close']);

const state = reactive({
  isEdit: props.editable,
  openModal: false
});

const handleClose = () => {
  state.openModal = false;

  emit('close');
};

watch(
  () => props.open,
  () => {
    state.openModal = props.open;
  }
);

onMounted(() => {
  if (props.open === undefined) {
    state.openModal = true;
  }
});

const { startThisTour } = useTour(
  'modal-attach-file-component-tour',
  modalAttachFileComponentTour
);
</script>
<style scoped>
.modal-files {
  width: 660px;
  height: 100%;
  overflow-y: scroll;

  & .modal-files-content {
    padding: 30px;
  }

  & .modal-files-title {
    --base-title-font-size: 20px;
    width: fit-content;
    font-size: 20px;
    font-weight: bold;
    margin: 0;
  }
}
</style>
