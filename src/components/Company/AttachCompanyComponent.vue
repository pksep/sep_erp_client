<template>
  <div class="attach-company-component">
    <YTableSimple class="table-yui-kit" v-if="state.entity.companies?.length">
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="68">№</th>
          <th class="table-yui-kit__th colored">Наименование</th>
          <th
            class="table-yui-kit__th colored"
            width="50"
            v-if="state.isEdit"
          ></th>
        </tr>
      </thead>
      <tbody class="table-yui-kit__tbody">
        <tr
          class="table-yui-kit__tr"
          v-for="(company, i) in state.entity.companies"
          :key="i"
          @dblclick="openCompanyInfo(company.id)"
        >
          <td class="table-yui-kit__td center">{{ i + 1 }}</td>
          <td class="table-yui-kit__td">
            {{ company.name }}
          </td>
          <td class="table-yui-kit__td center" v-if="state.isEdit">
            <YButton
              class="table-yui-kit__td__delete-button"
              type="ghost"
              size="small"
              @click="deleteCompany(i)"
            >
              <YIcon name="delete-small" />
            </YButton>
          </td>
        </tr>
      </tbody>
    </YTableSimple>

    <YButton
      v-if="state.isEdit"
      @click="state.showSelectCompanyModal = true"
      :class="{
        'attach-company-component__btn': true,
        'no-empty': state.entity.companies?.length
      }"
      size="small"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalCompany
      v-if="state.showModal"
      :id="state.selectedCompanyId"
      @close="closeModal"
    />

    <ModalListCompany
      v-if="state.showSelectCompanyModal"
      @unmount="state.showSelectCompanyModal = false"
      @change="unmountCompaniesModal"
      :default-companies="state.entity.companies"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachCompanyComponent } from '@/components/Company/interfaces/interface';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';

const props = withDefaults(defineProps<IAttachCompanyComponent>(), {
  editable: false
});

const state = reactive({
  isEdit: props.editable,
  selectedCompanyId: null,
  showModal: false,
  showSelectCompanyModal: false,
  entity: {
    companies: []
  }
});

const entity = defineModel();

onMounted(async () => {
  state.entity = { companies: entity };
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

const openCompanyInfo = (id: number) => {
  state.selectedCompanyId = id;
  state.showModal = true;
};

const unmountCompaniesModal = (res): void => {
  state.entity.companies = res;
};

const deleteCompany = (index: number): void => {
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);
};

const closeModal = () => {
  state.selectedCompanyId = null;
  state.showModal = false;
};
</script>

<style scoped>
.attach-company-component {
  width: 100%;
  margin-top: 15px;
  display: grid;

  & table {
    overflow: hidden;

    & tr {
      --cursor: default;
      color: #1d2433;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--grey4);
        }

        & .icon-yui-kit {
          color: var(--red6);
        }

        &.disabled-yui-kit {
          &:hover .icon-yui-kit,
          & .icon-yui-kit {
            color: var(--grey2);
          }
        }
      }

      & .table-yui-kit__td__add-button {
        border: none;
        text-align: center;
        vertical-align: middle;

        & > div {
          display: grid;
          justify-items: center;

          & > button {
            width: 241px;
            justify-content: center;
          }
        }
      }

      & th {
        font-size: 14px;
        font-weight: 700;
        line-height: 16.94px;
        text-align: center;
      }

      & td {
        font-size: 14px;
        font-weight: 400;
        line-height: 19.36px;
        text-align: left;

        &.center {
          text-align: center;
        }
      }
    }
  }
}

.attach-company-component__btn {
  justify-self: flex-end;
  & svg {
    display: flex;
  }
  &.no-empty {
    margin-top: 15px;
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
  --background: var(--blue18);
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__list) {
  width: 158px;
  max-height: max-content;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__current) {
  height: 30px;
}
</style>
