<template>
  <div class="select_type_coming" v-if="!state.tc">
    <div class="type-operation" @click="state.tc = TypeComing.provider">
      <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
      Поставщик
    </div>
    <div>
      <div class="type-operation" @click="state.tc = TypeComing.metalloworking">
        <img src="@/assets/icons/Production.png" alt="" class="icon-li" />
        Металлообработка
      </div>
      <div class="type-operation" @click="state.tc = TypeComing.assembly">
        <img src="@/assets/icons/Аssembly.png" alt="" class="icon-li" />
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
