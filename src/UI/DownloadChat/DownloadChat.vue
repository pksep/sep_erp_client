<template>
  <YModal
    v-bind="props"
    position="center"
    width="589px"
    @close="$emit('unmount-close')"
    @end-animation="$emit('unmount-end-animation')"
    @unmounted="$emit('unmount-unmounted')"
  >
    <div class="download-chat__container">
      <QrcodeVue
        background="transparent"
        class="download-chat__qr"
        foreground="#000"
        :data-testid="`${props.dataTestid}-QR`"
        :size="218"
        :value="downloadUrl"
      />
    </div>
    <h3 class="download-chat__title" :data-testid="`${props.dataTestid}-Title`">
      Скачать ЧАТ
    </h3>
    <p
      class="download-chat__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      Отсканируйте QR-код камерой телефона — чат скачается!
    </p>

    <YSwitch
      :data-testid="`${props.dataTestid}-OS-Switch`"
      :default-value="switchContext.defaultValue"
      :items="switchContext.items"
      @change="handleChangeOS"
    />

    <p
      class="download-chat__version"
      :data-testid="`${props.dataTestid}-Version`"
    >
      Версия приложения v1.19.2
    </p>
  </YModal>
</template>

<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import type { IYModalEmit } from '../interfaces/interfaces';
import type { IDownloadChatProps } from './interfaces/interfaces';
import { computed, ref } from 'vue';

const props = withDefaults(defineProps<IDownloadChatProps>(), {});

const switchContext = {
  items: [
    {
      value: 'Android',
      label: 'Загрузить на Android',
      icon: 'android'
    },
    { value: 'Ios', label: 'Загрузить на iOS', icon: 'apple' }
  ],
  defaultValue: 'Android'
};

const selectedDownloadPath = ref('release/android/app.apk');

const downloadUrl = computed(
  () => import.meta.env.VITE_CHAT_URL + selectedDownloadPath.value
);

const handleChangeOS = (option: { value: string }): void => {
  switch (option.value) {
    case 'Android':
      selectedDownloadPath.value = 'release/android/app.apk';
      break;
    case 'Ios':
      selectedDownloadPath.value = 'release/ios/app.ipa';
      break;
  }
};

defineEmits<IYModalEmit>();
</script>

<style scoped>
.modal-yui-kit {
  max-width: fit-content !important;
}

.switch-yui-kit-list {
  background-color: var(--blue9) !important;
  margin-top: 24px !important;
  width: calc(100% + 30px) !important;
}

:deep(.switch-yui-kit-item) {
  height: 50px !important;
  font-size: 20px !important;
  line-height: 24px !important;
}

:deep(.switch-yui-kit-item svg) {
  width: 28px !important;
  height: 28px !important;
}

h3.download-chat__title {
  color: var(--text-color);
  font-size: 20px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 10px;
}

p.download-chat__description {
  font-size: 18px;
  color: var(--text-neutral-color);
  text-align: center;
  margin: 0;
  margin-bottom: 8px;
  padding: 0;
}

p.download-chat__version {
  font-size: 16px;
  color: var(--text-light-color);
  text-align: center;
  margin: 24px 0 8px;
  padding: 0;
  line-height: 19px;
}

.modal-yui-kit {
  max-width: 320px;
}

:deep(.modal-yui-kit__modal-content) {
  padding: 16px;
  display: grid;
  place-content: center;
  place-items: center;
}

.download-chat__container {
  width: 288px;
  height: 288px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  padding: 30px;
}
</style>
