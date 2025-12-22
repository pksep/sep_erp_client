<template>
  <div class="attach-company-component">
    <div v-if="state.entity.companies?.length" class="table-yui-kit__border">
      <table class="table-yui-kit">
        <colgroup>
          <col />
          <col width="50px" />
        </colgroup>

        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" colspan="2">Наименование</th>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody">
          <tr
            v-for="(company, i) in state.entity.companies"
            :key="i"
            class="table-yui-kit__tr"
          >
            <td class="table-yui-kit__td">
              {{ company.name }}

              <AlertTriangle
                v-if="company?.attention"
                :text="company?.description"
              />
            </td>
            <td v-if="state.isEdit" class="table-yui-kit__td center">
              <div class="table-yui-kit__wrapper">
                <YButton
                  class="table-yui-kit__td__delete-button"
                  size="small"
                  type="ghost"
                  @click="deleteCompany(i)"
                >
                  <YIcon name="delete-small" />
                </YButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <YButton
      v-if="state.isEdit"
      size="small"
      :class="{
        'attach-company-component__btn': true,
        'no-empty': state.entity.companies?.length
      }"
      @click="state.showSelectCompanyModal = true"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить из базы
    </YButton>

    <SelectAttachmentModal
      v-if="state.showSelectCompanyModal"
      :list="state.entity.companies"
      :open="state.showSelectCompanyModal"
      :type-recource="RecourcesEntityEnum.instrument"
      @response="unmountCompaniesModal"
      @unmount="state.showSelectCompanyModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachCompanyComponent } from '@/components/Company/interfaces/interface';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const props = withDefaults(defineProps<IAttachCompanyComponent>(), {
  editable: false
});

const state = reactive({
  isEdit: props.editable,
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

const unmountCompaniesModal = (res): void => {
  state.entity.companies = res;
};

const deleteCompany = (index: number): void => {
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);
};
</script>

<style scoped>
.attach-company-component {
  width: 100%;
  margin-top: 10px;
}

table.table-yui-kit {
  overflow: hidden;
  border: 0;
  width: 100%;
  table-layout: fixed;
}
table.table-yui-kit tr.table-yui-kit__tr {
  --cursor: default;

  & td.table-yui-kit__td {
    height: 40px;
    padding: 3px 8px;
  }

  & .table-yui-kit__td__delete-button {
    padding: 0 4px;
    min-height: 24px;
    background-color: transparent;

    & .icon-yui-kit {
      color: var(--error-dark-color);
    }

    &.disabled-yui-kit {
      &:hover .icon-yui-kit,
      & .icon-yui-kit {
        color: var(--border-color);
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

  & th.table-yui-kit__th {
    font-size: 14px;
    line-height: 16.94px;
    color: #1d2433;
    text-align: center;
    &:last-child {
      border-right: 0;
    }
  }

  & td.table-yui-kit__td {
    font-size: 14px;
    line-height: 19.36px;
    text-align: left;
    color: #181818;
    &:last-child {
      border-right: 0;
    }

    &.center {
      text-align: center;
    }
  }
}

.attach-company-component__btn {
  &.no-empty {
    justify-self: end;
    margin-top: 10px;
  }
}

table.table-yui-kit tr.table-yui-kit__tr:hover,
table.table-yui-kit tr.table-yui-kit__tr.active {
  background-color: transparent;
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

.table-yui-kit__wrapper {
  display: flex;
  justify-content: center;
}
</style>
