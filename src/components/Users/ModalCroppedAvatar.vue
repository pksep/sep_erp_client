<template>
  <YModal
    v-bind="props"
    :open="state.openModal"
    class="modal-cropped-avatar"
    @close="closeModal"
  >
    <div class="modal-cropped-avatar__content">
      <div class="modal-cropped-avatar__title">Изменение фото профиля</div>
      <div class="modal-cropped-avatar__main">
        <div class="modal-cropped-avatar__cropped">
          <BaseCropper
            ref="cropper"
            :image
            class="modal-cropped-avatar__cropper"
          />
        </div>
        <div class="modal-cropped-avatar__buttons">
          <YButton
            type="outline"
            class="modal-cropped-avatar__button"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton class="modal-cropped-avatar__button" @click="croppedImage"
            >Сохранить</YButton
          >
        </div>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import BaseCropper from '@/components/BaseCropper/BaseCropper.vue';
import { IModalCropperdAvatar } from '@/components/Users/interfaces/interfaces';
import { onMounted, onUnmounted, reactive, useTemplateRef } from 'vue';

defineOptions({
  name: 'ModalCroppedAvatar'
});

const props = withDefaults(defineProps<IModalCropperdAvatar>(), {
  width: '650px',
  height: 'auto'
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-save', file: File): void;
}>();

const cropper = useTemplateRef<InstanceType<typeof BaseCropper>>('cropper');

const state = reactive<{
  openModal: boolean;
}>({
  openModal: false
});

const closeModal = () => {
  state.openModal = false;

  emit('unmount-close');
};

const croppedImage = () => {
  const file = cropper.value.cropImage();
  if (file) {
    emit('unmount-save', file);
    closeModal();
  }
};
onUnmounted(() => {
  closeModal();
});

onMounted(() => {
  state.openModal = true;
});
</script>

<style scoped>
dialog.modal-cropped-avatar {
  --ease: inherit;
  position: fixed;

  width: max-content;
  margin-right: auto;

  display: flex;
  align-items: center;
  background-color: transparent;
}

.modal-cropped-avatar__content,
.modal-cropped-avatar__main,
.modal-cropped-avatar__cropped {
  display: flex;
  flex-direction: column;
}

.modal-cropped-avatar__content {
  padding: 30px;
  gap: 30px;

  background-color: var(--white);

  border-radius: 15px;
}

.modal-cropped-avatar__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-cropped-avatar__button {
  padding: 9px 48px;
  min-height: auto;
}

.modal-cropped-avatar__title {
}

.modal-cropped-avatar__main {
  gap: 40px;
}

.modal-cropped-avatar__cropped {
  align-items: center;
  gap: 20px;
}

.modal-cropped-avatar__cropper {
  width: 250px;
  height: 250px;
  border-radius: 50%;
  overflow: hidden;
}
</style>
