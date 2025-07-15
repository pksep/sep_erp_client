<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseEquipment-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseEquipment-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalBaseEquipment-hiddens">
        <h3 data-testid="ModalBaseEquipment-title">Добавление Оборудования</h3>
        <div class="body_table_instr">
          <DynamicComponentTable
            :title="'Тип'"
            :items="state.allEquipmentType"
            @search="serhType"
            @clickMat="clickEquipmentType"
            data-testid="ModalBaseEquipment-dynamicComponentTable-type"
          />
          <DynamicComponentTable
            :title="'Подтип'"
            :items="state.allEquipmentSubtype"
            @search="serhPType"
            @clickMat="clickEquipmentPType"
            data-testid="ModalBaseEquipment-dynamicComponentTable-subtype"
          />
          <DynamicComponentTable
            :title="' Наименование (Марка / типоразмер)'"
            :items="state.allEquipment"
            @search="serhEq"
            @clickMat="clickEquipment"
            @dbClickMat="dbClickEquipment"
            data-testid="ModalBaseEquipment-dynamicComponentTable-name"
          />
        </div>
        <div class="btn-control body_table_instr" v-if="state.hasAcess">
          <button
            class="btn-small btn-add"
            v-if="!props.get_one"
            @click="addEquipmentToList"
            data-testid="ModalBaseEquipment-Button-Select"
          >
            Выбрать
          </button>
          <button
            class="btn-small btn-add"
            v-if="props.get_one"
            @click="returnOneEquipment"
            data-testid="ModalBaseEquipment-Button-SelectOne"
          >
            Выбрать
          </button>
        </div>
        <div v-if="state.equipmentList?.length">
          <table data-testid="ModalBaseEquipment-Table">
            <thead data-testid="ModalBaseEquipment-TableHead">
              <tr data-testid="ModalBaseEquipment-TableHead-TableRow">
                <th data-testid="ModalBaseEquipment-TableHeader-Selected">
                  Выбранное
                </th>
                <th data-testid="ModalBaseEquipment-TableHeader-Action">
                  Действие
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="eq of state.equipmentList"
                :key="eq"
                :data-testid="`ModalBaseEquipment-TableRow${eq.id}`"
              >
                <td :data-testid="`ModalBaseEquipment-TableCell-Name${eq.id}`">
                  {{ eq.name }}
                </td>
                <td
                  class="delete_span"
                  @click="delEQ(eq.id)"
                  :data-testid="`ModalBaseEquipment-TableCell-Delete${eq.id}`"
                >
                  удалить
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalBaseEquipment-Buttons-Control"
        >
          <div
            class="btn-control out-btn-control"
            v-if="!props.get_one"
            data-testid="ModalBaseEquipment-Buttons"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalBaseEquipment-Button-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="addEquipment"
              data-testid="ModalBaseEquipment-Button-AddSelected"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalInformation
      :open="Boolean(state.eq_modal_id)"
      :id="state.eq_modal_id"
      :data-testid="`ModalBaseEquipment-modalInformation${state.eq_modal_id}`"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" data-testid="ModalBaseEquipment-loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на "Присвоить к..." -> "Присвоить к оборудованию"
 */

import { random } from 'lodash';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import DynamicComponentTable from '@/UI/DynamicComponentTable.vue';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useEquipmentStore } from '@/stores/equipment';
import { useUsersStore } from '@/stores/users';
import { IModalBaseEquipmentProps } from '@/components/Equipment/interfaces/interfaces';

const usersStore = useUsersStore();
const equipmentStore = useEquipmentStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalBaseEquipmentProps>(), {});

const state = reactive({
  loader: false,
  equipmentT: null,
  equipmentPT: null,
  eq_modal_id: null,
  keyModalInformation: random(1, 999),
  equipmentList: [],
  equipmentListId: [],
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() => equipmentStore.allEquipment),
  equipment: computed(() => equipmentStore.equipment),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

const unmountCloseModal = (): void => {
  state.eq_modal_id = null;
};

const clickEquipmentType = equipment => {
  state.equipmentT = equipment;
  equipmentStore.filterAllPTEquipment(state.equipmentT);
};
const clickEquipmentPType = equipmentPT => {
  state.equipmentPT = equipmentPT;
  equipmentStore.getOneEquipmentPType(state.equipmentPT.id);
};

const clickEquipment = eq => {
  equipmentStore.fetchOneEquipment(eq.id);
};
const dbClickEquipment = eq => {
  state.eq_modal_id = eq.id;
  state.keyModalInformation = random(10, 999);
};
const addEquipmentToList = () => {
  if (!state.equipment) return 0;

  let add = true;
  if (state.equipmentList?.length) {
    for (const eq of state.equipmentList) {
      if (eq.id == state.equipment.id) add = false;
    }
  }
  if (add) {
    state.equipmentListId.push(state.equipment.id);
    state.equipmentList.push(state.equipment);
  }
};
const returnOneEquipment = () => {
  if (!state.equipment) return 0;
  emits('unmount', state.equipment);
  return destroyModalF();
};
const delEQ = id => {
  state.equipmentList = state.equipmentList.filter(eq => eq.id != id);
  state.equipmentListId = state.equipmentListId.filter(eq => eq != id);
};
const addEquipment = () => {
  destroyModalF();
  emits('unmount', {
    equipmentListId: state.equipmentListId,
    equipmentList: state.equipmentList
  });
};
const serhType = eq => {
  equipmentStore.searchTypeEq(eq);
};
const serhPType = eq => {
  equipmentStore.searchPTypeEq(eq);
};
const serhEq = eq => {
  equipmentStore.searchEq(eq);
};
onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  await equipmentStore.fetchAllEquipment(true);
  state.loader = false;
  if (props.listEquipment) {
    state.equipmentList = props.listEquipment;
    props.listEquipment.forEach(el => state.equipmentListId.push(el.id));
  }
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
