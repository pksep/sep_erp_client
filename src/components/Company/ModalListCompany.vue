<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-companies right-menu-modal"
    :data-testid="props.dataTestid"
  >
    <div
      class="modal-companies-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Компании</h3>

      <SelectCompanyTable
        @select="selectCompany"
        :selected-companies="state.selectedCompanies"
        :data-testid="`${props.dataTestid}-SelectCompanyTable`"
      />

      <table
        class="table-yui-kit"
        v-if="state.selectedCompanies.length > 0"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="table-yui-kit__thead"
          :data-testid="`${props.dataTestid}-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              width="765"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </th>
            <th
              class="table-yui-kit__th colored"
              width="50"
              :data-testid="`${props.dataTestid}-Thead-CompanyId`"
            ></th>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody"
          :data-testid="`${props.dataTestid}-Tbody`"
        >
          <tr
            class="table-yui-kit__tr"
            v-for="company of state.selectedCompanies"
            :key="company.id"
            :data-testid="`${props.dataTestid}-Tbody-TableRow${company.id}`"
          >
            <td
              class="table-yui-kit__td table-yui-kit__td-left"
              :data-testid="`${props.dataTestid}-Tbody-Name${company.id}`"
            >
              {{ company.name
              }}<span
                class="warning-block small"
                v-if="company.attention"
                :data-testid="`${props.dataTestid}-Tbody-NameAttention${company.id}`"
              >
                <YIcon name="alert-triangle" width="16" height="16" />
              </span>
            </td>
            <td
              class="table-yui-kit__td center"
              @click="unselect(company.id)"
              :data-testid="`${props.dataTestid}-Tbody-Company${company.id}`"
            >
              <YButton
                type="ghost"
                size="small"
                :data-testid="`${props.dataTestid}-Company-Button${company.id}`"
              >
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </table>

      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Footer-ButtonReturn`"
        >
          <YButton
            @click="closeModal"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
          >
            Отменить
          </YButton>
          <YButton
            @click="unmountCompanies"
            :data-testid="`${props.dataTestid}-Button-Add`"
          >
            Добавить
          </YButton>
        </div>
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

import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { ModelCompany } from '@sep-erp-server/zod-shared/dist/company';
import SelectCompanyTable from '@/components/Company/SelectCompanyTable.vue';
import type { IModalListCompanyProps } from './interfaces/interface.ts';

const props = withDefaults(defineProps<IModalListCompanyProps>(), {
  defaultCompanies: () => [],
  dataTestid: 'ModalListCompany'
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedCompanies: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('companyBase', 'changeEverything')
  )
});

const selectCompany = (companies: ModelCompany[]) => {
  state.selectedCompanies = [...companies];
};

watch(
  () => props.defaultCompanies,
  () => {
    state.selectedCompanies = props.defaultCompanies;
  }
);

const unselect = (id: number) => {
  state.selectedCompanies = state.selectedCompanies.filter(p => p.id !== id);
};

const unmountCompanies = () => {
  emits('change', state.selectedCompanies);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;

  emits('unmount');
};

onMounted(async () => {
  state.selectedCompanies = props.defaultCompanies;
  state.openModal = true;
});
</script>

<style scoped>
.modal-companies {
  width: 1123px;
  height: 100%;
  overflow-y: scroll;

  & .modal-companies-content {
    display: grid;
    justify-items: left;
    gap: 15px;
    padding: 30px 30px 180px;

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

.modal-companies__content {
  position: relative;
  padding: 30px;

  display: flex;
  flex-direction: column;
  gap: 30px;
}

table.table-yui-kit {
  margin-top: 20px;

  & th.table-yui-kit__th {
    font-size: 14px;
  }

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }

  .warning-block {
    margin-top: 1px;
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  position: sticky;
  bottom: 30px;
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  border-radius: 10px;
  gap: 20px;
  width: 1057px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}

.table-yui-kit {
  border: 1px solid #d3d3d3;
}
</style>
