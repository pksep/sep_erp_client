<template>
  <BasePage class="materials-page" data-testid="MaterialsPage">
    <template #title>
      {{ state.titlePage }}
    </template>

    <template #default>
      <div class="materials-page__content" data-testid="MaterialsPage-Content">
        <div
          class="materials-page__row"
          data-testid="MaterialsPage-Content-Row"
        >
          <div
            class="materials-page__column"
            data-testid="MaterialsPage-Content-Row-Column-1"
          >
            <PaginationTableNew
              class="materials-page__table"
              title="Тип (Тип профиля заготовки)"
              :items="state.allTypeMaterials"
              :type="PaginationTableTypes.type"
              :sub-type-id="state.subtypeId"
              :type-id="state.typeMaterialId"
              :count="state.getMaterialTypesCount"
              :instans="Number(route.params.instance)"
              data-testid="MaterialsPage-Content-Row-Column-1-Table"
              @pagination-function="paginationFunction.type"
              @unmount-clear-items="clearTypeMaterial"
              @change="clickMat"
            />
          </div>

          <div
            class="materials-page__column"
            data-testid="MaterialsPage-Content-Row-Column-2"
          >
            <PaginationTableNew
              class="materials-page__table"
              ref="selectedObjectRef"
              title="Подтип (Материал заготовки)"
              :type="PaginationTableTypes.subtype"
              :instans="Number(route.params.instance)"
              :items="state.allSubTypeMaterial"
              :sub-type-id="state.subtypeId"
              :type-id="state.typeMaterialId"
              :count="state.getSubtypeMaterialsCount"
              data-testid="MaterialsPage-Content-Row-Column-2-Table"
              @change="clickMat"
              @pagination-function="paginationFunction.subType"
              @unmount-clear-items="clearSubtypeMaterial"
            />
          </div>
        </div>

        <div
          class="materials-page__buttons"
          data-testid="MaterialsPage-Content-Buttons"
          v-if="state.hasAcess"
        >
          <YButton
            class="materials-page__button"
            size="small"
            data-testid="MaterialsPage-Content-Buttons-Button-1"
            @click="createMat(MaterialTypeEnity.TYPE)"
          >
            <template #left-icon>
              <YIcon
                :width="13"
                :height="13"
                name="plus"
                data-testid="MaterialsPage-Content-Buttons-Button-1-Icon"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            :is-can-show="isTypeMaterialId"
            position="top-center"
            data-testid="MaterialsPage-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
          >
            <YButton
              class="materials-page__button"
              size="small"
              :disabled="isTypeMaterialId"
              @click="createMat(MaterialTypeEnity.SUBTYPE)"
              data-testid="MaterialsPage-Content-Buttons-Button-2"
            >
              <template #left-icon>
                <YIcon
                  :width="13"
                  :height="13"
                  name="plus"
                  data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="materials-page__button"
            size="small"
            :disabled="isTypeMaterialId && isSubtypeId"
            data-testid="MaterialsPage-Content-Buttons-Button-3"
            @click="editMat()"
          >
            <template #left-icon>
              <YIcon
                :width="13"
                :height="13"
                name="editing"
                data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="materials-page__button"
            size="small"
            :disabled="isTypeMaterialId && isSubtypeId"
            data-testid="MaterialsPage-Content-Buttons-Button-4"
            @click="showConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="archive"
                data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalType
        :type-material="state.selectInstance"
        :instance="Number(route.params.instance)"
        :open="Boolean(state.keyModals)"
        @unmount-close="closeModal"
        @unmount="unmount"
      >
        <template #title> {{ state.modalTitle }} </template>
      </ModalType>

      <ModalSubtype
        :subtype-material="state.selectInstance"
        :type-material="state.type"
        :instance="Number(route.params.instance)"
        :open="Boolean(state.keyModalSubtype)"
        @unmount-close="closeModal"
        @unmount="unmount"
      >
        <template #title> {{ state.modalTitle }}</template>
      </ModalSubtype>
      <ModalConfirm
        :open="state.isShowConfirmEdit"
        v-if="state.isShowConfirmEdit"
        @unmount-confirm="unmountUpdate"
        @unmount-close="closeModalEdit"
      >
        <template #title>Изменение характеристик</template>

        <template #default>
          Все измененные характеристики будут изменены и в прикрепленных
          материалах. Вы уверены, что готовы продолжить?
        </template>
      </ModalConfirm>
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-confirm="removeItem"
        @unmount-close="closeModal"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.nameDeleteElement
          }}”?
        </template>
      </ModalConfirm>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { InstansMaterial } from '@sep-erp-server/zod-shared';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import ModalType from '@/components/Materials/ModalType.vue';
