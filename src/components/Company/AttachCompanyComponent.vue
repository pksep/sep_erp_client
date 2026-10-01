<template>
  <div class="attach-company-component">
    <YTable
      v-if="state.entity.companies?.length"
      class="attach-company-component__table"
    >
      <template #head>
        <YHeadTableRow class="attach-company-component__head-row">
          <YTableTh
            class="attach-company-component__th attach-company-component__th__number"
            data-tour-id="AttachCompanyComponent-Column-Element-1"
            >№</YTableTh
          >

          <YTableTh
            class="attach-company-component__th attach-company-component__th__name"
            data-tour-id="AttachCompanyComponent-Column-Naimenovanie-2"
            >Наименование</YTableTh
          >

          <YTableTh
            v-if="state.isEdit"
            class="attach-company-component__th"
            width="50"
            data-tour-id="AttachCompanyComponent-Column-Stolbec3-3"
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(company, i) in state.entity.companies"
          :key="i"
          v-permission-disabled="{
            resource: 'catalog.companies',
            action: 'view'
          }"
          class="attach-company-component__row"
          @dblclick="openCompanyInfo(company.id)"
        >
          <YTableTd class="attach-company-component__td center">
            {{ i + 1 }}
          </YTableTd>

          <YTableTd class="attach-company-component__td">
            {{ company.name }}
          </YTableTd>

          <YTableTd
            v-if="state.isEdit"
            class="attach-company-component__td center"
          >
            <YButton
              class="table-yui-kit__td__delete-button"
              size="small"
              type="ghost"
              @click="deleteCompany(i)"
              data-tour-id="AttachCompanyComponent-Button-Deistvie1-1"
            >
              <YIcon name="delete-small" />
            </YButton>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <YButton
      v-if="state.isEdit"
      v-permission-disabled="{
        resource: 'catalog.companies',
        action: 'view'
      }"
      size="small"
      :class="{
        'attach-company-component__btn': true,
        'no-empty': state.entity.companies?.length
      }"
      @click="state.showSelectCompanyModal = true"
      data-tour-id="AttachCompanyComponent-Button-DobavitIzBazy-2"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus16" width="16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalCompany
      v-if="canViewCompanies"
      :id="state.selectedCompanyId"
      :open="state.showModal"
      @close="closeModal"
    />

    <ModalListCompany
      :default-companies="state.entity.companies"
      :open="state.showSelectCompanyModal"
      @change="unmountCompaniesModal"
      @unmount="state.showSelectCompanyModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { IAttachCompanyComponent } from '@/components/Company/interfaces/interface';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import { usePermissionsStore } from '@/stores/permissions';

const props = withDefaults(defineProps<IAttachCompanyComponent>(), {
  editable: false
});
const permissionsStore = usePermissionsStore();
const canViewCompanies = computed(() =>
  permissionsStore.can('catalog.companies', 'view')
);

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
  if (!canViewCompanies.value) return;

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

  & table {
    overflow: hidden;
    table-layout: auto;

    & tr {
      --cursor: default;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--text-disabled);
        }

        & .icon-yui-kit {
          color: var(--status-errorDark);
        }

        &.disabled-yui-kit {
          &:hover .icon-yui-kit,
          & .icon-yui-kit {
            color: var(--border-table);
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

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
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

th.attach-company-component__th {
  --th-vertical-padding: 12px;
}

th.attach-company-component__th__number {
  width: 68px;
}

.attach-company-component__td {
  height: 40px;
}
</style>
