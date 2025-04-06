<template>
  <div class="editor__specification-characteristic__table">
    <h3 class="editor__specification-headings">{{ props.title }}</h3>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="67%">Наименование</th>
            <th class="table-yui-kit__th colored" width="15%">ЕИ</th>
            <th class="table-yui-kit__th colored" width="18%">Значение</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="table-yui-kit__tr"
            v-for="(har, inx) in state.characteristic"
            :key="inx"
          >
            <td class="table-yui-kit__td left" width="55%">
              {{ har.name }}
            </td>
            <td class="table-yui-kit__td" width="20%">
              {{ har.ez }}
            </td>
            <td class="table-yui-kit__td" width="25%">
              {{ har.znach }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import { UnitsEnum } from '@sep-erp-server/zod-shared';
import type { ICharacteristicTableProps } from './interfaces/interfaces';

const props = defineProps<ICharacteristicTableProps>();

const model = defineModel();

const defaultParametrs = [
  {
    name: 'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
    ez: 'ч',
    znach: 0
  },
  { name: 'Норма времени вспомогательная', ez: 'ч', znach: 0 },
  { name: 'Норма времени на сборку', ez: 'ч', znach: 0 }
];

const state = reactive({
  characteristic: model.value || defaultParametrs,
  units: Object.values(UnitsEnum)
});

watchEffect(() => {
  if (model.value?.length > 1) {
    state.characteristic = model.value;
  } else {
    state.characteristic = defaultParametrs;
  }
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  line-height: 16.94px;
}

table.table-yui-kit td.table-yui-kit__td {
  &.left {
    text-align: left;
  }

  padding: 11.5px 8px;
}

.table-input {
  width: 100%;
  font-size: 14px;
  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.editor__specification-characteristic__table {
  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

.characteristic__buttons {
  display: grid;
  justify-items: center;

  & > button {
    width: 241px;
    justify-content: center;
  }
}

.characteristic__dropdown {
  --width: 75px;
  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }

  & :deep(.select-list-yui-kit__current) {
    height: 44px;
  }

  &:disabled {
    background-color: red;
  }
}

.characteristic__table-td__button {
  width: 100%;
  justify-content: center;
}
span.characteristic__table-span {
  color: var(--text-blue);
  text-decoration: underline;
}

.characteristic__button-choose-modal {
  & .icon-yui-kit {
    --color: var(--blue1);
  }
}
</style>
