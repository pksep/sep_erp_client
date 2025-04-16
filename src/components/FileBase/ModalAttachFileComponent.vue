<template>
  <YModal
    :open="state.openModal"
    @close="handleClose"
    class="modal-files right-menu-modal"
  >
    <div class="modal-files-content">
      <h3 class="modal-files-title">Библиотека документов</h3>
      <AttachFileComponent :editable="props.editable" v-model="obj" />
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { IAttachFileComponent } from '@/components/Contact/interfaces/interface';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false
});

const obj = defineModel();
const emit = defineEmits(['close']);

const state = reactive({
  isEdit: props.editable,
  openModal: false
});

const handleClose = () => {
  state.openModal = false;
  setTimeout(() => {
    emit('close');
  }, 0);
};

onMounted(() => {
  state.openModal = true;
});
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
    font-size: 20px;
    font-weight: bold;
    margin: 0;
  }
}
</style>
