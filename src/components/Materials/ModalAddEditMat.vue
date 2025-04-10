<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEditMat-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddEditMat-DestroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalAddEditMat-Hiddens">
        <div v-if="typeObject === TypeSubTypeEntities.type">
          <h3 data-testid="ModalAddEditMat-typeObject-TYPE">
            {{ props.typeMaterial ? 'Редактирование' : 'Создание' }} типа
            материала (тип профиля заготовки)
          </h3>
          <div class="block">
            <p
              class="p_modal_name"
              data-testid="ModalAddEditMat-Paragraph-ModalName"
            >
              <span>Наименование: </span>
              <input
                type="text"
                v-model.trim="state.objectName"
                @blur="checkNameExistingHandle"
                data-testid="ModalAddEditMat-ObjectName"
              />
            </p>
          </div>

          <div v-if="props.instance == 1">
            <h4 data-testid="ModalAddEditMat-Characteristics-Header">
              Характеристики
            </h4>
            <table
              style="width: 100%"
              data-testid="ModalAddEditMat-Characteristics-Table"
            >
              <thead>
                <tr>
                  <th data-testid="ModalAddEditMat-Characteristics-HeaderName">
                    Наименование
                  </th>
                  <th data-testid="ModalAddEditMat-Characteristics-HeaderEI">
                    ЕИ
                  </th>
                  <th data-testid="ModalAddEditMat-Characteristics-HeaderValue">
                    Значение
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ModalAddEditMat-Characteristics-RowLength">
                  <td
                    @click="state.characteristics['length'].znach = ''"
                    data-testid="ModalAddEditMat-Table-Length"
                  >
                    Длина (Д)
                  </td>
                  <td data-testid="ModalAddEditMat-Length-Unit">мм</td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-Length-InputZnach"
                  >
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
                <tr data-testid="ModalAddEditMat-CharacteristicsRow-Width">
                  <td
                    data-testid="ModalAddEditMat-Characteristics-Width"
                    @click="state.characteristics.width.znach = ''"
                  >
                    Ширина (Ш)
                  </td>
                  <td data-testid="ModalAddEditMat-Characteristics-WidthUnit">
                    мм
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-Znach-Width"
                  >
                    <p
                      data-testid="ModalAddEditMat-WidthZnach-ConstantParagraph"
                    >
                      <span
                        data-testid="ModalAddEditMat-WidthZnach-ConstantTitle"
                      >
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.width.znach"
                        data-testid="ModalAddEditMat-WidthZnach-ConstantInput"
                      />
                    </p>
                    <p
                      data-testid="ModalAddEditMat-WidthZnach-VariableParagraph"
                    >
                      <span
                        data-testid="ModalAddEditMat-WidthZnach-VariableTitle"
                      >
                        Переменное
                      </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.width.znach"
                        data-testid="ModalAddEditMat-WidthZnach-VariableInput"
                      />
                    </p>
                  </td>
                </tr>
                <tr data-testid="ModalAddEditMat-CharacteristicsRow-Height">
                  <td
                    data-testid="ModalAddEditMat-Cell-Height"
                    @click="state.characteristics.height.znach = ''"
                  >
                    Высота (В)
                  </td>
                  <td data-testid="ModalAddEditMat-Cell-HeightUnit">мм</td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-InputZnach-Height"
                  >
                    <p data-testid="ModalAddEditMat-InputZnach-HeightParagraph">
                      <span data-testid="ModalAddEditMat-Constant-HeightTitle">
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.height.znach"
                        data-testid="ModalAddEditMat-Constant-HeightInput"
                      />
                    </p>
                    <p data-testid="ModalAddEditMat-Variable-HeightParagraph">
                      <span
                        data-testid="ModalAddEditMat-Variable-HeightParagraph"
                      >
                        Переменное
                      </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.height.znach"
                        data-testid="ModalAddEditMat-Variable-HeightInput"
                      />
                    </p>
                  </td>
                </tr>
                <tr
                  data-testid="ModalAddEditMat-CharacteristicsRow-WallThickness"
                >
                  <td
                    @click="state.characteristics.wallThickness.znach = ''"
                    data-testid="ModalAddEditMat-CharacteristicsCell-WallThickness"
                  >
                    Толщина стенки (ТС)
                  </td>
                  <td
                    data-testid="ModalAddEditMat-CharacteristicsCell-WallThicknessUnit"
                  >
                    мм
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-InputZnach-WallThickness"
                  >
                    <p
                      data-testid="ModalAddEditMat-ConstantParagraph-WallThickness"
                    >
                      <span
                        data-testid="ModalAddEditMat-ConstantTitle-WallThickness"
                      >
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.wallThickness.znach"
                        data-testid="ModalAddEditMat-ConstantInput-WallThickness"
                      />
                    </p>
                    <p
                      data-testid="ModalAddEditMat-VariableInput-WallThickness"
                    >
                      <span> Переменное </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.wallThickness.znach"
                        data-testid="ModalAddEditMat-VariableInput-WallThickness"
                      />
                    </p>
                  </td>
                </tr>
                <tr
                  data-testid="ModalAddEditMat-CharacteristicsRow-OutsideDiameter"
                >
                  <td
                    @click="state.characteristics.outsideDiameter.znach = ''"
                    data-testid="ModalAddEditMat-CharacteristicsCell-OutsideDiameter"
                  >
                    Наружный Диаметр (НД)
                  </td>
                  <td
                    data-testid="ModalAddEditMat-CharacteristicsCell-OutsideDiameterUnit"
                  >
                    мм
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-Cell-OutsideDiameter"
                  >
                    <p
                      data-testid="ModalAddEditMat-ConstantParagraph-OutsideDiameter"
                    >
                      <span
                        data-testid="ModalAddEditMat-ConstantText-OutsideDiameter"
                      >
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.outsideDiameter.znach"
                        data-testid="ModalAddEditMat-ConstantInput-OutsideDiameter"
                      />
                    </p>
                    <p
                      data-testid="ModalAddEditMat-VariableText-OutsideDiameter"
                    >
                      <span
                        data-testid="ModalAddEditMat-VariableTitle-OutsideDiameter"
                      >
                        Переменное
                      </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.outsideDiameter.znach"
                        data-testid="ModalAddEditMat-VariableInput-OutsideDiameter"
                      />
                    </p>
                  </td>
                </tr>
                <tr data-testid="ModalAddEditMat-CharacteristicsRow-Thickness">
                  <td @click="state.characteristics.thickness.znach = ''">
                    Толщина (Т)
                  </td>
                  <td
                    data-testid="ModalAddEditMat-CharacteristicsRow-ThicknessUnit"
                  >
                    мм
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-InputZnach-Thickness"
                  >
                    <p
                      data-testid="ModalAddEditMat-ConstantParagraph-Thickness"
                    >
                      <span
                        data-testid="ModalAddEditMat-ConstantTitle-Thickness"
                      >
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.thickness.znach"
                        data-testid="ModalAddEditMat-ConstantInput-Thickness"
                      />
                    </p>
                    <p
                      data-testid="ModalAddEditMat-VariableParagraph-Thickness"
                    >
                      <span
                        data-testid="ModalAddEditMat-VariableTitle-Thickness"
                      >
                        Переменное
                      </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.thickness.znach"
                        data-testid="ModalAddEditMat-VariableInput-Thickness"
                      />
                    </p>
                  </td>
                </tr>
                <tr
                  data-testid="ModalAddEditMat-CharacteristicsRow-AreaCrossSectional"
                >
                  <td
                    @click="state.characteristics.areaCrossSectional.znach = ''"
                    data-testid="ModalAddEditMat-CharacteristicsCell-AreaCrossSectional"
                  >
                    Площадь сечения (ПС)
                  </td>
                  <td
                    data-testid="ModalAddEditMat-CharacteristicsCell-AreaCrossSectionalUnit"
                  >
                    м.кв
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-InputZnach-AreaCrossSectional"
                  >
                    <p
                      data-testid="ModalAddEditMat-ConstantParagraph-AreaCrossSectional"
                    >
                      <span
                        data-testid="ModalAddEditMat-ConstantTitle-AreaCrossSectional"
                      >
                        Постоянное
                      </span>
                      <input
                        type="radio"
                        value="permanent"
                        v-model="state.characteristics.areaCrossSectional.znach"
                        data-testid="ModalAddEditMat-ConstantInput-AreaCrossSectional"
                      />
                    </p>
                    <p
                      data-testid="ModalAddEditMat-VariableParagraph-AreaCrossSectional"
                    >
                      <span
                        data-testid="ModalAddEditMat-VariableTitle-AreaCrossSectional"
                      >
                        Переменное
                      </span>
                      <input
                        type="radio"
                        value="variable"
                        v-model="state.characteristics.areaCrossSectional.znach"
                        data-testid="ModalAddEditMat-VariableInput-AreaCrossSectional"
                      />
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
            <span
              class="snoska"
              data-testid="ModalAddEditMat-AreaCrossSectional-Snoska"
            >
              * Для сброса выбранного кликните на наименование характеристики
            </span>
          </div>
        </div>

        <div
          v-if="typeObject === TypeSubTypeEntities.subtype"
          data-testid="ModalAddEditMat-TypeObject-SubType"
        >
          <h3 data-testid="ModalAddEditMat-TypeObject-SubTypeTitle">
            {{ props.typeMaterial ? 'Редактирование' : 'Создание' }} подтипа
            (Материал заготовки)
          </h3>
          <div class="block" data-testid="ModalAddEditMat-ModalName-Block">
            <p
              class="p_modal_name"
              data-testid="ModalAddEditMat-ModalName-Paragraph"
            >
              <span data-testid="ModalAddEditMat-ModalName-ParagraphTitle"
                >Наименование:
              </span>
              <input
                type="text"
                @blur="checkNameExistingHandle"
                v-model.trim="state.objectName"
                data-testid="ModalAddEditMat-ObjectName-Input"
              />
            </p>
          </div>
          <div
            v-if="props.instance == 1"
            data-testid="ModalAddEditMat-Characteristics"
          >
            <h4 data-testid="ModalAddEditMat-Characteristics-Header">
              Характеристики
            </h4>
            <table
              style="width: 100%"
              data-testid="ModalAddEditMat-Characteristics-Table"
            >
              <thead>
                <tr>
                  <th data-testid="ModalAddEditMat-Characteristics-HeaderName">
                    Наименование
                  </th>
                  <th data-testid="ModalAddEditMat-Characteristics-HeaderEI">
                    ЕИ
                  </th>
                  <th data-testid="ModalAddEditMat-characteristics-HeaderValue">
                    Значение
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ModalAddEditMat-CharacteristicsRow-Density">
                  <td data-testid="ModalAddEditMat-Cell-Density">Плотность</td>
                  <td data-testid="ModalAddEditMat-Cell-DensityUnits">
                    кг/м.куб
                  </td>
                  <td
                    class="input_znach"
                    data-testid="ModalAddEditMat-InputZnach-Density"
                  >
                    <input
                      style="border: none; width: 97%; height: 100%"
                      type="number"
                      :min="0"
                      v-model="state.density"
                      data-testid="ModalAddEditMat-DensityInput"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <span class="snoska" data-testid="ModalAddEditMat-Snoska">
              * Для сброса выбранного кликните на наименование характеристики
            </span>
          </div>
        </div>

        <div
          class="btn-control out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalAddEditMat-Button-Control"
        >
          <button
            class="btn-status btn-black"
            @click="update"
            data-testid="ModalAddEditMat-Update-Button"
          >
            Сохранить
          </button>
          <button
            class="btn-status"
            @click="destroyModalF()"
            data-testid="ModalAddEditMat-Cancel-Button"
          >
            Отменить
          </button>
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
import { useMaterialStore } from '@/stores/material';
import { IModalAddEditMatProps } from '@/components/Materials/interfaces/interfaces';
import { sha256 } from 'js-sha256';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();
const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IModalAddEditMatProps>(), {});

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  objectName: '',
  hashObjet: {},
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

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.objectName);
  let materialThisSameNameId;

  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    materialThisSameNameId = state.hashObjet[hash];
  } else {
    materialThisSameNameId = await materialStore.checkNameExisting({
      name: state.objectName,
      type: props.typeObject
    });
    state.hashObjet[hash] = materialThisSameNameId;
  }

  if (
    (props.typeMaterial?.id !== materialThisSameNameId ||
      !props.typeMaterial?.id) &&
    materialThisSameNameId
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
};

const update = async () => {
  if (state.objectName.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return destroyModalF();
  }
  const result = await checkNameExistingHandle();

  if (result) {
    emits('unmount', {
      name: state.objectName,
      instance_type: props.instance,
      density: state.density,
      characteristics: state.characteristics,
      typeMaterial: props.typeMaterial
    });

    return destroyModalF();
  }
};

onMounted(() => {
  if (!props.typeMaterial) return false;

  state.objectName = props.typeMaterial.name;

  if (props.typeObject == TypeSubTypeEntities.type) {
    state.characteristics = props.typeMaterial.characteristics;
  }

  if (props.typeObject == TypeSubTypeEntities.subtype) {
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
