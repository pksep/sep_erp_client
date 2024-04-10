<template>
  <div>
    <h3>Комплектация сборок на план</h3>
    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" ref="selectedObjectRef" />

    <div class="table_block">
      <TableComplect
        type="cbed"
        :parentType="parentType"
        @unmount_clear_selected_object="clearSelectedObject"
      />
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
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
      const { select_type, obj } = data;
      this.parentType = {
        parent_id: obj.id,
        parent_type: select_type,
      };
      this.loader = false;
    },
    clearSelectedObject() {
      this.$refs.selectedObjectRef.clear();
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
