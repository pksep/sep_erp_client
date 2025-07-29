<template>
  <div>
    <div>
      <h3 data-testid="CharacteristicTitle-h3-DetailsCharacteristics">
        Характеристики детали
      </h3>
      <table
        class="tables_bf"
        data-testid="CharacteristicTable-table-DetailsCharacteristics"
      >
        <thead>
          <tr>
            <th data-testid="CharacteristicTable-th-Name">Наименование</th>
            <th data-testid="CharacteristicTable-th-Unit">ЕИ</th>
            <th data-testid="CharacteristicTable-th-Value">Значение</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="tr_haracteristic td-row"
            v-for="(har, inx) in state.characteristic"
            :key="inx"
            @click="selectHaracteristicFunction(har, inx)"
            :data-testid="`CharacteristicTable-Tbody-TableRow${inx}`"
          >
            <td :data-testid="`CharacteristicTable-Tbody-TableName${inx}`">
              <input
                type="text"
                :value="har.name"
                class="inputs-small"
                @change="
                  e =>
                    changeHaracteristic(
                      (e.target as HTMLInputElement).value,
                      'name',
                      inx
                    )
                "
                :data-testid="`CharacteristicTable-Input-Name${inx}`"
              />
            </td>
            <td class="center" :data-testid="`CharacteristicTable-Unit${inx}`">
              <input
                type="text"
                :value="har.ez"
                style="width: 50px"
                class="inputs-small center small"
                @change="
                  e =>
                    changeHaracteristic(
                      (e.target as HTMLInputElement).value,
                      'ez',
                      inx
                    )
                "
                :data-testid="`CharacteristicTable-Input-Unit${inx}`"
              />
            </td>
            <td
              class="center"
              :data-testid="`CharacteristicTable-Value-${inx}`"
            >
              <input
                type="text"
                :value="har.znach"
                style="width: 50px; text-align: center"
                class="inputs-small"
                @change="
                  e =>
                    changeHaracteristic(
                      (e.target as HTMLInputElement).value,
                      'znach',
                      inx
                    )
                "
                :data-testid="`CharacteristicTable-Input-Value${inx}`"
              />
            </td>
          </tr>
        </tbody>
      </table>
      <div
        class="btn-control"
        v-if="props.acess"
        data-testid="HaracteristicZag-Div-BtnControl"
      >
        <button
          class="btn-add btn-small"
          @click="addHaracteristic"
          data-testid="HaracteristicZag-Button-Add"
        >
          Добавить
        </button>
        <button
          class="btn-small btn-del"
          @click="removeHaracteristic"
          data-testid="HaracteristicZag-button-Remove"
        >
          Удалить
        </button>
      </div>
    </div>
    <h3 data-testid="CharacteristicTitle-h3-BlanksCharacteristics">
      Характеристики заготовки
    </h3>
    <table
      class="tables_bf"
      data-testid="CharacteristicTable-table-BlanksCharacteristics"
    >
      <thead>
        <tr>
          <th data-testid="CharacteristicTable-th-Name">Наименование</th>
          <th data-testid="CharacteristicTable-th-Unit">ЕИ</th>
          <th data-testid="CharacteristicTable-th-Value">Значение</th>
        </tr>
      </thead>
      <tbody>
        <tr data-testid="CharacteristicTable-tr-BlankMaterial">
          <td data-testid="CharacteristicTable-td-BlankMaterial">
            Материал заготовки
          </td>
          <td class="center" data-testid="CharacteristicTable-td-Unit">шт</td>
          <td
            class="td_link center"
            @click="getMaterialForDetal()"
            v-text="state.mat_zag?.name || 'Задать'"
            data-testid="CharacteristicTable-td-BlankMaterial-Value"
          ></td>
        </tr>
        <tr data-testid="CharacteristicTable-tr-BlankSubstituteMaterial">
          <td data-testid="CharacteristicTable-td-BlankSubstituteMaterial">
            Материал заготовки(Заменитель)
          </td>
          <td class="center" data-testid="CharacteristicTable-td-Unit">шт</td>
          <td
            class="td_link center"
            @click="getMaterialForDetal(true)"
            v-text="state.mat_zag_zam?.name || 'Задать'"
            data-testid="CharacteristicTable-td-BlankSubstituteMaterial-Value"
          ></td>
        </tr>
        <tr
          v-if="state.table_key && isShowHaracteristics('length')"
          data-testid="CharacteristicTable-tr-Length"
        >
          <td data-testid="CharacteristicTable-Length-Name">Длина (Д)</td>
          <td class="center" data-testid="CharacteristicTable-Length-Unit">
            мм
          </td>
          <td class="center" data-testid="CharacteristicTable-Length-Input">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'length');
                }
              "
              :value="state.workpiece_characterization['length']"
              :disabled="isDisabled('length')"
            />
          </td>
        </tr>
        <tr v-if="state.table_key && isShowHaracteristics('width')">
          <td>Ширина (Ш)</td>
          <td class="center">мм</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'width');
                }
              "
              :value="state.workpiece_characterization['width']"
              :disabled="isDisabled('width')"
              data-testid="CharacteristicTable-input-Width"
            />
          </td>
        </tr>
        <tr v-if="state.table_key && isShowHaracteristics('height')">
          <td>Высота (В)</td>
          <td class="center">мм</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'height');
                }
              "
              :value="state.workpiece_characterization['height']"
              :disabled="isDisabled('height')"
              data-testid="CharacteristicTable-input-Height"
            />
          </td>
        </tr>
        <tr v-if="state.table_key && isShowHaracteristics('wallThickness')">
          <td>Толщина стенки (ТС)</td>
          <td class="center">мм</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'wallThickness');
                }
              "
              :value="state.workpiece_characterization['wallThickness']"
              :disabled="isDisabled('wallThickness')"
              data-testid="CharacteristicTable-input-WallThickness"
            />
          </td>
        </tr>
        <tr v-if="state.table_key && isShowHaracteristics('outsideDiameter')">
          <td>Диаметр (НД)</td>
          <td class="center">мм</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'outsideDiameter');
                }
              "
              :value="state.workpiece_characterization['outsideDiameter']"
              :disabled="isDisabled('outsideDiameter')"
              data-testid="CharacteristicTable-input-Diameter"
            />
          </td>
        </tr>
        <tr v-if="state.table_key && isShowHaracteristics('thickness')">
          <td>Толщина (Т)</td>
          <td class="center">мм</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'thickness');
                }
              "
              :value="state.workpiece_characterization['thickness']"
              :disabled="isDisabled('thickness')"
              data-testid="CharacteristicTable-input-Thickness"
            />
          </td>
        </tr>
        <tr
          v-if="state.table_key && isShowHaracteristics('areaCrossSectional')"
        >
          <td>Площадь сечения (ПС)</td>
          <td class="center">м.кв</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'areaCrossSectional');
                }
              "
              :value="state.workpiece_characterization['areaCrossSectional']"
              :disabled="isDisabled('areaCrossSectional')"
              data-testid="CharacteristicTable-input-CrossSectionArea"
            />
          </td>
        </tr>
        <tr
          v-if="state.table_key && isShowHaracteristics('areaCrossSectional')"
        >
          <td>Плотность (П)</td>
          <td class="center">кг/м.куб</td>
          <td class="center">
            <input
              type="number"
              style="width: 100px"
              class="inputs-small center"
              v-model="state.workpiece_characterization.density"
              :disabled="true"
              data-testid="CharacteristicTable-input-Density"
            />
          </td>
        </tr>
        <tr>
          <td>Расчетная масса заготовки</td>
          <td class="center">кг</td>
          <td class="center">
            <input
              style="width: 100px"
              class="inputs-small center"
              :disabled="true"
              @input="
                event => {
                  validateInputValue(event, 'mass');
                }
              "
              :value="state.workpiece_characterization['mass']"
              data-testid="CharacteristicTable-input-CalculatedBlankMass"
            />
          </td>
        </tr>
        <tr>
          <td>Отходы</td>
          <td class="center">кг</td>
          <td class="center">
            <input
              style="width: 100px; text-align: center"
              class="inputs-small center"
              @input="
                event => {
                  validateInputValue(event, 'trash');
                }
              "
              :disabled="true"
              :value="state.workpiece_characterization['trash']"
              data-testid="CharacteristicTable-input-Waste"
            />
          </td>
        </tr>
      </tbody>
    </table>
    <ModalBaseMaterial
      :key="state.modalMaterialKey"
      v-if="state.modalMaterialKey"
      :data-testid="`CharacteristicTable-ModalBaseMaterial${state.modalMaterialKey}`"
      @unmount_material="unmount_material"
      :instanMaterial="1"
      :getOneMaterial="true"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import { calculateHaracteristics } from '@/components/BaseDetal/js/';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { onMounted, reactive, watch } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { IHaracteristicZagProps } from '@/components/BaseDetal/interfaces/interfaces';
