<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div v-if="typeObject === 'TYPE'">
          <h3>
            {{ material ? 'Редактирование' : 'Создание' }} типа материала (тип
            профиля заготовки)
          </h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="objectName" />
            </p>
          </div>

          <div v-if="instance === 1">
            <h4>Характеристики</h4>
            <table style="width: 100%">
              <tr>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Значение</th>
              </tr>
              <tr>
                <td @click="characteristics['length'].znach = ''">Длина (Д)</td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics['length'].znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics['length'].znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.width.znach = ''">Ширина (Ш)</td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.width.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.width.znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.height.znach = ''">Высота (В)</td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.height.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.height.znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.wallThickness.znach = ''">
                  Толщина стенки (ТС)
                </td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.wallThickness.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.wallThickness.znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.outsideDiameter.znach = ''">
                  Наружный Диаметр (НД)
                </td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.outsideDiameter.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.outsideDiameter.znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.thickness.znach = ''">
                  Толщина (Т)
                </td>
                <td>мм</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.thickness.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.thickness.znach"
                    />
                  </p>
                </td>
              </tr>
              <tr>
                <td @click="characteristics.areaCrossSectional.znach = ''">
                  Площадь сечения (ПС)
                </td>
                <td>м.кв</td>
                <td class="input_znach">
                  <p>
                    <span> Постоянное </span>
                    <input
                      type="radio"
                      value="permanent"
                      v-model="characteristics.areaCrossSectional.znach"
                    />
                  </p>
                  <p>
                    <span> Переменное </span>
                    <input
                      type="radio"
                      value="variable"
                      v-model="characteristics.areaCrossSectional.znach"
                    />
                  </p>
                </td>
              </tr>
            </table>
            <span class="snoska"
              >* Для сброса выбранного кликните на наименование
              характеристики</span
            >
          </div>
        </div>

        <div v-if="typeObject === 'PODTYPE'">
          <h3>
            {{ material }}
            {{ material ? 'Редактирование' : 'Создание' }} подтипа (Материал
            заготовки)
          </h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="objectName" />
            </p>
          </div>
          <div v-if="instance === 1">
            <h4>Характеристики</h4>
            <table style="width: 100%">
              <tr>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Значение</th>
              </tr>
              <tr>
                <td>Плотность</td>
                <td>кг/м.куб</td>
                <td class="input_znach">
                  <input
                    style="border: none; width: 97%; height: 100%"
                    type="number"
                    :min="0"
                    v-model="density"
                  />
                </td>
              </tr>
            </table>
            <span class="snoska"
              >* Для сброса выбранного кликните на наименование
              характеристики</span
            >
          </div>
        </div>

        <div
          class="btn-control out-btn-control"
          v-if="hasRoleAcess('baseMaterial', 'changeEverything')"
        >
          <button class="btn-status btn-black" @click="update">
            Сохранить
          </button>
          <button class="btn-status" @click="destroyModalF()">Отменить</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { showMessage } from '@/js';
import MixModal from '@/mixins/mixmodal';
import { mapGetters } from 'vuex';

export default {
  props: {
    typeObject: {
      type: String
    },
    material: {},
    instance: {
      type: Number
    }
  },
  data() {
    return {
      objectName: '',

      characteristics: {
        length: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        width: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        height: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        wallThickness: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        outsideDiameter: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        thickness: {
          edizmId: 6,
          znach: null,
          shortName: 'mm'
        },
        areaCrossSectional: {
          edizmId: 8,
          znach: 'permanent',
          shortName: 'm2'
        }
      },
      density: null
    };
  },
  computed: mapGetters(['hasRoleAcess']),
  mixins: [MixModal],
  methods: {
    update() {
      if (this.objectName.length < 2) {
        showMessage('', 'Слишком короткое наименование', 'i');
        return this.destroyModalF();
      }

      this.$emit('unmount', {
        name: this.objectName,
        density: this.density,
        characteristics: this.characteristics,
        material: this.material
      });

      return this.destroyModalF();
    }
  },
  mounted() {
    console.log('typeObject: ', this.typeObject);
    console.log('material: ', this.material);
    console.log('instance: ', this.instance);

    if (!this.material) return false;

    this.objectName = this.material.name;
    if (this.typeObject == 'TYPE')
      this.characteristics = this.material.characteristics;

    if (this.typeObject == 'PODTYPE') this.density = this.material.density;
  }
};
</script>

<style scoped>
.snoska {
  margin: 10px;
  font-size: small;
}
.right-menu-p > input {
  width: 70%;
}
.input_znach {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-direction: column;
}
.input_znach p {
  display: flex;
  justify-content: space-between;
  margin-right: 5px;
  margin-left: 5px;
  margin: 0;
  width: 100%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
.block p * {
  margin-left: 10px;
}
.block p {
  display: flex;
  justify-content: space-between;
}
.block p input {
  width: 76%;
}
.select-small {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
}
.out-btn-control {
  margin-top: 10px;
}
.p-types {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.p-types span:first-child {
  font-weight: bold;
}
table {
  user-select: none;
}
.p_modal_name {
  display: flex;
  align-items: center;
}
</style>
