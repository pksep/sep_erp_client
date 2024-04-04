<template>
  <div>
    <h3>Комплектация сборок на план</h3>
    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class="table_block">
      <TableComplect type="cbed" :parentType="parentType" />
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import SelectObject from '@/UI/SelectObject';
import { mapActions, mapMutations } from 'vuex';
import TableComplect from '@/components/Sclad/Complect/TableComplect';

export default {
  data() {
    return {
      loader: false,
      parentType: null,
    };
  },
  components: {
    SelectObject,
    TableComplect,
  },
  methods: {
    ...mapActions(['getAllChildrensListProduct', 'getAllChildrensListCbed']),
    ...mapMutations(['filterAssemblByShipments', 'breackFIlterAssembl']),
    async unmount_select_object(data) {
      if (!data) {
        this.loader = true;
        this.breackFIlterAssembl();
        this.parentType = null;
        this.loader = false;
        return;
      }
      console.log('hello', data);

      const { select_type, obj } = data;
      this.parentType = {
        parent_id: obj.id,
        parent_type: select_type,
      };
      this.loader = true;

      let children_cbeds = null;
      // Получить всех детей по выбранному объекту
      if (select_type == 'prod') {
        const { cbeds } = await this.getAllChildrensListProduct({
          product_id: obj.id,
        });
        if (cbeds) children_cbeds = cbeds;
      } else if (select_type == 'cbed') {
        const { cbeds } = await this.getAllChildrensListCbed({
          cbed_id: obj.id,
        });
        if (cbeds) children_cbeds = cbeds;
      }
      this.loader = false;
      console.log('hi', children_cbeds);
      if (children_cbeds) this.filterAssemblByShipments(children_cbeds);
      else
        return showMessage(
          '',
          'Не удалось получить детали для выбранного объекта',
          'e',
        );
    },
  },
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
