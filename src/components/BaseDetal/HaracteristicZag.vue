<template>
  <div>
    <div>
      <h3>Характеристики детали</h3>
      <table class="tables_bf">
        <tr>
          <th>Наименование</th>
          <th>ЕИ</th>
          <th>Значение</th>
        </tr>
        <tr
          class="tr_haracteristic td-row"
          v-for="(har, inx) in characteristic"
          :key="har"
          @click="selectHaracteristicFunction(har, inx)"
        >
          <td>
            <input
              type="text"
              :value="har.name"
              class="inputs-small"
              @change="e => changeHaracteristic(e.target.value, 'name', inx)"
            />
          </td>
          <td class="center">
            <input
              type="text"
              :value="har.ez"
              style="width: 50px"
              class="inputs-small center small"
              @change="e => changeHaracteristic(e.target.value, 'ez', inx)"
            />
          </td>
          <td class="center">
            <input
              type="text"
              :value="har.znach"
              style="width: 50px; text-align: center"
              class="inputs-small"
              @change="e => changeHaracteristic(e.target.value, 'znach', inx)"
            />
          </td>
        </tr>
      </table>
      <div class="btn-control" v-if="acess">
        <button class="btn-add btn-small" @click="addHaracteristic">
          Добавить
        </button>
        <button class="btn-small btn-del" @click="removeHaracteristic">
          Удалить
        </button>
      </div>
    </div>
    <h3>Характеристики заготовки</h3>
    <table class="tables_bf">
      <tr>
        <th>Наименование</th>
        <th>ЕИ</th>
        <th>Значение</th>
      </tr>
      <tr>
        <td>Материал заготовки</td>
        <td class="center">шт</td>
        <td
          class="td_link center"
          @click="getMaterialForDetal()"
          v-text="mat_zag?.name || 'Задать'"
        ></td>
      </tr>
      <tr>
        <td>Материал заготовки(Заменитель)</td>
        <td class="center">шт</td>
        <td
          class="td_link center"
          @click="getMaterialForDetal(true)"
          v-text="mat_zag_zam?.name || 'Задать'"
        ></td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('length')">
        <td>Длина (Д)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization['length']"
            :disabled="isDisabled('length')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('width')">
        <td>Ширина (Ш)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.width"
            :disabled="isDisabled('width')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('height')">
        <td>Высота (В)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.height"
            :disabled="isDisabled('height')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('wallThickness')">
        <td>Толщина стенки (ТС)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.wallThickness"
            :disabled="isDisabled('wallThickness')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('outsideDiameter')">
        <td>Диаметр (НД)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.outsideDiameter"
            :disabled="isDisabled('outsideDiameter')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('thickness')">
        <td>Толщина (Т)</td>
        <td class="center">мм</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.thickness"
            :disabled="isDisabled('thickness')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('areaCrossSectional')">
        <td>Площадь сечения (ПС)</td>
        <td class="center">м.кв</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.areaCrossSectional"
            :disabled="isDisabled('areaCrossSectional')"
          />
        </td>
      </tr>
      <tr v-if="table_key && isShowHaracteristics('areaCrossSectional')">
        <td>Плотность (П)</td>
        <td class="center">кг/м.куб</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.density"
            :disabled="true"
          />
        </td>
      </tr>
      <tr>
        <td>Расчетная масса заготовки</td>
        <td class="center">кг</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px"
            class="inputs-small center"
            v-model="workpiece_characterization.mass"
          />
        </td>
      </tr>
      <tr>
        <td>Отходы</td>
        <td class="center">кг</td>
        <td class="center">
          <input
            type="number"
            style="width: 100px; text-align: center"
            class="inputs-small center"
            v-model="workpiece_characterization.trash"
          />
        </td>
      </tr>
    </table>
    <ModalBaseMaterial
      :key="modalMaterialKey"
      v-if="modalMaterialKey"
      @unmount_material="unmount_material"
      :instanMaterial="1"
      :getOneMaterial="true"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { mapActions } from 'vuex';
import { showMessage } from '@/js';
import { moreMinusNum } from '@/js/methods';
import { calculateHaracteristics } from '@/components/BaseDetal/js/';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';

