<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Добавить поставку</h3>
        <TableObjects @unmount="unmount_table" />

        <div v-if="state.position_list.length">
          <table style="width: 90%">
            <thead>
              <tr>
                <th>Выбранное</th>
                <th>Тип</th>
                <th>Кол-во, м</th>
                <th style="cursor: pointer" @click="allItemsDel">
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="pos of state.position_list" :key="pos">
                <td>{{ pos.name }}</td>
                <td>{{ returnTypePositions(pos.type) }}</td>
                <td class="center">{{ pos.kol }}</td>
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p class="checkbox_block_del" @click="delProd(pos)"></p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отменить
            </button>
            <button class="btn-status btn-black" @click="pushMaterial">
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход" -> поставщик -> добавить новый
 */

import TableObjects from '@/components/Sclad/MatEqInstrTechTable';
import { reactive, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import {
  returnTypePosition,
  TypeCategoryEnum
} from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  position_list: [],

  loader: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const unmount_table = data => {
  if (!data) return false;

  const { obj, type } = data;

  let check = true;
  for (const mat of state.position_list) {
    if (mat.obj.id == obj.id && mat.type == type) check = false;
  }
  // units_measurement
  if (check)
    state.position_list.push({
      kol: 1,
      name: obj.name,
      obj: obj,
      type: type
    });
  else check = true;
};

const returnTypePositions = (type: TypeCategoryEnum): string =>
  returnTypePosition(type)[0];

const delProd = mat => {
  const arr = [];
  for (const item of state.position_list) {
    if (item.obj.id == mat.obj.id && item.obj.type == mat.obj.type) continue;
    arr.push(item);
  }
  state.position_list = arr;
};

const allItemsDel = () => {
  state.position_list = [];
};

const pushMaterial = () => {
  emits('unmount', state.position_list);
  destroyModalF();
};
</script>

<style scoped>
.out-btn-control {
  position: fixed;
  bottom: 10px;
  width: 36%;
}
.table_material {
  display: flex;
  height: 500px;
  width: 880px;
}
.checkbox_parent {
  height: 15px;
}
table {
  height: fit-content;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 60vw;
}
.left-block-modal {
  width: 40vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
