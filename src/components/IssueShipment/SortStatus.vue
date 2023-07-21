<template>
  <div>
    <select
      class='select-small'
      v-model='selectEnumShipments'>
      <option
        v-for='item of enumShipments'
        :key='item'
        :value='item'>{{ item }}</option>
    </select>
  </div>
</template>

<script>
import { mapMutations } from 'vuex';

export default {
  props: {
    status_on: {}
  },
  data() {
    return {
      enumShipments: [
				'Все',
				'Просрочено,Заказано',
				'Отгружено',
				'Удалено',
			],
			selectEnumShipments: 'Просрочено,Заказано'
    }
  },
  watch: {
		selectEnumShipments: function(val) {
			this.$emit("unmount", val);
		},
	},
  methods: {
    ...mapMutations(['filterShipmentsToStatus'])
  },
  mounted() {
    if (this.status_on)
      this.selectEnumShipments = this.status_on;
  }
}
</script>