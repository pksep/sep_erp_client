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
import { computed, onMounted, reactive, ref } from 'vue';
import QrcodeVue from 'qrcode.vue';
import useChat from '@/api/chat';
import type { IYModalEmit } from '../interfaces/interfaces';
import type { IDownloadChatProps } from './interfaces/interfaces';

type OS = 'Android' | 'Ios';

const props = withDefaults(defineProps<IDownloadChatProps>(), {});
defineEmits<IYModalEmit>();
const { fetchGetAndroidVersion } = useChat();

const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const DEFAULT_OS: OS = 'Android';

const OS_CONFIG: Record<OS, { path: string; file?: string }> = {
  Android: {
    path: 'https://www.rustore.ru/catalog/app/sep.pksep.app'
  },
  Ios: { path: 'release/ios/app.ipa', file: 'release/ios/version.txt' }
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

  return path.startsWith('http') ? path : `${CHAT_URL}${path}`;
});
const currentVersion = computed(() => versions[selectedOS.value]);

const handleChangeOS = (option: { value: string }): void => {
  selectedOS.value = option.value as OS;
};

const fetchVersion = async (os: OS): Promise<string> => {
  if (os === 'Android') {
    return fetchGetAndroidVersion();
  }

  try {
    const file = OS_CONFIG[os].file;

    if (!file) return '';

    const response = await fetch(`${CHAT_URL}/${file}`);
    if (!response.ok) throw new Error('Fetch failed');
    return (await response.text()).trim();
  } catch {
    return '';
  }
};

onMounted(async () => {
  const results = await Promise.allSettled([
    fetchVersion('Android'),
    fetchVersion('Ios')
  ]);

  versions.Android =
    results[0].status === 'fulfilled' ? results[0].value : null;
  versions.Ios = results[1].status === 'fulfilled' ? results[1].value : null;
});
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
  color: var(--text-color);
  font-size: 20px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 10px;
}

.download-chat__description {
  font-size: 18px;
  color: var(--text-neutral-color);
  text-align: center;
  margin: 0 0 8px;
  padding: 0;
}

.download-chat__version {
  font-size: 16px;
  color: var(--text-light-color);
  text-align: center;
  margin: 24px 0 8px;
  padding: 0;
  line-height: 19px;
}

:deep(.switch-yui-kit-list) {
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
</style>
