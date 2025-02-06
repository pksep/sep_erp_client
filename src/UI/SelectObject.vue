<template>
  <div
    class="block select_object"
    data-testid="SelectObject-Cover-ShowHistoryParagraph"
  >
    <span class="placeholder" data-testid="SelectObject-Cover-Placeholder"
      >Выбрать Объект (СБ, Изд, Д):
    </span>
    <div
      class="set-object"
      v-if="state.setObject"
      data-testid="SelectObject-setObject-Root"
    >
      <div data-testid="SelectObject-setObject-Designation">
        <strong>Обозначение:</strong><br />
        <span>{{ state.setObject?.designation }}</span>
      </div>
      <div data-testid="SelectObject-setObject-Name">
        <strong>Наименование: </strong><br />
        <span npo-copy>{{ state.setObject?.name }}</span>
      </div>
    </div>

    <div
      v-if="state.showManyObjInformations"
      data-testid="SelectObject-ShowManyObjInformations-Root"
    >
      <div data-testid="SelectObject-ShowManyObjInformations-Buttons">
        <button
          class="btn-small"
          v-if="!state.showParentsTable"
          @click="toggleParentTable"
          data-testid="SelectObject-ShowManyObjInformations-toggleParentTable"
        >
          Отобразить выбранные позиции
        </button>
        <button
          class="btn-small"
          v-else
          @click="toggleParentTable"
          data-testid="SelectObject-ShowManyObjInformations-toggleParentTable"
        >
          Скрыть выбранные позиции
        </button>

        <div
          class="block select_object"
          data-testid="SelectObject-Cover-ShowHistoryParagraph"
        >
          <span class="placeholder" data-testid="SelectObject-Cover-Placeholder"
            >Выбрать Объект (СБ, Изд, Д):
          </span>
          <div
            v-if="state.setObject"
            data-testid="SelectObject-Cover-DescriptionDiv"
          >
            <div data-testid="SelectObject-Cover-Description">
              <strong>Обозначение:</strong><br />
              <span data-testid="SelectObject-Cover-DescriptionSpan">{{
                state.setObject?.designation
              }}</span>
            </div>
            <div data-testid="SelectObject-Cover-Name">
              <strong>Напименование: </strong><br />
              <span data-testid="SelectObject-Cover-NameSpan" npo-copy>{{
                state.setObject?.name
              }}</span>
            </div>
          </div>

          <div
            v-if="state.showManyObjInformations"
            data-testid="SelectObject-Cover-Object"
          >
            <div data-testid="SelectObject-Object-Information">
              <button
                class="btn-small"
                v-if="!state.showParentsTable"
                @click="toggleParentTable"
                data-testid="SelectObject-Object-InformationButton"
              >
                Отобразить выбранные позиции
              </button>
              <button
                class="btn-small"
                v-else
                @click="toggleParentTable"
                data-testid="SelectObject-Object-InformationButton"
              >
                Скрыть выбранные позиции
              </button>

              <table
                style="width: 700px"
                v-if="state.showParentsTable"
                data-testid="SelectObject-Object-InformationButton"
              >
                <thead data-testid="SelectObject-ParentsTable-thead">
                  <tr data-testid="SelectObject-ParentsTable-tr">
                    <th data-testid="SelectObject-ParentsTable-thArticle">
                      Артикул
                    </th>
                    <th data-testid="SelectObject-ParentsTable-thName">
                      Наименование
                    </th>
                  </tr>
                </thead>

                <tbody data-testid="SelectObject-Table-Tbody">
                  <tr data-testid="SelectObject-Table-Tr">
                    <td
                      data-testid="SelectObject-Table-Product"
                      class="center"
                      colspan="3"
                    >
                      Изделия
                    </td>
                  </tr>
                  <tr
                    v-for="item of state.manyObjects.products"
                    :key="item.id"
                    data-testid="SelectObject-Table-ProductsObject"
                  >
                    <td
                      data-testid="SelectObject-ManyObject-Designation"
                      class="td_kolvo"
                    >
                      {{ item.designation }}
                    </td>
                    <td data-testid="SelectObject-ManyObject-Many">
                      {{ item.name }}
                    </td>
                  </tr>

                  <tr data-testid="SelectObject-ManyObject-Builds">
                    <td class="center" colspan="3">Сборки</td>
                  </tr>
                  <tr
                    v-for="item of state.manyObjects.cbeds"
                    :key="item.id"
                    data-testid="SelectObject-ManyObject-Cbeds"
                  >
                    <td
                      data-testid="SelectObject-Cbeds-Designation"
                      class="td_kolvo"
                    >
                      {{ item.designation }}
                    </td>
                    <td data-testid="SelectObject-Cbeds-Name">
                      {{ item.name }}
                    </td>
                  </tr>

                  <tr data-testid="SelectObject-Detals-Root">
                    <td class="center" colspan="3">Детали</td>
                  </tr>
                  <tr
                    v-for="item of state.manyObjects.detals"
                    :key="item.id"
                    data-testid="SelectObject-Detals-Items"
                  >
                    <td
                      data-testid="SelectObject-Detals-Designation"
                      class="td_kolvo"
                    >
                      {{ item.designation }}
                    </td>
                    <td data-testid="SelectObject-Detals-Name">
                      {{ item.name }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <button
      class="btn btn-add"
      @click="openBaseProduct"
      data-testid="SelectObject-Button-Choose"
    >
      Выбрать Объект (СБ, Изд, Д):
    </button>
    <button
      class="btn btn-del"
      @click="clear"
      v-if="state.setObject"
      data-testid="SelectObject-Button-Clear"
    >
      X
    </button>
  </div>

  <ModalBaseProductAll
    v-if="state.showBaseProductKey"
    :key="state.showBaseProductKey"
    :enum="'three'"
    :is-show-detal="props.isShowDetal"
    @unmount="unmountObjectModal"
    :selectIsMany="props.selectIsMany"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import ModalBaseProductAll from '@/components/BaseProduct/ModalBaseProductAll';
import { ISelectObjectProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<ISelectObjectProps>(), {
  isShowDetal: true
});

const emits = defineEmits(['unmount']);

const emptyObjectsStructure = {
  products: [],
  cbeds: [],
  detals: []
};

const state = reactive({
  setObject: null,
  showBaseProductKey: null,
  select_type: '',

  manyObjects: emptyObjectsStructure,
  showManyObjInformations: computed(() => {
    const conditions =
      state.manyObjects.products.length ||
      state.manyObjects.cbeds.length ||
      state.manyObjects.detals.length;
    return conditions;
  }),
  showParentsTable: false
});

const unmountObjectModal = result => {
  if (!result) return clear();

  if (props.selectIsMany) {
    state.manyObjects = result;
    return emits('unmount', state.manyObjects);
  }

  if (result?.obj) state.setObject = result.obj;

  state.select_type = result.type;

  emits('unmount', {
    select_type: state.select_type,
    obj: state.setObject
  });
};

const toggleParentTable = () =>
  (state.showParentsTable = !state.showParentsTable);

const clear = () => {
  state.setObject = null;
  state.select_type = null;
  state.manyObjects = emptyObjectsStructure;

  if (props.selectIsMany) return emits('unmount', state.manyObjects);

  emits('unmount', null);
};

const clearObject = () => {
  state.setObject = null;
  state.select_type = null;
  state.manyObjects = emptyObjectsStructure;
};

const openBaseProduct = () => {
  state.showBaseProductKey = random(1, 999);
};
defineExpose({
  clear,
  clearObject
});
</script>

<style scoped>
.block {
  display: flex;
  flex-direction: row;
  width: fit-content;
  justify-content: space-between;
  align-items: center;

  position: relative;
}

.placeholder {
  position: absolute;
  top: -9px;
  font-size: 14px;
  background: white;
}

.block > .btn {
  margin: 0px;
}

.block > div.set-object {
  margin-right: 50px;
}

.btn-del {
  width: 50px;
  font-weight: bold;
  margin-left: 5px !important;
}
.tooltiptext {
  text-align: start;
}
</style>
