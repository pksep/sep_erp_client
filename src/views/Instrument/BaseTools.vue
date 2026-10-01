<template>
  <BasePage data-tour-id="BaseTools-Main" @unmount-support="startThisTour">
    <template #title>База инструмента и оснастки</template>

    <template #default>
      <TableInstrumentList
        ref="tableInstrument"
        @unmount-set="selectInstrument"
      />
      <div class="action-btns">
        <YButton
          v-permission-disabled="{
            resource: 'catalog.tools',
            action: 'create'
          }"
          data-tour-id="BaseTools-CreateBtn"
          size="small"
          @click="$router.push({ name: 'instrument-add' })"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.tools',
            action: 'create'
          }"
          data-tour-id="BaseTools-CreateCopyBtn"
          size="small"
          :disabled="!selectedInstrument"
          @click="
            $router.push({
              name: 'instrument-edit',
              params: {
                copy: 'true',
                id: selectedInstrument.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.tools',
            action: 'update'
          }"
          data-tour-id="BaseTools-EditBtn"
          size="small"
          :disabled="!selectedInstrument"
          @click="
            $router.push({
              name: 'instrument-edit',
              params: {
                copy: 'false',
                id: selectedInstrument.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.tools',
            action: 'archive'
          }"
          data-tour-id="BaseTools-ArchiveBtn"
          size="small"
          :disabled="!selectedInstrument"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>
  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ selectedInstrument?.name }}”?
    </template>
  </ModalConfirm>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { defineAsyncComponent, reactive, ref } from 'vue';
import type { LocationQueryValue } from 'vue-router';
import type { ModelNameInstrument } from '@pksep/zod-shared';
import { useInstrumentStore } from '@/stores/instrument';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList.vue';
import type { ITableInstrumentListRef } from '@/components/Instrument/interfaces/interfaces';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { baseToolsTour } from './base-tools.tour';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  toolsInstance?: QueryProp;
  toolsAttention?: QueryProp;
  toolsDate?: QueryProp;
  toolsOwn?: QueryProp;
  toolsTypeQ?: QueryProp;
  toolsSubTypeQ?: QueryProp;
  toolsQ?: QueryProp;
}>();

const instrumentStore = useInstrumentStore();
const tableInstrument = ref<ITableInstrumentListRef | null>(null);
const selectedInstrument = ref<ModelNameInstrument | null>(null);
const { startThisTour } = useTour('base-tools-tour', baseToolsTour);
const state = reactive({
  itemFiles: null,
  showFile: false,
  showIs: false,
  parametrs: null,
  banDialogOpen: false,
  showProviders: false,
  span: null,
  loader: false
});

/** Сохраняет найденную по id запись локально для действий страницы. */
const selectInstrument = (id: number | null): void => {
  // Повторный клик сохраняет доступность действий с текущим инструментом.
  if (id === null) return;

  // Запись берём из таблицы без чтения выбранного объекта из store.
  selectedInstrument.value =
    tableInstrument.value?.getInstrumentById(id) ?? null;
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

/** Архивирует выбранный инструмент и сбрасывает локальный выбор после успеха. */
const banned = async (): Promise<void> => {
  // Без выбранного инструмента запрос не выполняется.
  if (!selectedInstrument.value) return;

  // Существующее действие архивации сообщает результат операции.
  const isArchived = await instrumentStore.banNameInstrument(
    selectedInstrument.value.id
  );

  // После успешного ответа очищаем локальный выбор страницы.
  if (isArchived) selectedInstrument.value = null;

  // Закрываем прежнее окно подтверждения.
  state.banDialogOpen = false;
};
</script>

<style scoped>
main {
  display: grid;
  justify-content: start;
}

h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
}

:deep(.base-pagination-table) {
  --base-pagination-table-height: calc(100vh - 336px);
}
</style>
