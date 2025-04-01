<template>
  <BaseModal
    :openModal="state.openModal"
    data-testid="ModalBaseMaterial"
    title="Добавление материала"
    :is-disabled="state.isDisabled"
    :list="getListMaterial()"
    v-model="state.material"
    is-designation-possible-to-edit
    @response="response"
    :getOne="props.getOneMaterial"
    @unmount="closeModal"
  >
    <MaterialTableList
      @set="unmountSetMaterial"
      :default-instans="props.instanMaterial"
      no-filter
      data-testid="ModalBaseMaterial-TableList"
    />
  </BaseModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Создать изделие
 * [DiscoveryConditions]:
 * Кликнул на "Комплектация - Добавить" Выбрать "Стандартную или покупную деталь (тип ПД)"
 */
import { reactive, computed, onMounted } from 'vue';
import BaseModal from '@/layouts/BaseModal';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { IModalBaseMaterialProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalBaseMaterialProps>(), {
  matLightList: false
});

const emits = defineEmits(['responsMaterial', 'unmount']);

const state = reactive({
  material: null,
  isDisabled: true,
  materialList: [],
  pokDetList: [],
  openModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmountSetMaterial = (newMaterial): void => {
  state.material = newMaterial;
  state.isDisabled = !(typeof state.material === 'object');
};

const response = (list): void => emits('responsMaterial', list);

const getListMaterial = (): Array =>
  props.instanMaterial == 2 ? state.pokDetList : state.materialList;

onMounted(async () => {
  if (props.listMaterial) {
    for (const item of props.listMaterial) {
      if (item.entries) {
        for (const el of item.entries) {
          if (item.instan == 2) {
            state.pokDetList.push(el);
          } else if (item.instan == 3) {
            state.materialList.push(el);
          }
        }
      } else {
        if (item?.id) {
          await materialStore.fetchGetOneMaterial({
            id: item.id,
            light: true
          });
        }
        if (item.instance_type == 2) {
          state.pokDetList.push(item);
        } else if (item.instance_type == 3 || item.instance_type == 1) {
          state.materialList.push(item);
        }
      }
    }
  }
  state.openModal = true;
});

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => {
    emits('unmount');
  }, 100);
};
</script>

<style scoped>
.base-modal {
  width: min-content;
}

:deep(.switch) {
  --white: #f8f9fd;
  margin-top: 0;
}

:deep(.base-modal__section__tables) {
  display: grid;
  grid-template-columns: initial;
}

:deep(table.table-yui-kit tbody.table-yui-kit__tbody) {
  min-height: 62vh;
}

:deep(div.tables) {
  gap: 15px;
}

:deep(div.switch) {
  margin-top: 0;
}
</style>