import { moreMinusNum } from '@sep-erp-server/zod-shared';

const materialStore = useMaterialStore();

const emits = defineEmits(['unmount_har_zam']);
const props = withDefaults(defineProps<IHaracteristicZagProps>(), {
  acess: false
});

const state = reactive({
  modalMaterialKey: null,
  selectHaracteristic: null,
  mat_zag: null,
  mat_zag_zam: null,
  selectTypeMaterial: null,
  getIsZagZam: false,

  characteristic: [{ name: 'Масса детали', ez: 'кг', znach: 0 }],

  workpiece_characterization: {
    dxl: {
      d: 0,
      l: 0
    },
    length: 0,
    width: 0,
    height: 0,
    wallThickness: 0,
    outsideDiameter: 0,
    thickness: 0,
    areaCrossSectional: 0,
    density: 0,
    mass: 0,
    trash: 0
  },

  table_key: null
});

watch(
  () => state.workpiece_characterization,
  newValue => {
    const mass =
      newValue.density * (newValue.areaCrossSectional * newValue.length);

    state.workpiece_characterization.mass = mass || 0;
    const trash = Number(
      (mass - (Number(state.characteristic[0].znach) || 0)).toFixed(3)
    );
    state.workpiece_characterization.trash = moreMinusNum(trash) || 0;
    doemits();
  },
  { deep: true }
);

