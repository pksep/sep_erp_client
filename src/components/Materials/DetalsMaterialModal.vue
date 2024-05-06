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
              {{ state.material ? state.material.typeMaterial.name : '' }}
            </p>
          </div>
          <div>
            <p>Подтип:</p>
            <p style="font-weight: bold">
              {{ state.material ? state.material.subtypeMaterial.name : '' }}
            </p>
          </div>
          <div>
            <p>Наименование:</p>
            <p style="font-weight: bold">
              {{ state.material ? state.material.name : '' }}
            </p>
          </div>
        </div>
        <div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            :value="state.material ? state.material.description : ''"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, reactive } from 'vue';
import { useModal } from '../../mixins/composable/useModal';

const props = defineProps(['parametrs']);
const emit = defineEmits([]);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  komplect: [],
  material: null
});

onMounted(async () => {
  if (props.parametrs) state.material = props.parametrs;
});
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
