<template>
  <div class="block select_object">
    <span class="placeholder">Выбрать Объект (СБ, Изд, Д): </span>
    <div v-if="setObject">
      <strong>Артикул:</strong><br />
      <span>{{ setObject?.articl }}</span>
    </div>
    <div v-if="setObject">
      <strong>Напименование: </strong><br />
      <span>{{ setObject?.name }}</span>
    </div>
    <button class="btn btn-add" @click="openBaseProduct">Выбрать</button>
    <button class="btn btn-del" @click="clear" v-if="setObject">X</button>
  </div>

  <BaseProductAllModal
    v-if="showBaseProductKey"
    :key="showBaseProductKey"
    :enum="'three'"
    @unmount="selectedObjectModal"
  />
</template>

<script>
import { random } from 'lodash';
import BaseProductAllModal from '@/components/BaseProduct/BaseProductAllModal';

export default {
  data() {
    return {
      setObject: null,
      showBaseProductKey: null,
      select_type: ''
    };
  },
  components: {
    BaseProductAllModal
  },
  methods: {
    async selectedObjectModal(obj) {
      if (obj && obj.obj) this.setObject = obj.obj;
      else return this.clear();

      const { type } = obj;
      this.select_type = type;
      if (type == 'product') this.select_type = 'prod';

      this.$emit('unmount', {
        select_type: this.select_type,
        obj: this.setObject
      });
    },
    clear() {
      this.$emit('unmount', null);
      this.setObject = null;
      this.select_type = null;
    },
    openBaseProduct() {
      this.showBaseProductKey = random(1, 999);
    }
  }
};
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
.block > div {
  margin-right: 50px;
}

.btn-del {
  width: 50px;
  font-weight: bold;
  margin-left: 5px !important;
}
</style>
