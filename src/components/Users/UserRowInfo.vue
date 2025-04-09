<template>
  <tr
    class="user-row-info"
    :class="classRow"
    :data-testId="`UserInfoRow-${id}`"
  >
    <td
      class="user-row-info__title"
      ref="title"
      :data-testId="`UserInfoRow-${id}-title`"
    >
      <slot name="title" />
    </td>

    <td class="user-row-info__main" :data-testId="`UserInfoRow-${id}-main`">
      <slot></slot>
    </td>

    <td
      v-if="canEdit && isShowDelete"
      class="user-row-info__del"
      :class="classDelete"
      :data-testId="`UserInfoRow-${id}-del`"
    >
      <div class="user-row-info__wrapper">
        <YTooltip
          :is-can-show="canEdit && !canDelete"
          type="white"
          position="top-right"
          class="user-row-info__tooltip"
          hint="Обязательное поле, удаление невозможно"
        >
          <YIcon
            name="trashSmall"
            class="user-row-info__icon"
            :width="24"
            :height="24"
            @click="handleDelete"
          />
        </YTooltip>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
import {
  IUserRowInfoEmit,
  IUserRowInfoProps
} from '@/components/Users/interfaces/interfaces';
import { computed, useId, useTemplateRef } from 'vue';

defineOptions({
  name: 'UserRowInfo'
});

const props = withDefaults(defineProps<IUserRowInfoProps>(), {
  canDelete: false,
  canEdit: false,
  isShowDelete: true,
  type: 'default'
});
const emit = defineEmits<IUserRowInfoEmit>();
const id = useId();
const classDelete = computed(() => [
  {
    'user-row-info__del_can': props.canDelete && props.canEdit
  }
]);
const classRow = computed(() => [
  {
    'user-row-info_additional': props.type === 'additional' && props.canEdit
  }
]);

const titleRef = useTemplateRef('title');

const handleDelete = (): void => {
  if (props.canDelete) emit('unmount-delete');
};

defineExpose({
  titleRef
});
</script>

<style scoped>
.user-row-info {
  height: 40px;
  background-color: var(--white);
}

.user-row-info td {
  padding: 3.5px 10.5px;
}

.user-row-info__wrapper {
  display: flex;
  justify-content: center;
}

.user-row-info__title {
  background-color: var(--blue9);
  min-width: 190px;
  width: 37.888198758%;
  font-weight: 700;
}

.user-row-info__main {
  width: 51.759834369%;
}

.user-row-info__del {
  color: var(--grey2);
  width: 10.351966874%;
}

.user-row-info::not(:has(.user-row-info__del)) .user-row-info__title {
  width: 48.240165632%;
}

.user-row-info__del_can {
  color: var(--red5);
}
.user-row-info__icon {
  fill: none;
  cursor: initial;
}

.user-row-info__del_can .user-row-info__icon {
  cursor: pointer;
}
.user-row-info_additional .user-row-info__title {
  padding: 3.5px 5px;
}

:deep(.tooltip-yui-kit__hint) {
  width: 187px;
  white-space: normal;
}

:deep(.tooltip-yui-kit__hint_top-right) {
  transform: translate(9%);
}
.user-row-info__tooltip {
  display: inline-flex;
}
</style>
