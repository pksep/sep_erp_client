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
            @click="handleCreate"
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
const handleCreate = (): void => {
  emit('unmount-create');
};
</script>

<style scoped>
.user-contact-info {
  width: 100%;
  border-radius: 15px;
  border-collapse: separate;
  border-spacing: 0;

  overflow: hidden;
}

.user-contact-info ::v-deep(td) {
  border: none;
  border-left: 1px solid var(--grey3);
  border-top: 1px solid var(--grey3);
}

.user-contact-info ::v-deep(tr:first-child td) {
  border-top: none;
}
.user-contact-info ::v-deep(td:first-child) {
  border-left: none;
}

.user-contact-info__row {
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