export default {
  props: {
    parent: {},
    mat_zag_props: {},
    mat_zag_zam_props: {},
    acess: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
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
    };
  },
  components: { ModalBaseMaterial },
  watch: {
    workpiece_characterization: {
      handler(newValue) {
        const mass =
          newValue.density * (newValue.areaCrossSectional * newValue.length);

        this.workpiece_characterization.mass = mass || 0;
        const trash = mass - Number(this.characteristic[0].znach) || 0;
        this.workpiece_characterization.trash = moreMinusNum(trash) || 0;
        this.emits();
      },
      deep: true
    }
  },
  methods: {
    ...mapActions(['getOneTypeMaterial']),
    unmount_material({ typeMaterial }) {
      if (this.getIsZagZam) {
        this.mat_zag_zam = typeMaterial;
      } else {
        this.mat_zag = typeMaterial;
        if (typeMaterial) {
          this.selectTypeMaterial = typeMaterial.typeMaterial;
          this.calcParametr(typeMaterial);
        } else this.nullable();
      }

      this.table_key = random(1, 999);
      this.emits();
    },
    // ТОЛЬКО ПЕРЕМЕННЫЕ ЗНАЧЕНИЯ МОЖНО РЕДАКТИРОВАТЬ !!!
    getMaterialForDetal(getIsZagZam = false) {
      this.modalMaterialKey = random(1, 999);
      this.getIsZagZam = getIsZagZam;
    },
    calcParametr(typeMaterial) {
      if (!typeMaterial) {
        return showMessage('', 'Не полный материал', 'i');
      }

      calculateHaracteristics(
        {
          ...typeMaterial.characteristics
        },
        this
      );
      this.emits();
    },
    addHaracteristic() {
      this.characteristic.push({ name: 'Масса', ez: 'кг', znach: 0 });
    },
    removeHaracteristic() {
      if (this.selectHaracteristic?.inx == 0) return false;
      if (this.selectHaracteristic) {
        this.characteristic.splice(this.selectHaracteristic.inx, 1);
        this.selectHaracteristic = null;
      }
    },
    selectHaracteristicFunction(har, inx) {
      console.log(har, inx);
      this.selectHaracteristic = { har, inx };
    },
    changeHaracteristic(val, inst, inx) {
      if (inst == 'name') this.characteristic[inx].name = val;
      if (inst == 'ez') this.characteristic[inx].ez = val;
      if (inst == 'znach') {
        this.characteristic[inx].znach = val;
        if (inx == 0)
          this.workpiece_characterization.trash =
            Number(this.characteristic[0].znach) -
            this.workpiece_characterization.mass;
      }

      this.emits();
    },
    emits() {
      this.$emit('unmount_har_zam', {
        workpiece_characterization: this.workpiece_characterization,
        mat_zag: this.mat_zag,
        mat_zag_zam: this.mat_zag_zam,
        characteristic: this.characteristic
      });
    },
    updateObj(data) {
      this.workpiece_characterization = {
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
    },
    // ОБнуляет заготовку материала
    nullable() {
      this.updateObj(null);
      this.emits();
    },
    isDisabled(field) {
      if (!this.selectTypeMaterial || !field) return true;
      return this.selectTypeMaterial?.characteristics[field]?.znach ===
        'variable'
        ? false
        : true;
    },
    isShowHaracteristics(key) {
      try {
        const tmCharacteristics = this.selectTypeMaterial?.characteristics;
        const materialCharacteristics = this.mat_zag?.characteristics;

        if (!tmCharacteristics || !materialCharacteristics) return false;
        if (!tmCharacteristics[key] || !materialCharacteristics[key])
          return false;

        const tm = tmCharacteristics[key].znach === 'variable' ? true : false;
        const m = materialCharacteristics[key].znach > 0;
        return tm || m;
      } catch (err) {
        console.error(err);
      }
    }
  },
  async mounted() {
    if (!this.parent) return;

    this.updateObj(this.parent);

    this.characteristic = this.parent.characteristic;
    if (this.mat_zag_props) {
      this.mat_zag = this.mat_zag_props;
      if (this.mat_zag.materialsId)
        this.selectTypeMaterial = await this.getOneTypeMaterial(
          this.mat_zag.materialsId
        );
    }
    if (this.mat_zag_zam_props) this.mat_zag_zam = this.mat_zag_zam_props;

    this.table_key = random(1, 999);
  }
};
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
