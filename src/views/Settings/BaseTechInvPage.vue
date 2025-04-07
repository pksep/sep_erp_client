<template>
  <div class="main-dive" data-testid="BaseTechInvPage">
    <h3 data-testid="BaseTechInvPage-Title">
      9. База непроизводственной техники и инвентаря (типы и подтипы)
    </h3>
    <div class="cont" data-testid="BaseTechInvPage-Cont-Wrapper">
      <div
        class="cont scroll-table scrolls-type-490"
        data-testid="BaseTechInvPage-typeInventary-TableScrollCont"
      >
        <PaginationTable
          ref="typeInventarRef"
          :items="state.getTypeInventary"
          :count="state.getTypeInventaryCount"
          :subTypeId="state.subTypeId"
          :typeId="state.typeId"
          :title="'Тип'"
          :isTypeTable="true"
          :type="'typeInventary'"
          @paginationfunction="inventaryStore.fetchInventaryTypePagination"
          @unmount_clear_items="clearInventaryType"
          @clickItem="clickItem"
        />
      </div>
      <div class="btn-control" data-testid="BaseTechInvPage-ButtonControl">
        <button
          v-if="state.hasAcess"
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.type)"
          data-testid="BaseTechInvPage-Button-CreateType"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit(TypeSubTypeEntities.type, 'edit')"
          data-testid="BaseTechInvPage-Button-EditType"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove(TypeSubTypeEntities.type)"
          data-testid="BaseTechInvPage-Button-RemoveType"
        >
          Удалить
        </button>
      </div>
    </div>

    <div class="cont" data-testid="BaseTechInvPage-subType-ButtonCont">
      <div
        class="cont scroll-table scrolls-type-490"
        data-testid="BaseTechInvPage-subType-ScrollTable"
      >
        <PaginationTable
          ref="subtypeInventaryRef"
          :items="state.getSubtypeInventary"
          :count="state.getSubtypeInventaryCount"
          :subTypeId="state.subTypeId"
          :typeId="state.typeId"
          :title="'Подтип'"
          :type="'subtypeInventary'"
          @paginationfunction="inventaryStore.fetchInventarySubypePagination"
          @unmount_clear_items="clearInventarySubtype"
          @clickItem="clickItem"
        />
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="BaseTechInvPage-ButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.subtype)"
          data-testid="BaseTechInvPage-Button-CreatePodType"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit(TypeSubTypeEntities.subtype, 'edit')"
          data-testid="BaseTechInvPage-Button-EditPodType"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove(TypeSubTypeEntities.subtype)"
          data-testid="BaseTechInvPage-Button-RemovePodType"
        >
          Удалить
        </button>
      </div>
    </div>
    <ModalAddEdit
      :key="state.keyModalInventary"
      v-if="state.showModalInventary"
      :parametrs="state.parametrs"
      @unmount="unmount"
      :data-testid="`BaseTechInvPage-ModalAddEdit${state.keyModalInventary}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEdit from '@/components/Inventary/ModalAddEdit';
import { showMessage } from '@/utils';
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useInventaryStore } from '@/stores/inventary';
import PaginationTable from '@/UI/PaginationTable';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  keyModalInventary: random(1, 999),
  showModalInventary: false,
  inventaryType: null,
  inventarySubtype: null,
  parametrs: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  )
});
const subtypeInventaryRef = ref(null);
const typeInventarRef = ref(null);

const unmount = (res: {
  type: TypeSubTypeEntities;
  action: 'create' | 'edit';
  name: string;
}): Promise<void> => {
  if (!res) return null;

  if (res.type == TypeSubTypeEntities.type) {
    if (res.action == 'edit')
      inventaryStore.updateNewTInventary({
        id: state.inventaryType.id,
        name: res.name
      });
    if (res.action == 'create')
      inventaryStore.addNewTInventary({
        name: res.name
      });
  }
  if (res.type == TypeSubTypeEntities.subtype) {
    if (res.action == 'create') {
      if (!state.inventaryType) {
        showMessage('', 'Сначала выберите тип', 'w');
        return;
      }

      inventaryStore.addNewPTInventary({
        name: res.name,
        inventary_type_id: state.inventaryType.id
      });
    }
    if (res.action == 'edit')
      inventaryStore.updatePTInventary({
        id: state.inventarySubtype.id,
        name: res.name
      });
  }
};

const clickItem = async (inventary: any, type): Promise<void> => {
  state.loader = true;

  if (type === 'typeInventary') {
    if (state.typeId === inventary.id) {
      state.typeId = null;
      state.subTypeId = null;
      subtypeInventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.inventaryType = inventary;
    state.subTypeId = null;
    state.typeId = inventary.id;
  }

  if (type === 'subtypeInventary') {
    if (state.subTypeId === inventary.id) {
      state.subTypeId = null;
      state.loader = false;
      return;
    }
    state.inventarySubtype = inventary;
    state.subTypeId = inventary.id;
  }

  state.loader = false;
};

const create = (
  inventary: TypeSubTypeEntities,
  type = 'create'
): Promise<void> => {
  if (inventary == TypeSubTypeEntities.subtype) {
    if (!state.inventaryType) return null;
    state.parametrs = { inventary, type, parent: state.inventaryType };
  }
  if (inventary == TypeSubTypeEntities.type)
    state.parametrs = { inventary, type };

  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};

const edit = (inventary: TypeSubTypeEntities, type = 'edit'): Promise<void> => {
  if (inventary == TypeSubTypeEntities.type) {
    if (!state.inventaryType) return null;
    state.parametrs = {
      inventary,
      type,
      data: { name: state.inventaryType.name, id: state.inventaryType.id }
    };
  }

  if (inventary == TypeSubTypeEntities.subtype) {
    if (!state.inventarySubtype) return null;
    state.parametrs = {
      inventary,
      type,
      parent: state.inventaryType,
      data: { name: state.inventarySubtype.name, id: state.inventarySubtype.id }
    };
  }
  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};
const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};
const remove = async type => {
  if (type == TypeSubTypeEntities.type && state.inventaryType)
    await inventaryStore.removeTInventary(state.inventaryType.id);
  if (type == TypeSubTypeEntities.subtype && state.inventarySubtype)
    await inventaryStore.removePTInventary(state.inventarySubtype.id);
};
</script>
