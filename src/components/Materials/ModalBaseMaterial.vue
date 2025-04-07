<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseMaterial-LeftCloseButton"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseMaterial-RightContent"
    >
      <div :style="hiddens" data-testid="ModalBaseMaterial-Hiddens">
        <h3 data-testid="ModalBaseMaterial-Title">Добавление материала</h3>

        <div class="body_table_instr">
          <MaterialTableList
            @set_material="unmount_set_material"
            :default-instans="props.instanMaterial"
            data-testid="ModalBaseMaterial-MaterialTableList"
          />
        </div>
        <div
          class="btn-control body_table_instr"
          v-if="state.hasAcess && !props.getOneMaterial"
        >
          <button
            class="btn-small btn-add"
            @click="addMaterialToList"
            data-testid="ModalBaseMaterial-AddButton"
          >
            Выбрать
          </button>
        </div>
        <div
          v-if="state.materialList.length > 0 && !props.getOneMaterial"
          data-testid="ModalBaseMaterial-Table"
        >
          <table data-testid="ModalBaseMaterial-MaterialTable">
            <thead data-testid="ModalBaseMaterial-TableHead">
              <tr data-testid="ModalBaseMaterial-TableRow">
                <th
                  v-if="!props.matLightList"
                  data-testid="ModalBaseMaterial-ArticleHeader"
                >
                  Артикул
                </th>
                <th data-testid="ModalBaseMaterial-SelectedHeader">
                  Выбранное
                </th>
                <th
                  v-if="!props.matLightList"
                  data-testid="ModalBaseMaterial-UnitHeader"
                >
                  ЕИ
                </th>
                <th
                  v-if="!props.matLightList"
                  data-testid="ModalBaseMaterial-QuantityHeader"
                >
                  Количество
                </th>
                <th data-testid="ModalBaseMaterial-ActionHeader">Действие</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item of state.materialList"
                :key="item.id"
                :data-testid="`ModalBaseMaterial-MaterialRow${item.id}`"
              >
                <td
                  class="td_kolvo"
                  v-if="!props.matLightList"
                  :data-testid="`ModalBaseMaterial-DesignationInput${item.id}`"
                >
                  <input
                    class="inputs-small"
                    @change="e => changeDesignation(e.target, item)"
                    type="text"
                    :value="item.designation"
                    :data-testid="`ModalBaseMaterial-DesignationInputField${item.id}`"
                  />
                </td>
                <td :data-testid="`ModalBaseMaterial-MaterialName${item.id}`">
                  {{ item.name }}
                </td>
                <td
                  v-if="!props.matLightList"
                  class="center"
                  :data-testid="`ModalBaseMaterial-MathLight${item.id}`"
                >
                  <select
                    class="select-small"
                    @change="e => item.units"
                    :data-testid="`ModalBaseMaterial-UnitSelect${item.id}`"
                  >
                    <option
                      :value="1"
                      :selected="item.units == 1"
                      v-if="showUnitByInx(item, 0)"
                      :data-testid="`ModalBaseMaterial-Table${item.id}-UnitOption1`"
                    >
                      шт
                    </option>
                    <option
                      :value="2"
                      :selected="item.units == 2"
                      v-if="showUnitByInx(item, 1)"
                      :data-testid="`ModalBaseMaterial-Table${item.id}-UnitOption2`"
                    >
                      л
                    </option>
                    <option
                      :value="3"
                      :selected="item.units == 3"
                      v-if="showUnitByInx(item, 2)"
                      :data-testid="`ModalBaseMaterial-Table${item.id}-UnitOption3`"
                    >
                      кг
                    </option>
                    <option
                      :value="4"
                      :selected="item.units == 4"
                      v-if="showUnitByInx(item, 3)"
                      :data-testid="`ModalBaseMaterial-Table${item.id}-UnitOption4`"
                    >
                      м
                    </option>
                    <option
                      :value="5"
                      :selected="item.units == 5"
                      v-if="showUnitByInx(item, 4)"
                      :data-testid="`ModalBaseMaterial-Table${item.id}-UnitOption5`"
                    >
                      м.куб
                    </option>
                  </select>
                </td>
                <td
                  class="td_kolvo"
                  v-if="!props.matLightList"
                  :data-testid="`ModalBaseMaterial-QuantityInput${item.id}`"
                >
                  <input
                    class="inputs-small"
                    @input="e => changeKolvo(e, item)"
                    type="number"
                    :value="item.quantity"
                    :data-testid="`ModalBaseMaterial-QuantityInputField${item.id}`"
                  />
                </td>
                <td
                  class="delete_span"
                  @click="delMat(item.id)"
                  :data-testid="`ModalBaseMaterial-DeleteButton${item.id}`"
                >
                  удалить
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalBaseMaterial-ButtonControl-Wrapper"
        >
          <div
            class="btn-control out-btn-control wh_70p"
            v-if="state.hasAcess"
            data-testid="ModalBaseMaterial-ButtonControl"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              v-if="!props.getOneMaterial"
              data-testid="ModalBaseMaterial-CancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="addMaterials"
              v-if="!props.getOneMaterial"
              data-testid="ModalBaseMaterial-AddSelectedButton"
            >
              Добавить выбранное
            </button>
            <button
              class="btn-status"
              @click="exit"
              v-if="props.getOneMaterial"
              data-testid="ModalBaseMaterial-CancelButtonSingle"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="returnOneMaterial"
              v-if="props.getOneMaterial"
              data-testid="ModalBaseMaterial-AddSelectedButtonSingle"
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
 * Создать изделие
 * [DiscoveryConditions]:
 * Кликнул на "Комплектация - Добавить" Выбрать "Стандартную или покупную деталь (тип ПД)"
 */
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import { reactive, computed, onMounted } from 'vue';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { IModalBaseMaterialProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalBaseMaterialProps>(), {
  matLightList: false
});

