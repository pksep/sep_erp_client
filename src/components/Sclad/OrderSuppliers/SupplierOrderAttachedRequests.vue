<template>
  <ContrastBlock class="supplier-order-requests">
    <button
      v-if="requests.length"
      class="supplier-order-requests__title"
      data-tour-id="SupplierOrder-AttachedRequests"
      type="button"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <AccordionButton type="white" :is-open="expanded" />
      Прикреплённые заявки
    </button>

    <YTable
      v-if="expanded && requests.length"
      class="supplier-order-requests__table"
      data-testid="SupplierOrder-AttachedRequests"
    >
      <template #head>
        <YHeadTableRow>
          <YTableTh class="supplier-order-requests__id">№ заявки</YTableTh>
          <YTableTh>Наименование</YTableTh>
          <YTableTh class="supplier-order-requests__creator"
            >Создатель заявки</YTableTh
          >
          <YTableTh
            aria-label="Действия"
            class="supplier-order-requests__action"
          />
        </YHeadTableRow>
      </template>
      <template #body>
        <YTableRow v-for="request in requests" :key="request.id">
          <YTableTd class="center">{{ request.id }}</YTableTd>
          <YTableTd>
            <YButton
              class="supplier-order-requests__link link"
              size="small"
              type="link"
              :disabled="busy"
              @click="openRequest(request.id)"
            >
              {{ request.name }}
            </YButton>
          </YTableTd>
          <YTableTd>{{ creatorName }}</YTableTd>
          <YTableTd class="center">
            <YTooltip hint="Открепить заявку" position="top-center">
              <YButton
                class="supplier-order-requests__delete"
                size="small"
                type="ghost"
                :aria-label="`Открепить заявку №${request.id}`"
                :disabled="busy"
                @click="emit('detach', request.id)"
              >
                <YIcon height="20" name="trash-small" width="20" />
              </YButton>
            </YTooltip>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <div class="supplier-order-requests__actions">
      <YButton
        v-if="hasPending"
        size="small"
        type="outline"
        :disabled="busy || loading"
        @click="emit('retry')"
      >
        Повторить загрузку выбранных заявок
      </YButton>
      <YButton
        data-tour-id="SupplierOrder-AttachRequest"
        size="small"
        type="outline"
        :disabled="busy || loading"
        @click="emit('pick')"
      >
        {{ loading ? 'Прикрепление…' : 'Прикрепить заявку' }}
      </YButton>
    </div>
  </ContrastBlock>

  <ModalMaterialPurchaseRequest
    read-only
    :open="requestId !== null"
    :request-id="requestId"
    :session-id="requestSession"
    @close="requestId = null"
  />
</template>

<script setup lang="ts">
import ModalMaterialPurchaseRequest from '@/components/Sclad/MaterialPurchaseRequests/ModalMaterialPurchaseRequest.vue';
import { useAuthStore } from '@/stores/auth';
import AccordionButton from '@/UI/AccordionButton.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { computed, ref } from 'vue';
import type { ISupplierOrderAttachedRequestsProps } from './interfaces/supplier-order-distribution';

defineProps<ISupplierOrderAttachedRequestsProps>();
const emit = defineEmits<{
  detach: [id: number];
  pick: [];
  retry: [];
}>();
const expanded = ref(true);
const requestId = ref<number | null>(null);
const requestSession = ref(0);
const authStore = useAuthStore();
// Прикрепление доступно только для собственных заявок.
const creatorName = computed(() => authStore.getAuth?.login || '—');

/** Открывает штатную карточку заявки поверх формы заказа. */
function openRequest(id: number): void {
  requestSession.value += 1;
  requestId.value = id;
}
</script>

<style scoped>
.supplier-order-requests {
  display: grid;
  gap: 10px;
}
.supplier-order-requests__title {
  --size-accordion-button: 26px;
  display: flex;
  align-items: center;
  gap: 12px;
  justify-self: start;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  font-size: 18px;
  cursor: pointer;
}
.supplier-order-requests__table {
  --table-tr-height: 40px;
}
.supplier-order-requests__table :deep(thead th) {
  height: 40px;
}
.supplier-order-requests__id {
  width: 100px;
}
.supplier-order-requests__creator {
  width: 180px;
}
.supplier-order-requests__action {
  width: 50px;
}
.supplier-order-requests__link {
  padding: 0;
  color: var(--text-link);
}
.supplier-order-requests__delete.button-yui-kit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  min-height: 32px;
  padding: 0;
  color: var(--status-error);
}
.supplier-order-requests__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}
</style>
