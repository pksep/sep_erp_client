<template>
  <YModal
    v-bind="props"
    :open="state.openModal"
    class="modal-cropped-avatar"
    :data-testId="`ModalCroppedAvatar-${id}`"
    @close="closeModal"
  >
    <div
      class="modal-cropped-avatar__content"
      :data-testId="`ModalCroppedAvatar-${id}-content`"
    >
      <div
        class="modal-cropped-avatar__title"
        :data-testId="`ModalCroppedAvatar-${id}-title`"
      >
        Изменение фото профиля
      </div>
      <div
        class="modal-cropped-avatar__main"
        :data-testId="`ModalCroppedAvatar-${id}-content-main`"
      >
        <div
          class="modal-cropped-avatar__cropped"
          :data-testId="`ModalCroppedAvatar-${id}-content-main-cropped`"
        >
          <BaseCropper
            ref="cropper"
            :image
            :max="maxScale"
            :min="minScale"
            :step="stepScale"
            class="modal-cropped-avatar__cropper"
            @unmount-scale="handleScaleCropped"
          />

          <div
            class="modal-cropped-avatar__tools"
            :data-testId="`ModalCroppedAvatar-${id}-content-tools`"
          >
            <YIcon
              name="minus"
              class="modal-cropped-avatar__icon"
              :data-testId="`ModalCroppedAvatar-${id}-content-iconMinus`"
              @click="handleMinusScale"
            />

            <YRange
              :max="maxScale"
              :min="minScale"
              :step="stepScale"
              v-model="scale"
              :data-testId="`ModalCroppedAvatar-${id}-content-Range`"
            />

            <YIcon
              name="plus"
              class="modal-cropped-avatar__icon"
              :data-testId="`ModalCroppedAvatar-${id}-content-IconPlus`"
              @click="handlePlusScale"
            />
          </div>
        </div>

        <div
          class="modal-cropped-avatar__buttons"
          :data-testId="`ModalCroppedAvatar-${id}-content-buttons`"
        >
          <YButton
            type="outline"
            class="modal-cropped-avatar__button"
            :data-testId="`ModalCroppedAvatar-${id}-content-ButtonCancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            class="modal-cropped-avatar__button"
            :data-testId="`ModalCroppedAvatar-${id}-content-buttonSave`"
            @click="croppedImage"
          >
            Сохранить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import BaseCropper from '@/components/BaseCropper/BaseCropper.vue';
import { IModalCropperdAvatar } from '@/components/Users/interfaces/interfaces';
import useRange from '@/extensions/use-range';
import getChangedNameFile from '@/utils/file/get-changed-name-file';
import { v4 as uuidv4 } from 'uuid';
import {
  onMounted,
  onUnmounted,
  reactive,
  useId,
  useTemplateRef,
  watch
} from 'vue';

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

const {
  max: maxScale,
  min: minScale,
  step: stepScale,
  value: scale
} = useRange({
  defaultValue: 1,
  max: 3,
  min: 1,
  step: 0.1
});
const id = useId();
const cropper = useTemplateRef<InstanceType<typeof BaseCropper>>('cropper');

const state = reactive<{
  openModal: boolean;
}>({
  openModal: false
});

watch(scale, () => {
  if (cropper.value) cropper.value.setScale(scale.value);
});

const closeModal = () => {
  state.openModal = false;

  emit('unmount-close');
};

const handleScaleCropped = (value: number): void => {
  scale.value = value;
};

const handleMinusScale = (): void => {
  scale.value = scale.value - stepScale;
};

const handlePlusScale = (): void => {
  scale.value = scale.value + stepScale;
};

const croppedImage = () => {
  const file = cropper.value.cropImage();
  if (file) {
    const fileName = file.name;
    const fileWithUuid = getChangedNameFile(file, fileName + uuidv4());

    emit('unmount-save', fileWithUuid);
    closeModal();
  }
};
onUnmounted(() => {
  closeModal();
});

onMounted(() => {
  state.openModal = props.open;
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
  gap: 10px;
}

.modal-cropped-avatar__button {
  padding: 9px 48px;
  min-height: auto;
}

.modal-cropped-avatar__title {
  align-self: center;
  color: #181818;

  font-size: 20px;
  font-weight: 700;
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

.modal-cropped-avatar__tools {
  align-self: center;
  width: 83.7%;
  display: flex;
  align-items: center;
  gap: 20px;
}

.modal-cropped-avatar__icon {
  flex-shrink: 0;

  cursor: pointer;
}
</style>
