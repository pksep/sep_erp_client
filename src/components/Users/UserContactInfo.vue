<template>
  <table class="user-contact-info" :data-testId="`UserContactInfo-${id}`">
    <slot></slot>

    <tr
      v-if="canCreate"
      class="user-contact-info__row"
      :data-testId="`UserContactInfo-${id}-rowAdd`"
    >
      <td
        class="user-contact-info__td"
        :data-testId="`UserContactInfo-${id}-rowAdd-td`"
        colspan="3"
      >
        <div
          class="user-contact-info__wrapper"
          :data-testId="`UserContactInfo-${id}-rowAdd-wrapper`"
        >
          <YButton
            :disabled="!canCreate"
            class="user-contact-info__button"
            type="ghost"
            :data-testId="`UserContactInfo-${id}-rowAdd-td-button`"
            @click="unmountsCreate"
          >
            <template #left-icon>
              <YIcon
                name="plus16"
                :width="16"
                :height="16"
                :data-testId="`UserContactInfo-${id}-rowAdd-td-button-icon`"
              />
            </template>

            <template #default> Добавить </template>
          </YButton>
        </div>
      </td>
    </tr>
  </table>
</template>

<script setup lang="ts">
import {
  IUserContactInfoEmit,
  IUserContactInfoProps
} from '@/components/Users/interfaces/interfaces';
import { useId } from 'vue';

defineOptions({
  name: 'UserContactInfo'
});
withDefaults(defineProps<IUserContactInfoProps>(), {
  canCreate: false
});
const emit = defineEmits<IUserContactInfoEmit>();
const id = useId();
const unmountsCreate = (): void => {
  emit('unmount-create');
};
</script>

<style scoped>
.user-contact-info {
  width: 100%;
  border-radius: 15px;
  border-collapse: separate;
  border-spacing: 0;
  border: 1px solid #e7e7e7;
  border-top: 1px solid transparent;
  border-bottom: 1px solid transparent;
}

.user-contact-info ::v-deep(td) {
  border: none;
  border-left: 1px solid #e7e7e7;
  border-top: 1px solid #e7e7e7;
}

.user-contact-info ::v-deep(tr:first-child td:first-child) {
  overflow: hidden;
  border-top-left-radius: 14px;
}

.user-contact-info ::v-deep(tr:first-child td:last-child) {
  border-top-right-radius: 13px;
}

.user-contact-info ::v-deep(tr:last-child td:last-child) {
  border-bottom-right-radius: 14px;
}

.user-contact-info ::v-deep(tr:last-child td:first-child) {
  border-bottom-left-radius: 14px;
}
.user-contact-info ::v-deep(tr:last-child td) {
  border-bottom: 1px solid #e7e7e7;
}
.user-contact-info ::v-deep(td:first-child) {
  border-left: none;
}

.user-contact-info__td {
}

.user-contact-info__button {
  padding: 10.5px 74.5px;
}

.user-contact-info__wrapper {
  display: flex;
  justify-content: center;
}
</style>
