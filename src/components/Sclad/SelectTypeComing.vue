<template>
  <div
    class="select_type_coming"
    v-if="!state.tc"
    data-testid="SelectTypeComing-main-div"
  >
    <div
      class="type-operation"
      @click="state.tc = TypeComing.provider"
      data-testid="SelectTypeComing-type-operation-provider"
    >
      <img
        src="@/assets/icons/SuppliersBase.png"
        alt=""
        class="icon-li"
        data-testid="SelectTypeComing-type-operation-provider-img"
      />
      Поставщик
    </div>
    <div data-testid="SelectTypeComing-type-operation-container">
      <div
        class="type-operation"
        @click="state.tc = TypeComing.metalloworking"
        data-testid="SelectTypeComing-type-operation-metalloworking"
      >
        <img
          src="@/assets/icons/Production.png"
          alt=""
          class="icon-li"
          data-testid="SelectTypeComing-type-operation-metalloworking-img"
        />
        Металлообработка
      </div>
      <div
        class="type-operation"
        @click="state.tc = TypeComing.assembly"
        data-testid="SelectTypeComing-type-operation-assembly"
      >
        <img
          src="@/assets/icons/Аssembly.png"
          alt=""
          class="icon-li"
          data-testid="SelectTypeComing-type-operation-assembly-img"
        />
        Сборка
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства => создать приход
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */

import { onMounted, reactive, watch } from 'vue';
import {
  ISelectTypeComingProps,
  TypeComing
} from '@/components/Sclad/interfaces/interfaces';

const emit = defineEmits(['unmount']);

const props = withDefaults(defineProps<ISelectTypeComingProps>(), {});

const state = reactive({
  tc: ''
});

watch(
  () => state.tc,
  news => {
    return emit('unmount', news);
  }
);

onMounted(() => {
  if (props.typeComing) state.tc = props.typeComing;
});
</script>

<style scoped>
.select_type_coming {
  z-index: 6;
  position: absolute;
  top: 0;
  left: 0px;
  background: white;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.select_type_coming .type-operation {
  flex-direction: column;
  width: 170px;
  height: 170px;
  font-size: 18px;
}
.select_type_coming > div {
  display: flex;
}
.select_type_coming img {
  width: 30px !important;
  height: 30px !important;
}
</style>
