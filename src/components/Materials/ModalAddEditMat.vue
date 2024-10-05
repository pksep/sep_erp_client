<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div v-if="typeObject === 'TYPE'">
          <h3>
            {{ props.typeMaterial ? 'Редактирование' : 'Создание' }} типа
            материала (тип профиля заготовки)
          </h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="state.objectName" />
            </p>
          </div>

          <div v-if="props.instance == 1">
            <h4>Характеристики</h4>
            <table style="width: 100%">
              <thead>
                <tr>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td @click="state.characteristics['length'].znach = ''">
                    Длина (Д)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics['length'].znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics['length'].znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td @click="state.characteristics.width.znach = ''">
                    Ширина (Ш)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.width.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.width.znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td @click="state.characteristics.height.znach = ''">
                    Высота (В)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.height.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.height.znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td @click="state.characteristics.wallThickness.znach = ''">
                    Толщина стенки (ТС)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.wallThickness.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.wallThickness.znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td @click="state.characteristics.outsideDiameter.znach = ''">
                    Наружный Диаметр (НД)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.outsideDiameter.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.outsideDiameter.znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td @click="state.characteristics.thickness.znach = ''">
                    Толщина (Т)
                  </td>
                  <td>мм</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.thickness.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.thickness.znach"
                      />
                    </p>
                  </td>
                </tr>
                <tr>
                  <td
                    @click="state.characteristics.areaCrossSectional.znach = ''"
                  >
                    Площадь сечения (ПС)
                  </td>
                  <td>м.кв</td>
                  <td class="input_znach">
                    <p>
                      <span> Постоянное </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.areaCrossSectional.znach"
                      />
                    </p>
                    <p>
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.areaCrossSectional.znach"
                      />
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
            <span class="snoska"
              >* Для сброса выбранного кликните на наименование
              характеристики</span
            >
          </div>
        </div>

        <div v-if="typeObject === 'SUBTYPE'">
          <h3>
            {{ props.typeMaterial ? 'Редактирование' : 'Создание' }} подтипа
            (Материал заготовки)
          </h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="state.objectName" />
            </p>
          </div>
          <div v-if="props.instance == 1">
            <h4>Характеристики</h4>
            <table style="width: 100%">
              <thead>
                <tr>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Плотность</td>
                  <td>кг/м.куб</td>
                  <td class="input_znach">
                    <input
                      style="border: none; width: 97%; height: 100%"
                      type="number"
                      :min="0"
                      v-model="state.density"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <span class="snoska"
              >* Для сброса выбранного кликните на наименование
              характеристики</span
            >
          </div>
        </div>

        <div class="btn-control out-btn-control" v-if="state.hasAcess">
          <button class="btn-status btn-black" @click="update">
            Сохранить
          </button>
          <button class="btn-status" @click="destroyModalF()">Отменить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /materials/3 5. Расходные материалы (типы и подтипы)
 * [DiscoveryConditions]:
 * Кликнул на "Создать в Тип (Тип профиля заготовки) "
 */

import { reactive, computed, onMounted } from 'vue';
import { showMessage } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalAddEditMatProps } from '@/components/Materials/interfaces/interfaces';

const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalAddEditMatProps>(), {});

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  objectName: '',
  characteristics: {
    length: { edizmId: 6, znach: null, shortName: 'mm' },
    width: { edizmId: 6, znach: null, shortName: 'mm' },
    height: { edizmId: 6, znach: null, shortName: 'mm' },
    wallThickness: { edizmId: 6, znach: null, shortName: 'mm' },
    outsideDiameter: { edizmId: 6, znach: null, shortName: 'mm' },
    thickness: { edizmId: 6, znach: null, shortName: 'mm' },
    areaCrossSectional: { edizmId: 8, znach: 'permanent', shortName: 'm2' }
  },
  density: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const update = () => {
  if (state.objectName.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return destroyModalF();
  }

  emits('unmount', {
    name: state.objectName,
    density: state.density,
    characteristics: state.characteristics,
    typeMaterial: props.typeMaterial
  });

  return destroyModalF();
};

onMounted(() => {
  if (!props.typeMaterial) return false;

  state.objectName = props.typeMaterial.name;

  if (props.typeObject == 'TYPE') {
    state.characteristics = props.typeMaterial.characteristics;
  }

  if (props.typeObject == 'SUBTYPE') {
    state.density = props.typeMaterial.density;
  }
});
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
