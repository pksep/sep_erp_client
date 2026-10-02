<template>
  <div class="attach-provider-component" :data-testid>
    <YTable
      v-if="state.entity.providers.length > 0"
      class="table-yui-kit"
      :data-testid="`${dataTestid}-Table`"
    >
      <template #head>
        <YHeadTableRow
          class="table-yui-kit__tr"
          :data-testid="`${dataTestid}-Element-Thead-TableRow`"
        >
          <YTableTh
            class="table-yui-kit__th"
            width="192"
            :data-testid="`${dataTestid}-Element-Thead-ThInn`"
            data-tour-id="AttachProvidersComponent-Column-Inn-1"
          >
            ИНН
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            width="272"
            :data-testid="`${dataTestid}-Element-Thead-ThName`"
            data-tour-id="AttachProvidersComponent-Column-Naimenovanie-2"
          >
            Наименование
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th"
            width="50"
            :data-testid="`${dataTestid}-Element-Thead-ThDelete`"
            data-tour-id="AttachProvidersComponent-Column-Stolbec3-3"
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(provider, i) of state.entity.providers"
          :key="provider.id"
          class="table-yui-kit__tr"
          :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}`"
        >
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdInn`"
          >
            {{ provider.inn }}
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdName`"
          >
            {{ provider.name }}
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td small center"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdDelete`"
          >
            <div class="attach-providers-component__wrapper">
              <IconButton
                :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdDelete-Button`"
                @click="deleteProvider(i)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <YButton
      v-if="state.isEdit"
      size="small"
      :class="{
        'attach-provider-component__btn': true,
        'no-empty': state.entity.providers?.length
      }"
      :data-testid="`${dataTestid}-Button`"
      @click="state.showSelectProviderModal = true"
      data-tour-id="AttachProvidersComponent-Button-DobavitIzBazy-1"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalListProvider
      v-if="state.showSelectProviderModal"
      :data-testid="`${dataTestid}-ModalListProvider`"
      :default-providers="state.entity.providers"
      @change="unmountProvidersModal"
      @unmount="state.showSelectProviderModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachProviderComponent } from '@/components/BaseProvider/interfaces/interfaces';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider.vue';
import IconButton from '@/UI/Button/IconButton.vue';

const props = withDefaults(defineProps<IAttachProviderComponent>(), {
  editable: false,
  dataTestid: 'AttachProvidersComponent'
});

const state = reactive({
  isEdit: props.editable,
  showSelectProviderModal: false,
  entity: {
    providers: []
  }
});

const entity = defineModel();

onMounted(async () => {
  state.entity = { providers: entity };
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

const unmountProvidersModal = (res): void => {
  state.entity.providers = res;
};

const deleteProvider = (index: number): void => {
  state.entity.providers = state.entity.providers.filter((_, i) => i !== index);
};
</script>

<style scoped>
.attach-provider-component {
  width: 100%;
  margin-top: 10px;

  & table {
    overflow: hidden;

    & tr {
      --cursor: default;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 2px;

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
        height: 40px;
        font-size: 14px;
        font-weight: 700;
        text-align: center;
      }

      & td {
        font-size: 16px;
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

.attach-provider-component__btn {
  &.no-empty {
    justify-self: end;
    margin-top: 10px;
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
  --background: var(--surface-input-secondary);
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

.table-yui-kit__th {
  height: 40px;
}

.attach-providers-component__wrapper {
  display: flex;
  justify-content: center;
}
</style>
