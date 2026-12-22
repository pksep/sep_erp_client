<template>
  <YModal
    class="modal-providers"
    data-tour-id="ModalListProvider-Main"
    :open="state.openModal"
    @close="closeModal"
  >
    <div class="modal-providers-content">
      <BaseTitle @unmount-support="startThisTour">
        <span data-tour-id="ModalListProvider-Title">Добавить поставщика</span>
      </BaseTitle>
      <h4 data-tour-id="ModalListProvider-Available">База поставщиков</h4>
      <SelectProviderTable
        :selected-providers="state.selectedProviders"
        @select="selectProvider"
      />

      <YTable v-if="state.selectedProviders.length > 0" class="table-yui-kit">
        <template #colspan>
          <col style="width: 40px" />
          <col style="width: 120px" />
          <col style="width: 300px" />
          <col style="width: 34px" />
        </template>

        <template #head>
          <YHeadTableRow data-tour-id="ModalListProvider-Selected">
            <YTableTh
              class="modal-list-provider__th"
              data-tour-id="ModalListProvider-Column-Element-1"
              >№</YTableTh
            >

            <YTableTh
              class="modal-list-provider__th"
              data-tour-id="ModalListProvider-Column-Inn-2"
              >ИНН</YTableTh
            >

            <YTableTh
              class="modal-list-provider__th"
              data-tour-id="ModalListProvider-Column-Vybrannoe-3"
              >Выбранное</YTableTh
            >

            <YTableTh
              class="modal-list-provider__th"
              data-tour-id="ModalListProvider-Column-Stolbec4-4"
            />
          </YHeadTableRow>
        </template>

        <template #body>
          <YTableRow
            v-for="(provider, i) of state.selectedProviders"
            :key="provider.id"
          >
            <YTableTd class="modal-list-provider__td center">{{
              i + 1
            }}</YTableTd>

            <YTableTd class="modal-list-provider__td">
              {{ provider.inn }}
            </YTableTd>

            <YTableTd class="modal-list-provider__td">
              {{ provider.name }}
            </YTableTd>

            <YTableTd
              class="modal-list-provider__td"
              @click="unselect(provider.id)"
            >
              <YIcon
                class="modal-list-provider__icon_error"
                name="delete-small"
                :data-tour-id="
                  provider.id === state.selectedProviders[0]?.id
                    ? 'ModalListProvider-Remove'
                    : undefined
                "
              />
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
    <div class="base-modal__footer">
      <div class="base-modal__section-button-return">
        <YButton
          data-tour-id="ModalListProvider-Button-Otmenit-1"
          type="outline"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          data-tour-id="ModalListProvider-Button-Dobavit-2"
          :disabled="
            JSON.stringify(state.selectedProviders) ===
            JSON.stringify(props.defaultProviders)
          "
          @click="unmountProviders"
        >
          Добавить
        </YButton>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { modalListProviderTour } from './modal-list-provider.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { onMounted, reactive } from 'vue';
import SelectProviderTable from '@/components/BaseProvider/SelectProviderTable.vue';
import { ModelProviders } from '@pksep/zod-shared';

type ModalListProvider = {
  defaultProviders: ModelProviders[];
};

const props = withDefaults(defineProps<ModalListProvider>(), {
  defaultProviders: () => []
});

const emits = defineEmits(['unmount', 'change']);

const state = reactive({
  openModal: false,
  selectedProviders: []
});

const selectProvider = (providers: ModelProviders[]) => {
  state.selectedProviders = [...providers];
};

const unselect = (id: number) => {
  state.selectedProviders = state.selectedProviders.filter(p => p.id !== id);
};

const unmountProviders = () => {
  emits('change', state.selectedProviders);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

onMounted(async () => {
  state.selectedProviders = props.defaultProviders;
  state.openModal = true;
});

const { startThisTour } = useTour(
  'modal-list-provider-tour',
  modalListProviderTour
);
</script>

<style scoped>
.modal-providers {
  width: 620px;
  height: 100%;
  overflow-y: scroll;

  & .modal-providers-content {
    display: grid;
    gap: 15px;

    & > :deep(.base-title > .base-title__title) {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }
}
:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 30px;
}

.modal-list-provider__td,
.modal-list-provider__th {
  height: 40px;
}

.modal-list-provider__icon_error {
  color: var(--color, var(--status-error));
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--surface-overlay);

  & button.button-yui-kit {
    padding-block: 15.5px;
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 10px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
</style>
