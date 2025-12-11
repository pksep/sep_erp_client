<template>
  <div class="block select_object" :data-testid="props.dataTestid">
    <div v-if="!state.showManyObjInformations">
      <div
        v-if="state.setObject"
        class="set-object"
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
    </div>

    <div
      v-if="state.showManyObjInformations"
      data-testid="SelectObject-ShowManyObjInformations-Root"
    >
      <div data-testid="SelectObject-ShowManyObjInformations-Buttons">
        <div
          class="block select_object"
          data-testid="SelectObject-Cover-ShowHistoryParagraph"
        >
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
                v-if="!state.showParentsTable"
                class="btn-small"
                data-testid="SelectObject-Object-InformationButton"
                @click="toggleParentTable"
              >
                Отобразить выбранные позиции
              </button>
              <button
                v-else
                class="btn-small"
                data-testid="SelectObject-Object-InformationButton"
                @click="toggleParentTable"
              >
                Скрыть выбранные позиции
              </button>

              <table
                v-if="state.showParentsTable"
                data-testid="SelectObject-Object-InformationButton"
                style="width: 700px"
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
                      class="center"
                      colspan="3"
                      data-testid="SelectObject-Table-Product"
                    >
                      Изделия
                    </td>
                  </tr>
                  <tr
                    v-for="item of state.manyObjects.products"
                    :key="item.id"
                    :data-testid="`SelectObject-Table-ProductsObject${item.id}`"
                  >
                    <td
                      class="td_kolvo"
                      data-testid="SelectObject-ManyObject-Designation"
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
                    :data-testid="`SelectObject-ManyObject-Cbeds${item.id}`"
                  >
                    <td
                      class="td_kolvo"
                      data-testid="SelectObject-Cbeds-Designation"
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
                    :data-testid="`SelectObject-Detals-Items${item.id}`"
                  >
                    <td
                      class="td_kolvo"
                      data-testid="SelectObject-Detals-Designation"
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

    <YTooltip hint="Выбрать Объект (СБ, Изд, Д)" position="top-center">
      <button
        class="btn btn-add"
        data-testid="SelectObject-Button-Choose"
        @click="openBaseProduct"
      >
        Выбрать Объект (СБ, Изд, Д):
      </button>
    </YTooltip>
    <button
      v-if="state.setObject"
      class="btn btn-del"
      data-testid="SelectObject-Button-Clear"
      @click="clear"
    >
      X
    </button>
  </div>

  <ModalBaseProductAll
    v-if="state.showBaseProductKey"
    :key="state.showBaseProductKey"
    :enum="'three'"
    :is-show-detal="props.isShowDetal"
    :select-is-many="props.selectIsMany"
    @close="state.showBaseProductKey = false"
    @unmount="unmountObjectModal"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import ModalBaseProductAll from '@/components/BaseProduct/ModalBaseProductAll.vue';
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

  if (result?.entity) state.setObject = result.entity;

  state.select_type = result.type;

  emits('unmount', {
    select_type: state.select_type,
    entity: state.setObject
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