import ModalSubtype from '@/components/Materials/ModalSubtype.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { MaterialTypeEnity } from '../../components/Materials/enums/enums';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  keyModalSubtype: null,
  isShowConfirm: false,
  isShowConfirmEdit: false,
  typeOpenModal: null,
  subtypeId: null,
  type: null,
  subtype: null,
  unmountPagination: {
    type: null,
    subType: null
  },
  dataToUpdate: null,
  nameDeleteElement: '',
  typeEntity: MaterialTypeEnity.TYPE, // SUBTYPE
  selectInstance: null,
  instance: null,
  typeMaterialId: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  ),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'material', true)
  ),
  modalTitle: 'Создание типа материала'
});

const selectedObjectRef = ref(null);
const isTypeMaterialId = computed<boolean>(() =>
  Boolean(!state.typeMaterialId)
);
const isSubtypeId = computed<boolean>(() => Boolean(!state.subtypeId));

const unmountUpdate = async (): Promise<void> => {
  state.isShowConfirmEdit = false;
  if (state.typeEntity === MaterialTypeEnity.TYPE) {
    await materialStore.updateTypeMaterial(state.dataToUpdate);
    const newValue = state.allTypeMaterials.find(
      type => type.name === state.dataToUpdate.name
    );

    state.type = newValue ? newValue : state.selectInstance;
    showMessage('', 'Тип обновлен успешно', 's');
  } else if (state.typeEntity === MaterialTypeEnity.SUBTYPE) {
    await materialStore.updateSubtypeMaterial(state.dataToUpdate);
    state.subtype = await materialStore.getOneSubType(state.subtypeId);
    showMessage('', 'Подтип обновлен успешно', 's');
  }
  state.dataToUpdate = null;
};

const unmount = async (res): Promise<void> => {
  if (!res) return;

  state.dataToUpdate = {
    name: res.name
  };

  state.loader = true;
  // Сохраняем/Обновляем ТИП
  if (state.typeEntity === MaterialTypeEnity.TYPE) {
    state.dataToUpdate.characteristics = res?.characteristics;

    state.dataToUpdate.instance_type = state.instance;
    if (res?.typeMaterial) {
      state.dataToUpdate.id = res.typeMaterial?.id;
      state.isShowConfirmEdit = true;
    } else {
      showMessage('', 'Тип создался успешно', 's');
      await materialStore.createMaterialType(state.dataToUpdate);
    }
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeEntity === MaterialTypeEnity.SUBTYPE) {
    if (!state.typeMaterialId) {
      state.loader = false;
      return showMessage('', 'Тип не выбран или произошла ошибка', 'w');
    }

    state.dataToUpdate.density = +res.density;
    state.dataToUpdate.instance_type = state.instance;
    state.dataToUpdate.parentMaterialId =
      state.typeMaterialId || res.typeMaterial?.id;

    if (res?.typeMaterial) {
      state.dataToUpdate.parentMaterialId = null;
      state.dataToUpdate.id = res.typeMaterial?.id;
      state.isShowConfirmEdit = true;
    } else {
      showMessage('', 'Подтип создался успешно', 's');
      await materialStore.createSubType(state.dataToUpdate);
    }
  }

  state.loader = false;
};

const paginationFunction = {
  type: async data => {
    await materialStore.fetchAllTypeMaterialPagination(data);
  },
  subType: async data => {
    await materialStore.fetchAllSubtypeMaterialPagination(data);
  }
};

const clearSubtypeMaterial = (): void => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = (): void => {
  materialStore.clearTypeMaterial();
};

