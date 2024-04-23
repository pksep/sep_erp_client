<template>
  <div class="block select_object">
    <span class="placeholder">Выбрать Объект (СБ, Изд, Д): </span>
    <div v-if="setObject">
      <div>
        <strong>Артикул:</strong><br />
        <span>{{ setObject?.articl }}</span>
      </div>
      <div>
        <strong>Напименование: </strong><br />
        <span>{{ setObject?.name }}</span>
      </div>
    </div>

    <div v-if="showManyObjInformations">
      <div class="tooltip">
        <p>Наведите чтобы просмотреть выбранные позиции</p>
        <div class="tooltiptext">
          <strong>Изделия</strong>
          <div v-for="item of manyObjects.products" :key="item.id">
            <p>
              <strong>Артикул:</strong><br />
              <span>{{ item?.articl }}</span>
            </p>
            <p>
              <strong>Напименование: </strong><br />
              <span>{{ item?.name }}</span>
            </p>
          </div>

          <strong>Сборки</strong>
          <div v-for="item of manyObjects.cbeds" :key="item.id">
            <p>
              <strong>Артикул:</strong><br />
              <span>{{ item?.articl }}</span>
            </p>
            <p>
              <strong>Напименование: </strong><br />
              <span>{{ item?.name }}</span>
            </p>
          </div>

          <strong>Детали</strong>
          <div v-for="item of manyObjects.detals" :key="item.id">
            <p>
              <strong>Артикул:</strong><br />
              <span>{{ item?.articl }}</span>
            </p>
            <p>
              <strong>Напименование: </strong><br />
              <span>{{ item?.name }}</span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <button class="btn btn-add" @click="openBaseProduct">Выбрать</button>
    <button class="btn btn-del" @click="clear" v-if="setObject">X</button>
  </div>

  <BaseProductAllModal
    v-if="showBaseProductKey"
    :key="showBaseProductKey"
    :enum="'three'"
    @unmount="unmountObjectModal"
    @unmount_many="unmountByManyElements"
    :selectIsMany="selectIsMany"
  />
</template>

<script>
import { random } from 'lodash';
import BaseProductAllModal from '@/components/BaseProduct/BaseProductAllModal';

export default {
  props: {
    selectIsMany: {
      type: Boolean,
      defaul: false
    }
  },
  data() {
    return {
      setObject: null,
      showBaseProductKey: null,
      select_type: '',

      manyObjects: this.generateEmptyManyObject()
    };
  },
  computed: {
    showManyObjInformations() {
      const conditions =
        this.manyObjects.products.length ||
        this.manyObjects.cbeds.length ||
        this.manyObjects.detals.length;
      return conditions;
    }
  },
  components: {
    BaseProductAllModal
  },
  methods: {
    unmountObjectModal(obj) {
      if (obj?.obj) this.setObject = obj.obj;
      else return this.clear();

      this.select_type = obj.type;

      this.$emit('unmount', {
        select_type: this.select_type,
        obj: this.setObject
      });
    },
    unmountByManyElements(selectedObjects) {
      if (!selectedObjects) this.manyObjects = this.generateEmptyManyObject();
      this.manyObjects = selectedObjects;

      this.$emit('unmount', this.manyObjects);
    },
    clear() {
      this.$emit('unmount', null);
      this.setObject = null;
      this.select_type = null;
      this.manyObjects = this.generateEmptyManyObject();
    },
    openBaseProduct() {
      this.showBaseProductKey = random(1, 999);
    },
    generateEmptyManyObject() {
      return {
        products: [],
        cbeds: [],
        detals: []
      };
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
.tooltiptext {
  text-align: start;
}
</style>
