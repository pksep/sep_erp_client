<template>
  <YModal
    v-bind="props"
    position="center"
    @close="$emit('unmount-close')"
    @end-animation="$emit('unmount-end-animation')"
    @unmounted="$emit('unmount-unmounted')"
  >
    <div class="qr-auth__container">
      <QrcodeVue
        background="transparent"
        class="qr-auth__qr"
        :data-testid="`${props.dataTestid}-QR`"
        :foreground="qrCodeColor"
        :size="218"
        :value="props.value"
      />
    </div>
    <h3 class="qr-auth__title" :data-testid="`${props.dataTestid}-Title`">
      Вход по QR-коду
    </h3>
    <p
      class="qr-auth__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      Отсканируйте QR-код камерой телефона — чат откроется автоматически!
    </p>
  </YModal>
</template>

<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import { storeToRefs } from 'pinia';
import { ref, watch } from 'vue';
import { useThemeStore } from '@/stores/theme';
import type { IYModalEmit } from '../interfaces/interfaces';
import type { IQrAuthProps } from './interfaces/interfaces';

const DARK_THEME_QR_COLOR = '#fff';
const LIGHT_THEME_QR_COLOR = '#000';

const props = withDefaults(defineProps<IQrAuthProps>(), {
  value: 'https://pksep.ru'
});

const themeStore = useThemeStore();
const { isDarkTheme } = storeToRefs(themeStore);
const qrCodeColor = ref(LIGHT_THEME_QR_COLOR);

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

defineEmits<IYModalEmit>();
</script>

<style scoped>
h3.qr-auth__title {
  color: var(--text-primary);
  font-size: 20px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 10px;
}

p.qr-auth__description {
  font-size: 18px;
  color: var(--text-secondary);
  text-align: center;
  margin: 0;
  margin-bottom: 8px;
  padding: 0;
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

.qr-auth__container {
  border-radius: 10px;
  padding: 30px;
}
</style>
