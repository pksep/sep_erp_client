<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="
        () => {
          destroyModalF('unmount');
        }
      "
      data-testid="ModalBaseInventary-Destroy-Left"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseInventary-Destroy-Right"
    >
      <div :style="hiddens" data-testid="ModalBaseInventary-Destroy-Hiddens">
        <h3 data-testid="ModalBaseInventary-Headings">
          Добавление Техники или инвентаря
        </h3>
        <div
          class="body_table_instr"
          data-testid="ModalBaseInventary-BodyTable"
        >
          <DynamicComponentTable
            :title="'Тип'"
            :items="state.getTypeInventary"
            @search="searchT"
            @clickMat="clickTInventary"
            data-testid="ModalBaseInventary-Table-Type"
          />
          <DynamicComponentTable
            :title="'Подтип'"
            :items="state.getSubtypeInventary"
            @search="searchTP"
            @clickMat="clickPTInventary"
            data-testid="ModalBaseInventary-Table-Subtype"
          />
          <DynamicComponentTable
            :title="' Наименование'"
            :items="state.getInventary"
            @search="search"
            @clickMat="clickInventary"
            data-testid="ModalBaseInventary-Table-Name"
          />
        </div>
        <div
          class="btn-control body_table_instr"
          v-if="state.hasAcess"
          data-testid="ModalBaseInventary-BodyTable"
        >
          <button
            class="btn-small btn-add"
            v-if="!props.get_one"
            @click="addInventaryToList"
            data-testid="ModalBaseInventary-Inventary-Select"
          >
            Выбрать
          </button>
          <button
            class="btn-small btn-add"
            v-if="props.get_one"
            @click="returnOneInventary"
            data-testid="ModalBaseInventary-Inventary-Return"
          >
            Выбрать
          </button>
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
              data-testid="ModalBaseInventary-Button-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="addInventary"
              data-testid="ModalBaseInventary-Button-Add"
            >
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
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на кнопку "присвоить к ..." -> "Присвоить к Технике или инвентарю"
 */

import { random } from 'lodash';
import DynamicComponentTable from '@/UI/DynamicComponentTable.vue';

import { computed, onMounted, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import { useModal } from '@/extensions/use-modal';
import { IModalBaseInventaryProps } from '@/components/Inventary/interfaces/interfaces';

const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalBaseInventaryProps>(), {
  get_one: true
});
const emits = defineEmits(['unmount']);
const inventaryStore = useInventaryStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  inventaryT: null,
  inventaryPT: null,
  inventary: null,

  showModalInformationEq: false,
  keyModalInformation: random(1, 999),

  inventaryList: [],
  inventaryListId: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  ),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary),
  getOneInventary: computed(() => inventaryStore.getOneInventary)
});
const search = val => {
  inventaryStore.searchInventary(val);
};
const searchT = val => {
  inventaryStore.searchTInventary(val);
};
const searchTP = val => {
  inventaryStore.searchPTInventary(val);
};
const clickTInventary = inventary => {
  if (state.inventaryT && state.inventaryT.id == inventary.id) {
    inventaryStore.resetFilterInventary();
    return inventaryStore.resetFilterTInventary();
  }
  state.inventaryT = inventary;
  inventaryStore.filterPTByTInvetary(inventary);
  if (inventary.inventary) {
    /**
     * @TODO функция не реализована.
     * @date 22.07.2024
     */
    inventaryStore.filterNameMaterialByPT(inventary.inventary);
  }
};
const clickPTInventary = inventary => {
  if (state.inventaryPT && state.inventaryPT.id == inventary.id)
    return inventaryStore.resetFilterInventary();
  state.inventaryPT = inventary;
  if (inventary.inventary) {
    /**
     * @TODO функция не реализована.
     * @date 22.07.2024
     */
    inventaryStore.filterNameMaterialByPT(inventary.inventary);
  }
};
const clickInventary = async inventary => {
  state.inventary = inventary;
  await inventaryStore.fetchOneInventary(inventary.id);
};
const addInventaryToList = () => {
  if (!state.inventary) return false;
};
/**
 * @TODO функция не реализована.
 * @date 22.07.2024
 */
const addInventary = () => {
  if (!state.inventary) return 0;
  emits('unmount', state.inventary);
  return destroyModalF();
};
const returnOneInventary = () => {
  if (!state.inventary) return 0;
  emits('unmount', state.inventary);
  return destroyModalF();
};
onMounted(async () => {
  await inventaryStore.fetchAllInventary();
  await inventaryStore.fetchAllPInventary();
  await inventaryStore.fetchAllNameInventary();
});
</script>

<style scoped>
.delete_span {
  font-size: 11px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  color: rgb(211, 102, 102);
  border: none;
  font-weight: bold;
}
.delete_span:hover {
  color: rgb(184, 52, 52);
}
.body_table_instr {
  width: 1150px;
  display: flex;
}
.table_rek {
  width: 420px;
}
.table-filter-bproveder th {
  width: 158px;
}
.left-block-bprovider {
  width: 528px;
  float: left;
}
.left-block-bprovider .btn-control {
  margin-top: 20px;
}
.right-block-bprovider {
  margin-left: 20px;
  width: 1030px;
}
.block {
  display: flex;
  flex-direction: column;
}
.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.first-block-description p {
  margin-left: 5px;
  float: left;
  width: 30%;
}
.first-block-description input {
  width: 150px;
}
textarea {
  height: 90px;
  width: 350px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}
.btn-black {
  width: max-content;
  height: 45px;
}
.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}
.provider_table {
  width: 520px;
}

.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 80%;
}
.left-block-modal {
  width: 20%;
  height: 10000px;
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
    width: 1%;
  }
  to {
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 20%;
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
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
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