const createMat = async (
  type: MaterialTypeEnity = MaterialTypeEnity.TYPE
): Promise<void> => {
  state.selectInstance = null;

  if (type === MaterialTypeEnity.SUBTYPE) {
    if (!state.type) return showMessage('', 'Сначала выберите тип', 'i');
    state.keyModalSubtype = random(1, 999);
    state.modalTitle = 'Создание подтипа материала';
    state.typeEntity = MaterialTypeEnity.SUBTYPE;
  } else if (type === MaterialTypeEnity.TYPE) {
    state.modalTitle = 'Создание типа материала';
    state.typeEntity = MaterialTypeEnity.TYPE;
    state.selectInstance = null;
    state.keyModals = random(1, 999);
  }
};

const showConfirmRemove = (): void => {
  const element = state.subtypeId
    ? state.subtype
    : state.typeMaterialId
      ? state.type
      : null;
  if (!element) return;

  state.nameDeleteElement = element.name;
  state.isShowConfirm = true;
};

const editMat = async (): Promise<void> => {
  const typeMat = state.subtypeId
    ? MaterialTypeEnity.SUBTYPE
    : MaterialTypeEnity.TYPE;

  state.typeEntity = typeMat;
  if (typeMat === MaterialTypeEnity.TYPE) {
    state.selectInstance = state.type;
    state.keyModals = random(1, 999);
  } else if (typeMat === MaterialTypeEnity.SUBTYPE) {
    state.selectInstance = state.subtype;
    state.keyModalSubtype = random(1, 999);
  } else state.selectInstance = null;

  state.modalTitle =
    typeMat === MaterialTypeEnity.TYPE
      ? 'Редактирование типа материала'
      : 'Редактирование подтипа материала';
  state.typeOpenModal = 'edit';
};

const closeModal = (): void => {
  state.keyModals = null;
  state.keyModalSubtype = null;
  state.isShowConfirm = false;
};

const closeModalEdit = (): void => {
  state.isShowConfirmEdit = false;
};

const clickMat = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeMaterialId === parametrs.id) {
      state.typeMaterialId = null;
    } else {
      state.typeMaterialId = parametrs.id;
      state.type = await materialStore.getOneTypeMaterial(state.typeMaterialId);
    }
    state.subtypeId = null;
    selectedObjectRef.value.clearFilters();
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subtypeId === parametrs.id) {
      state.subtypeId = null;
    } else {
      state.subtypeId = parametrs.id;
      state.subtype = await materialStore.getOneSubType(state.subtypeId);
    }
  }
};

const removeItem = (): void => {
  const type = state.subtypeId
    ? MaterialTypeEnity.SUBTYPE
    : MaterialTypeEnity.TYPE;

  if (type == MaterialTypeEnity.TYPE) {
    if (!state.typeMaterialId) return;
    materialStore.removeMaterialType(state.typeMaterialId);
    state.typeMaterialId = null;
  } else if (type === MaterialTypeEnity.SUBTYPE) {
    if (!state.subtypeId) return null;
    materialStore.deleteSubtype(state.subtypeId);
    state.subtypeId = null;
  }

  closeModal();
};

onMounted(async () => {
  const { instance } = route.params;
  if (Number(instance) === InstansMaterial.parts)
    state.titlePage = 'Базы материалов; материалы для заготовок';
  if (Number(instance) === InstansMaterial.purchased)
    state.titlePage = 'Базы материалов; покупные детали';
  if (Number(instance) === InstansMaterial.consumable)
    state.titlePage = 'Базы материалов; расходные материалы';

  state.instance = Number(instance);
});
</script>

<style scoped>
.materials-page__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.materials-page__row {
  display: flex;
  gap: 10px;
}

.materials-page__column {
  flex: 1 1 0;
  width: 28.385416667vw;

  display: flex;
  flex-direction: column;
  gap: 10px;
}
.materials-page__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 15px 5px 15px 15px;
}

:deep(.materials-page__table .table__body) {
  min-height: 300px;
}

.materials-page__buttons {
  height: 40px;
  align-self: flex-end;
  display: flex;
  gap: 10px;
}

.materials-page .materials-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}
</style>
