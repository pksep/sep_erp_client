<template>
  <div class="editor__specification-characteristic__table">
    <h3 class="editor__specification-headings">{{ props.title }}</h3>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="50%">Наименование</th>
            <th class="table-yui-kit__th colored" width="20%">ЕИ</th>
            <th class="table-yui-kit__th colored" width="20%">Значение</th>
            <th class="table-yui-kit__th colored" width="10%"></th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="table-yui-kit__tr"
            v-for="(har, inx) in state.characteristic"
            :key="har.name + inx"
            @click="state.selectHaracteristic = { har, inx }"
          >
            <td class="table-yui-kit__td" width="40%">
              <YInput class="initial table-input" v-model="har.name" />
            </td>
            <td class="table-yui-kit__td" width="20%">
              <YInput class="initial table-input" v-model="har.ez" />
            </td>
            <td class="table-yui-kit__td" width="20%">
              <YInputNumber class="initial table-input" @input="har.znach" />
            </td>
            <td class="table-yui-kit__td table-yui-kit__td_button" width="15%">
              <YButton type="ghost" @click="removeCharacteristic(inx)">
                <YIcon name="delete-small" color="var(--red5)" />
              </YButton>
            </td>
          </tr>
          <tr class="table-yui-kit__tr">
            <td class="table-yui-kit__td_buttons" colspan="4">
              <div class="characteristic__buttons">
                <YButton type="ghost" @click="addHaracteristic">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus" />
                  </template>
                  Добавить
                </YButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type { ICharacteristicTableProps } from './interfaces/interfaces';

const props = defineProps<ICharacteristicTableProps>();

const model = defineModel();

const state = reactive({
  characteristic: model.value,
  selectHaracteristic: null
});

const addHaracteristic = () => {
  state.characteristic.push({ name: '', ez: '', znach: 0 });
};

const removeCharacteristic = (inx): void => {
  state.characteristic.splice(inx, 1);
};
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
}

table.table-yui-kit__td td.table-yui-kit__td {
    overflow-wrap: wrap;
    &:deep(fieldset.input-yui-kit) {
        width: 100px;
    }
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
    margin-bottom: 15px;
    font-size: 18px;
    margin: 0;
  }
}

.characteristic__buttons {
  display: grid;
  justify-items: center;
}
</style>
