<template>
  <span
    class="board-user-avatar"
    role="img"
    :aria-label="`Пользователь: ${props.name}`"
    :style="avatarStyle"
    :title="props.name"
  >
    <span v-if="!state.isImageLoaded" aria-hidden="true">{{ initials }}</span>
    <img
      v-if="imageUrl && !state.isImageBroken"
      :key="imageUrl"
      alt=""
      decoding="async"
      loading="lazy"
      :class="{ 'board-user-avatar__photo--loaded': state.isImageLoaded }"
      :src="imageUrl"
      @error="handleImageError"
      @load="state.isImageLoaded = true"
    />
  </span>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { getFileReadUrl } from '@/utils/file-source';
import { IS_FILE_SERVICE_ENABLED } from '@/utils/development-services';
import type { IBoardUserAvatarProps } from './interface/user-filter';

defineOptions({ name: 'BoardUserAvatar' });

const props = withDefaults(defineProps<IBoardUserAvatarProps>(), {
  image: null,
  size: 24,
  borderRadius: '50%'
});

const state = reactive({
  isImageBroken: false,
  isImageLoaded: false
});

/**
 * Возвращает инициалы пользователя для fallback-аватара.
 */
const initials = computed((): string => {
  // Убираем лишние пробелы, чтобы корректно определить части ФИО.
  const nameParts = props.name.trim().split(/\s+/).filter(Boolean);

  // Для ФИО используем первые буквы первых двух частей.
  if (nameParts.length > 1) {
    return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
  }

  // Для логина или одного слова показываем первые два символа.
  return (nameParts[0] || '?').slice(0, 2).toUpperCase();
});

/**
 * Собирает URL изображения из абсолютного пути или имени файла в MinIO.
 */
const imageUrl = computed((): string => {
  // Не создаем сетевой запрос, если у пользователя нет изображения.
  if (!props.image) {
    return '';
  }

  // Сохраняем локальные превью, а серверные аватары заменяем штатными инициалами.
  if (!IS_FILE_SERVICE_ENABLED && !/^(?:data:|blob:)/i.test(props.image)) {
    return '';
  }

  // Старые абсолютные ссылки текущего хранилища также требуют ERP-сессию.
  return getFileReadUrl(props.image);
});

/**
 * Передает размер компонента в CSS-переменную.
 */
const avatarStyle = computed(() => ({
  '--board-user-avatar-size': `${props.size}px`,
  '--board-user-avatar-radius': props.borderRadius
}));

/**
 * Переключает битое изображение на безопасный fallback с инициалами.
 */
const handleImageError = (): void => {
  // После первой ошибки больше не пытаемся отображать тот же URL.
  state.isImageBroken = true;
  state.isImageLoaded = false;
};

watch(
  imageUrl,
  () => {
    // Новое изображение должно получить собственную попытку загрузки.
    state.isImageBroken = false;
    state.isImageLoaded = false;
  },
  { flush: 'sync' }
);
</script>

<style scoped>
.board-user-avatar {
  position: relative;
  display: inline-flex;
  flex: 0 0 var(--board-user-avatar-size);
  align-items: center;
  justify-content: center;
  width: var(--board-user-avatar-size);
  height: var(--board-user-avatar-size);
  overflow: hidden;
  border-radius: var(--board-user-avatar-radius);
  background: var(--surface-brand, #d6e4ff);
  color: var(--text-link, #4880ff);
  font-size: calc(var(--board-user-avatar-size) * 0.38);
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
}

.board-user-avatar img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
}

.board-user-avatar img.board-user-avatar__photo--loaded {
  opacity: 1;
}

.board-user-avatar > span {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  transform: translateY(1px);
}
</style>
