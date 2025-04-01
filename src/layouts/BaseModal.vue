<template>
  <YModal :open="state.openModal" @close="closeModal" class="base-modal">
    <section class="base-modal__section">
      <h3 class="base-modal__section-heading">{{ props.title }}</h3>
      <div class="base-modal__section__tables">
        <slot />
      </div>
      <YButton
        class="base-modal__section-select__button"
        size="small"
        :disabled="state.isDisabled"
        v-if="!props.getOne"
        @click="respons"
      >
        <template #left-icon>
          <YIcon name="plus" width="16" height="16" />
        </template>
        Добавить
      </YButton>
      <div
        class="table-yui-kit__border"
        v-if="state.list.length > 0 && !props.getOne"
      >
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="32%">Обозначение</th>
              <th class="table-yui-kit__th colored" width="35%">
                Наименование
              </th>
              <th class="table-yui-kit__th colored" width="8%">ЕИ</th>
              <th class="table-yui-kit__th colored" width="20%">Количество</th>
              <th class="table-yui-kit__th colored" width="7%"></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              class="table-yui-kit__tr"
              v-for="item of state.list"
              :key="item.id"
            >
              <td class="table-yui-kit__td">
                <template v-if="!props.isDesignationPossibleToEdit">
                  {{ item.designation }}
                </template>

                <YInput
                  v-if="props.isDesignationPossibleToEdit"
                  type="text"
                  v-model="item.designation"
                  class="table-input initial"
                />
              </td>
              <td class="table-yui-kit__td">{{ item.name }}</td>
              <td class="table-yui-kit__td">
                <YDropdown
                  v-if="false"
                  class="base-modal__dropdown"
                  :options="state.units"
                  @change="val => (item.units = state.units.indexOf(val) + 1)"
                  :defaultOption="state.units[item.units - 1]"
                />
                {{ state.units[item.units - 1] }}
              </td>
              <td class="table-yui-kit__td">
                <YInputNumber
                  v-model="item.quantity"
                  class="table-input active"
                  :min="0"
                />
              </td>
              <td class="table-yui-kit__td">
                <YButton type="ghost" @click="deleteItem(item.id)" size="small">
                  <YIcon name="delete-small" />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div class="base-modal__section-button-return">
      <YButton @click="state.openModal = false" type="outline">
        Отменить
      </YButton>
      <YButton @click="returnList"> Добавить </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { onBeforeMount, reactive, watchEffect } from 'vue';
import { IBaseModalProps, IListType } from './interfaces/interfaces';
import { UnitsEnum } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount', 'response']);

const props = withDefaults(defineProps<IBaseModalProps>(), {
  list: () => [],
  openModal: false,
  isDesignationPossibleToEdit: false
});

interface IStateType {
  isDisabled: boolean;
  isDelete: boolean;
  units: UnitsEnum[];
  list: IListType[];
  openModal: boolean;
}

const state = reactive<IStateType>({
  isDisabled: true,
  isDelete: false,
  units: Object.values(UnitsEnum),
  list: [],
  openModal: props.openModal
});

const selected = defineModel();

const respons = (): void => {
  if (!selected.value) return;
  const add = !state.list.some(item => item.id === selected.value.id);

  const defaultList = {
    designation: selected.value.designation,
    name: selected.value.name,
    id: selected.value.id,
    quantity: 1,
    units: 1,
    characteristics: selected.value.characteristics || null
  };
  if (add && !props.getOne) {
    state.list.push(defaultList);
    return;
  } else if (add && props.getOne) {
    state.list = [defaultList];
    return;
  }
  emits('response', state.list);
  state.openModal = false;
};

const returnList = (): void => {
  if (selected.value) {
    const add = !state.list.some(item => item.id === selected.value.id);

    if (add && props.getOne) state.list = [selected.value];
  }
  emits('response', state.list);
  state.openModal = false;
};

watchEffect(() => {
  state.isDisabled = props.isDisabled;
});

watchEffect(() => {
  state.openModal = props.openModal;
});

const deleteItem = id => {
  state.list = state.list.filter(cb => cb.id != id);
  state.isDelete = true;
};

const closeModal = (): void => {
  state.openModal = false;
  emits('unmount');
};

onBeforeMount(async () => {
  state.idsToIgnore = [Number(props?.relativeCbedId)]
    .concat(props.list.map(currentCbed => currentCbed.id))
    .filter(Boolean);

  if (props.list) state.list = props.list;
  state.openModal = props.openModal;
});
</script>

<style scoped>
.base-modal {
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
}

.base-modal__section {
  display: grid;
  padding: 30px;
  gap: 10px;
}

.base-modal__section-heading {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 5px;
}

.base-modal__section__tables {
  display: flex;
  column-gap: 20px;
  & :deep(.data-items) {
    --primary: #f8f9fd;
  }
  & :deep(div.tables) {
    gap: 20px;
  }
  & :deep(div.table-yui-kit__border) {
    --width: inherit;
  }
  & :deep(.base-pagination-table) {
    --background: #f8f9fd;
  }
  & :deep(.table-yui-kit__tr) {
    --background: var(--white);
  }
}

.base-modal__section-select__button {
  justify-self: end;
}

.base-modal__dropdown {
  --width: 75px;
  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0px 0px 22px 0px #00000012;
  padding: 15px;
  margin-inline: 30px;
  margin-bottom: 30px;
  gap: 20px;
}

.table-yui-kit__border {
  justify-self: start;
  width: var(--table-width, 50%);
}

.table-input {
  width: 100%;
  font-size: 14px;
  --background: var(--blue15);
  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit {
  table-layout: fixed;
  font-size: 14px;
  border: none;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  padding-block: 10px;
}

table.table-yui-kit
  tbody.table-yui-kit__tbody:has(tr.table-yui-kit__tr:last-child)
  td.table-yui-kit__td {
  border-bottom: 0;
}

table.table-yui-kit td.table-yui-kit__td {
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--red5));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: #d5d5d6;
    }
  }
}
</style>
