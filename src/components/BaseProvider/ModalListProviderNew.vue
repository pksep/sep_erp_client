<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-providers right-menu-modal"
  >
    <div class="modal-providers-content">
      <h3>Добавить поставщика</h3>
      <h4>База поставщиков</h4>
      <SelectProviderTable
        @select="selectProvider"
        :selected-providers="state.selectedProviders"
      />

      <table class="table-yui-kit" v-if="state.selectedProviders.length > 0">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="181">ИНН</th>
            <th class="table-yui-kit__th colored" width="465">
              Наименование поставщика
            </th>
            <th class="table-yui-kit__th colored" width="52"></th>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="provider of state.selectedProviders"
            :key="provider.id"
          >
            <td class="table-yui-kit__td">{{ provider.inn }}</td>
            <td class="table-yui-kit__td">{{ provider.name }}</td>
            <td class="table-yui-kit__td center" @click="unselect(provider.id)">
              <YButton type="ghost" size="small">
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="base-modal__section-button-return">
        <YButton @click="closeModal" type="outline"> Отменить </YButton>
        <YButton @click="unmountProviders"> Добавить </YButton>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import SelectProviderTable from '@/components/BaseProvider/SelectProviderTable.vue';
import { ModelProviders } from '@sep-erp-server/zod-shared';

type ModalListProviderNew = {
  defaultProviders: ModelProviders[];
};

const props = withDefaults(defineProps<ModalListProviderNew>(), {
  defaultProviders: () => []
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedProviders: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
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
</script>

<style scoped>
.modal-providers {
  width: 765px;
  height: 100%;
  overflow-y: scroll;

  & .modal-providers-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & > h3 {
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

table.table-yui-kit {
  margin-top: 20px;

  & td.table-yui-kit__td {
    padding: 3px 8px;

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  margin-top: 20px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
</style>
