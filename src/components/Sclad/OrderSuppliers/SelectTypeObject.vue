<template>
  <div class="select_type_coming" v-if="!tc">
    <div class="type-operation" @click="tc = 'Поставщики'">
      <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
      Поставщик
    </div>
    <div>
      <div class="type-operation" @click="tc = 'Детали'">
        <img src="@/assets/icons/PartsBase.png" alt="" class="icon-li" />
        Детали
      </div>
      <div class="type-operation" @click="tc = 'Сборки'">
        <img
          src="@/assets/icons/AssemblyUnitsBase.png"
          alt=""
          class="icon-li"
        />
        Сборка
      </div>
      <div class="type-operation" @click="tc = 'Изделии'">
        <img src="@/assets/icons/Product.png" alt="" class="icon-li" />
        Изделии
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    typeComing: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tc: ''
    };
  },
  watch: {
    tc: function (news) {
      return this.$emit('unmount', news);
    }
  },
  mounted() {
    this.tc = this.typeComing;
  }
};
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
