<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Материал</h3>
        <div class="head_block">
          <div>
            <p>Тип:</p>
            <p style="font-weight: bold">
              {{ material ? material.typeMaterial.name : '' }}
            </p>
          </div>
          <div>
            <p>Подтип:</p>
            <p style="font-weight: bold">
              {{ material ? material.subtypeMaterial.name : '' }}
            </p>
          </div>
          <div>
            <p>Наименование:</p>
            <p style="font-weight: bold">{{ material ? material.name : '' }}</p>
          </div>
        </div>
        <div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            :value="material ? material.description : ''"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import MixModal from '../../mixins/mixmodal';

export default {
  props: ['parametrs'],
  data() {
    return {
      komplect: [],
      material: null
    };
  },
  mixins: [MixModal],
  async mounted() {
    if (this.$props.parametrs) this.material = this.$props.parametrs;
  }
};
</script>

<style scoped>
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
}
.out-btn-control {
  width: 96%;
}
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
  width: 90%;
}
</style>
