<template>
  <UserMultiSelect v-model="model" v-bind="props" :options="options" />
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { UserMultiSelect } from '@pksep/yui';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import type { IBoardUserFilterProps } from './interface/user-filter';
defineOptions({ name: 'BoardUserFilter' });
const props = withDefaults(defineProps<IBoardUserFilterProps>(), {
  dataTestid: 'BoardUserFilter'
});
const model = defineModel<string[]>({ required: true });
/** Передаёт готовые URL аватарок в общий компонент без зависимости библиотеки от ЕРП. */
const options = computed(() =>
  (props.options || []).map(user => ({
    ...user,
    image:
      user.image && !/^(?:https?:|data:|blob:)/i.test(user.image)
        ? PATH_TO_FILE_CDN.replace(/\/+$/, '') +
          '/' +
          user.image.replace(/^\/+/, '')
        : user.image
  }))
);
</script>
