<template>
  <button class="link crm-contact-link" type="button" @click.stop="openContact">
    {{ contact.label }}
  </button>
  <Teleport to="body">
    <ModalContact
      v-if="opened"
      :id="contact.id"
      :open="opened"
      @close="closeContact"
      @update="emit('updated')"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { contactPermission } from '@/utils/permissions/contact-permissions';
import { showMessage } from '@/utils';
import type { CrmContactLinkProps } from './interface/crm-host';

defineProps<CrmContactLinkProps>();

const emit = defineEmits<{ updated: [] }>();
const permissions = usePermissionsStore();
const opened = ref(false);

/** Открывает штатную карточку с теми же правами, что и база контактов. */
function openContact(): void {
  // Доступ CRM не расширяет право просмотра контактов ERP.
  if (!permissions.canRequirement(contactPermission('view'))) {
    showMessage('', 'Нет права просмотра контакта', 'w');

    return;
  }

  opened.value = true;
}

/** Закрывает карточку, не меняя сделку или её фильтры. */
function closeContact(): void {
  opened.value = false;
}
</script>

<style scoped>
.crm-contact-link {
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  font: inherit;
}
</style>