const emit = defineEmits(['unmount_material']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  material: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  materialList: [],
  materialListId: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmount_set_material = newMaterial => {
  state.material = newMaterial;
  console.log('unomuntSetMaterial: ', newMaterial);
};

const addMaterialToList = () => {
  if (!state.material) return showMessage('', 'Сначала выберите материал', 'w');

  // Проверяем на дублирование
  let add = true;
  if (state.materialList.length > 0) {
    for (const mat of state.materialList) {
      if (mat.id == state.material.id) add = false;
    }
  }
  if (!add) return false;

  const { units_measurement } = state.material;
  let ez = 1;

  if (units_measurement)
    for (const units of units_measurement) {
      if (units.used) ez = units.units_type;
    }
  state.materialListId.push(state.material.id);
  state.materialList.push({
    designation: '',
    id: state.material.id,
    name: state.material?.name,
    quantity: 1,
    units: ez,
    units_measurement
  });
};

const showUnitByInx = (item, _inx) => {
  const units_measurement = item?.units_measurement;
  if (!units_measurement || !units_measurement[_inx]) return false;

  return units_measurement[_inx]?.used;
};

const delMat = id => {
  state.materialList = state.materialList.filter(mat => mat.id != id);
  state.materialListId = state.materialListId.filter(mat => mat != id);
};

const addMaterials = () => {
  for (const mat of state.materialList) {
    if (!Number(mat.units)) {
      let count = 1;
      for (const obj in mat.units) {
        if (mat.units[obj]) {
          mat.units = count;
          break;
        }
        count++;
      }
    }
  }
  destroyModalF();
  emit('unmount_material', {
    materialListId: state.materialListId,
    materialList: state.materialList
  });
};

const returnOneMaterial = () => {
  if (!state.material) return 0;
  emit('unmount_material', {
    material: state.material
  });
  destroyModalF();
};

const exit = () => {
  emit('unmount_material', {
    material: null
  });
  destroyModalF();
};

const changeKolvo = (event, material): void => {
  const newValue = Number(event.target.value);
  if (!newValue || newValue < 1 || !Number.isInteger(newValue)) {
    showMessage(
      '',
      'Запрещено вводить числа меньше единицы или не целые.',
      'w'
    );
    event.target.value = material.quantity;
  } else {
    material.quantity = newValue;
  }
};

const changeDesignation = (val, mat) => {
  mat.designation = val.value;
};

onMounted(async () => {
  if (props.allMaterial) {
    for (const item of props.allMaterial) {
      if (!item?.units_measurement) {
        const material = await materialStore.fetchGetOneMaterial({
          id: item?.id,
          light: true
        });
        if (material)
          state.materialList.push({
            ...item,
            units_measurement: material.units_measurement
          });
      } else state.materialList.push(item);

      state.materialListId.push(item.id);
    }
  }
});
</script>

<style scoped>
.inputs-small {
  width: 100px;
  max-width: 97%;
  text-align: center;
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
