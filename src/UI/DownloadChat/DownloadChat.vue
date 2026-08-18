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
        :data-testid="`${props.dataTestid}-QR`"
        :foreground="qrCodeColor"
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
      theme="minor"
      :data-testid="`${props.dataTestid}-OS-Switch`"
      :default-value="DEFAULT_OS"
      :items="SWITCH_ITEMS"
      @change="handleChangeOS"
    />

    <p
      v-if="false"
      class="download-chat__version"
      :data-testid="`${props.dataTestid}-Version`"
    >
      Версия приложения v{{ currentVersion }}
    </p>
  </YModal>
</template>

<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import { storeToRefs } from 'pinia';
import { computed, reactive, ref, watch } from 'vue';
import { useThemeStore } from '@/stores/theme';
import type { IYModalEmit } from '../interfaces/interfaces';
import type { IDownloadChatProps } from './interfaces/interfaces';

type OS = 'Android' | 'Ios';

const DARK_THEME_QR_COLOR = '#fff';
const LIGHT_THEME_QR_COLOR = '#000';

const props = withDefaults(defineProps<IDownloadChatProps>(), {});
defineEmits<IYModalEmit>();

const themeStore = useThemeStore();
const { isDarkTheme } = storeToRefs(themeStore);
const qrCodeColor = ref(LIGHT_THEME_QR_COLOR);

const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const DEFAULT_OS: OS = 'Android';

const OS_CONFIG: Record<OS, { path: string }> = {
  Android: {
    path: 'https://www.rustore.ru/catalog/app/sep.pksep.app'
  },
  Ios: {
    path: `${CHAT_URL}?installIOS=true`
  }
};

const SWITCH_ITEMS = [
  { value: 'Android', label: 'Загрузить на Android', icon: 'android' },
  { value: 'Ios', label: 'Загрузить на iOS', icon: 'apple' }
];

const selectedOS = ref<OS>(DEFAULT_OS);
const versions = reactive<Record<OS, string | null>>({
  Android: null,
  Ios: null
});

const downloadUrl = computed(() => {
  const { path } = OS_CONFIG[selectedOS.value];

  return path;
});
const currentVersion = computed(() => versions[selectedOS.value]);

const handleChangeOS = (option: { value: string }): void => {
  selectedOS.value = option.value as OS;
};

/**
 * Обновляет цвет QR-кода в соответствии с текущей темой приложения.
 *
 * @param isDark - Признак включенной темной темы.
 */
const updateQrCodeColor = (isDark: boolean): void => {
  // Используем белый цвет в темной теме и черный цвет в светлой теме.
  qrCodeColor.value = isDark ? DARK_THEME_QR_COLOR : LIGHT_THEME_QR_COLOR;
};

// Следим за темой и сразу устанавливаем корректный цвет при создании компонента.
watch(isDarkTheme, updateQrCodeColor, { immediate: true });
</script>

<style scoped>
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

.download-chat__title {
  color: var(--text-primary);
  font-size: 20px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 10px;
}

.download-chat__description {
  font-size: 18px;
  color: var(--text-secondary);
  text-align: center;
  margin: 0 0 8px;
  padding: 0;
}

.download-chat__version {
  font-size: 16px;
  color: var(--text-secondary);
  text-align: center;
  margin: 24px 0 8px;
  padding: 0;
  line-height: 19px;
}

:deep(.switch-yui-kit-list) {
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
</style>
