<template>
  <BasePage class="complect-cbed">
    <template #title> Комплктация сборок на план </template>

    <template #default>
      <div class="complect-cbed__content">
        <OrderFilter class="complect-cbed__filter" />
        <div class="complect-cbed__table-wrapper">
          <div class="complect-cbed__chips">
            <Chip class="complect-cbed__chip"> Все наборы </Chip>

            <Chip class="complect-cbed__chip"> Измененные наборы () </Chip>
          </div>

          <TableComplectNew class="complect-cbed__table" />
        </div>
      </div>
    </template>
  </BasePage>
  <div>
    <h3 data-testid="CompletCbed-Title-AssemblyKittingOnPlan">
      Комплектация сборок на план
    </h3>
    <h4 data-testid="CompletCbed-Subtitle-SortByParent">
      Сортировка по родителю:
    </h4>
    <SelectObject
      data-testid="CompletCbed-SelectObject-Main"
      @unmount="unmount_select_object"
      ref="selectedObjectRef"
    />
    <div class="table_block">
      <TableComplect
        data-testid="CompletCbed-TableComplect-Main"
        :type="IzdType.cbed"
        :models-include="[IzdType.cbed]"
        :parent-type="state.parentType"
        @unmount-clear-selected-object="clearSelectedObject"
      />
    </div>
    <Loader data-testid="CompletCbed-Loader-Main" v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import SelectObject from '@/UI/SelectObject';
import TableComplect from '@/components/Sclad/Complect/TableComplect';
import { reactive, ref } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { IzdType } from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableComplectNew from '@/components/Sclad/Complect/TableComplectNew.vue';

const assembleStore = useAssembleStore();
const state = reactive({
  loader: false,
  parentType: null
});
const selectedObjectRef = ref(null);

const unmount_select_object = data => {
  if (!data) {
    state.loader = true;
    assembleStore.clearAssemble();
    state.parentType = null;
    state.loader = false;
    return;
  }
  const { select_type, entity } = data;
  assembleStore.clearAssemble();
  state.parentType = {
    parent_id: entity.id,
    parent_type: select_type
  };

  state.loader = false;
};

const clearSelectedObject = () => {
  selectedObjectRef.value.clear();
};
</script>
<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
</style>