const unmount_material = ({ material }) => {
  if (state.getIsZagZam) {
    state.mat_zag_zam = material;
  } else {
    state.mat_zag = material;
    if (material) {
      state.selectTypeMaterial = material.typeMaterial;
      calcParametr(material);
    } else nullable();
  }

  state.table_key = random(1, 999);
  doemits();
};
// ТОЛЬКО ПЕРЕМЕННЫЕ ЗНАЧЕНИЯ МОЖНО РЕДАКТИРОВАТЬ !!!
const getMaterialForDetal = (getIsZagZam = false) => {
  state.modalMaterialKey = random(1, 999);
  state.getIsZagZam = getIsZagZam;
};

const validateInputValue = (event: Event, key: string): void => {
  const target = event.target as HTMLInputElement;
  let inputValue = target.value;

  inputValue = inputValue.replace(',', '.');

  if (inputValue.startsWith('.')) {
    inputValue = `0${inputValue}`;
  }

  if (inputValue.startsWith('0') && !inputValue.startsWith('0.')) {
    inputValue = inputValue.replace(/^0+/, '');
  }

  if (inputValue.includes('..')) {
    inputValue = inputValue.replace(/\.+/g, '.');
  }

  if (!inputValue) {
    inputValue = '0';
  }

  const regex = /^\d+(\.\d*)?$/;
  if (!regex.test(inputValue)) {
    target.value = `${state.workpiece_characterization[key]}`;
    return;
  }

  // eslint-disable-next-line prefer-const
  let [integerPart, fractionalPart = ''] = inputValue.split('.');

  if (integerPart.length > 10) {
    target.value = `${state.workpiece_characterization[key]}`;
    return showMessage('', 'Целая часть не может быть длиннее 10 цифр', 'w');
  }

  if (fractionalPart.length > 7) {
    fractionalPart = fractionalPart.slice(0, 7);
    inputValue = [integerPart, fractionalPart].join('.');
  }

  state.workpiece_characterization[key] = inputValue;
  target.value = inputValue;
};
const calcParametr = material => {
  if (!material) {
    return showMessage('', 'Не полный материал', 'i');
  }

  calculateHaracteristics(
    {
      ...material.characteristics
    },
    state
  );
  doemits();
};

const addHaracteristic = () => {
  state.characteristic.push({ name: 'Масса', ez: 'кг', znach: 0 });
};

