<template>
  <div class="select_type_coming" v-if="!state.tc">
    <div
      class="type-operation"
      @click="state.tc = 'Suppliers'"
      data-testid="SelectTypeObject-Operation-Suppliers"
    >
      <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
      Supplier
    </div>
    <div>
      <div
        class="type-operation"
        @click="state.tc = 'Details'"
        data-testid="SelectTypeObject-Operation-Details"
      >
        <img src="@/assets/icons/PartsBase.png" alt="" class="icon-li" />
        Details
      </div>
      <div
        class="type-operation"
        @click="state.tc = 'Assemblies'"
        data-testid="SelectTypeObject-Operation-Assemblies"
      >
        <img
          src="@/assets/icons/AssemblyUnitsBase.png"
          alt=""
          class="icon-li"
        />
        Assembly
      </div>
      <div
        class="type-operation"
        @click="state.tc = 'Products'"
        data-testid="SelectTypeObject-Operation-Products"
      >
        <img src="@/assets/icons/Product.png" alt="" class="icon-li" />
        Product
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { ISelectTypeObjectProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<ISelectTypeObjectProps>(), {});

const state = reactive({
  tc: ''
});

watch(
  () => state.tc,
  function (news) {
    return emits('unmount', news);
  }
);

onMounted(async () => {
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