const removeHaracteristic = () => {
  if (state.selectHaracteristic?.inx == 0) return false;
  if (state.selectHaracteristic) {
    state.characteristic.splice(state.selectHaracteristic.inx, 1);
    state.selectHaracteristic = null;
  }
};

const selectHaracteristicFunction = (har, inx) => {
  state.selectHaracteristic = { har, inx };
};

const changeHaracteristic = (val, inst, inx) => {
  if (inst == 'name') state.characteristic[inx].name = val;
  if (inst == 'ez') state.characteristic[inx].ez = val;
  if (inst == 'znach') {
    state.characteristic[inx].znach = val;
    if (inx == 0)
      state.workpiece_characterization.trash = moreMinusNum(
        Number(
          (
            state.workpiece_characterization.mass -
            Number(state.characteristic[0].znach)
          ).toFixed(3)
        )
      );
  }

  doemits();
};

const doemits = () => {
  emits('unmount_har_zam', {
    workpiece_characterization: state.workpiece_characterization,
    mat_zag: state.mat_zag,
    mat_zag_zam: state.mat_zag_zam,
    characteristic: state.characteristic
  });
};

const updateObj = data => {
  state.workpiece_characterization = {
    dxl: {
      d: data?.workpiece_characterization?.dxl?.d || 0,
      l: data?.workpiece_characterization?.dxl?.l || 0
    },
    length: data?.workpiece_characterization['length'] || 0,
    width: data?.workpiece_characterization?.width || 0,
    height: data?.workpiece_characterization?.height || 0,
    wallThickness: data?.workpiece_characterization?.wallThickness || 0,
    outsideDiameter: data?.workpiece_characterization?.outsideDiameter || 0,
    thickness: data?.workpiece_characterization?.thickness || 0,
    areaCrossSectional:
      data?.workpiece_characterization?.areaCrossSectional || 0,
    mass: data?.workpiece_characterization?.mass || 0,
    trash: data?.workpiece_characterization?.trash || 0,
    density: data?.workpiece_characterization?.density || 0
  };
};
// ОБнуляет заготовку материала
const nullable = () => {
  updateObj(null);
  doemits();
};

const isDisabled = field => {
  if (!state.selectTypeMaterial || !field) return true;
  return state.selectTypeMaterial?.characteristics[field]?.znach === 'variable'
    ? false
    : true;
};

const isAllVariableRecord = () => {
  if (!state.selectTypeMaterial?.characteristics) return true;
  const keys = Object.keys(state.workpiece_characterization);

  for (const key of keys) {
    const value = Number(state.workpiece_characterization[key]);
    if (
      state.selectTypeMaterial?.characteristics[key]?.znach === 'variable' &&
      (value === 0 || !state.workpiece_characterization[key])
    ) {
      return false;
    }
  }

  return true;
};

const isShowHaracteristics = key => {
  try {
    const tmCharacteristics = state.selectTypeMaterial?.characteristics;
    const materialCharacteristics = state.mat_zag?.characteristics;

    if (!tmCharacteristics || !materialCharacteristics) return false;
    if (!tmCharacteristics[key] || !materialCharacteristics[key]) return false;

    const tm = tmCharacteristics[key].znach === 'variable' ? true : false;
    const m = materialCharacteristics[key].znach > 0;
    return tm || m;
  } catch (err) {
    console.error(err);
  }
};

onMounted(async () => {
  if (!props.parent) return;

  state.characteristic = props.parent.characteristic;
  if (props.mat_zag_props) {
    state.mat_zag = props.mat_zag_props;
    if (state.mat_zag.typeMaterialsId)
      state.selectTypeMaterial = await materialStore.getOneTypeMaterial(
        state.mat_zag.typeMaterialsId
      );
  }
  if (props.mat_zag_zam_props) state.mat_zag_zam = props.mat_zag_zam_props;
  updateObj(props.parent);

  state.table_key = random(1, 999);
});

defineExpose({
  isAllVariableRecord
});
</script>

<style scoped>
table {
  width: 100%;
}
.td_link {
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
  color: rgb(17, 90, 124);
  font-size: 14px;
  text-align: center;
  font-weight: bold;
}
.td_link:hover {
  color: rgb(36, 140, 189);
}
</style>
