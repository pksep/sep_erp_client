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
            <!-- <div class="materials-page__buttons" v-if="state.hasAcess">
              <YButton
                class="materials-page__button"
                @click="createEditMat('TYPE')"
              >
                <template #left-icon>
                  <YIcon :width="16" :height="16" name="plus" />
                </template>

                <template #default> Создать </template>
              </YButton>

              <YButton
                class="materials-page__button"
                :disabled="isTypeMaterialId"
                @click="createEditMat('TYPE', 'edit')"
              >
                Редактировать
              </YButton>

              <YButton
                class="materials-page__button"
                :disabled="isTypeMaterialId"
                @click="removeItem('TYPE')"
              >
                Удалить
              </YButton>
            </div> -->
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
            data-testid="MaterialsPage-Content-Buttons-Button-1"
            @click="createMat('TYPE')"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="plus"
                data-testid="MaterialsPage-Content-Buttons-Button-1-Icon"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            :is-show="isTypeMaterialId"
            data-testid="MaterialsPage-Content-Buttons-Tooltip-2"
          >
            <template #default>
              <YButton
                class="materials-page__button"
                :disabled="isTypeMaterialId"
                @click="createMat('SUBTYPE')"
                data-testid="MaterialsPage-Content-Buttons-Button-2"
              >
                <template #left-icon>
                  <YIcon
                    :width="16"
                    :height="16"
                    name="plus"
                    data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
                  />
                </template>

                <template #default> Создать подтип</template>
              </YButton>
            </template>

            <template #tooltip> Сначала выберите Тип </template>
          </YTooltip>

          <YButton
            class="materials-page__button"
            :disabled="isTypeMaterialId && isSubtypeId"
            data-testid="MaterialsPage-Content-Buttons-Button-3"
            @click="editMat()"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="editing"
                data-testid="MaterialsPage-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="materials-page__button"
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
        v-if="state.keyModals"
        @unmount-close="closeModal"
        @unmount="unmount"
      >
        <template #title> {{ modalTitle }} </template>
      </ModalType>

      <ModalSubtype
        :subtype-material="state.selectInstance"
        :type-material="state.type"
        :instance="Number(route.params.instance)"
        v-if="state.keyModalSubtype"
        @unmount-close="closeModal"
        @unmount="unmount"
      >
        <template #title> {{ modalTitle }}</template>
      </ModalSubtype>

      <ModalConfirm
        v-if="state.isShowConfirm"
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

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  keyModalSubtype: null,
  isShowConfirm: false,
  typeOpenModal: null,
  subtypeId: null,
  type: null,
  subtype: null,
  unmountPagination: {
    type: null,
    subType: null
  },
  nameDeleteElement: '',
  typeObject: 'TYPE', // SUBTYPE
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
  )
});

const selectedObjectRef = ref(null);
const isTypeMaterialId = computed<boolean>(() =>
  Boolean(!state.typeMaterialId)
);
const isSubtypeId = computed<boolean>(() => Boolean(!state.subtypeId));
const modalTitle = ref<
  | 'Создание типа материала'
  | 'Создание подтипа материала'
  | 'Редактирование типа материала'
  | 'Редактирование подтипа материала'
>('Создание типа материала');

const unmount = async res => {
  if (!res) return 0;

  const data: any = {
    name: res.name
  };

  state.loader = true;
  // Сохраняем/Обновляем ТИП
  if (state.typeObject === 'TYPE') {
    data.characteristics = res?.characteristics;

    if (res?.typeMaterial) {
      data.id = res.typeMaterial?.id;

      await materialStore.updateTypeMaterial(data);
      const newValue = state.allTypeMaterials.find(
        type => type.name === res.name
      );

      state.type = newValue ? newValue : state.selectInstance;
    } else await materialStore.createMaterialType(data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'SUBTYPE') {
    if (!state.typeMaterialId) {
      state.loader = false;
      return showMessage('', 'Тип не выбран или произошла ошибка', 'w');
    }

    data.density = res.density;
    data.instance_type = state.instance;
    data.parentMaterialId = state.typeMaterialId || res.typeMaterial?.id;

    if (res?.typeMaterial) {
      data.parentMaterialId = null;
      data.id = res.typeMaterial?.id;

      await materialStore.updateSubtypeMaterial(data);
      state.subtype = await materialStore.getOneSubType(state.subtypeId);
    } else await materialStore.createSubType(data);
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

const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};

// const createEditMat = async (typeMat, typeOpen = 'create') => {
//   state.typeObject = typeMat;
//   if (typeOpen === 'create') {
//     state.selectInstance = null;
//     if (typeMat === 'SUBTYPE' && !state.type) {
//       return showMessage('', 'Сначала выберите тип', 'i');
//     }
//   }

//   if (typeOpen === 'edit') {
//     if (typeMat === 'TYPE') state.selectInstance = state.type;
//     else if (typeMat === 'SUBTYPE') {
//       state.selectInstance = state.subtype;
//     } else state.selectInstance = null;
//   }
//   state.typeOpenModal = typeOpen;
//   state.keyModals = random(1, 999);
// };

const createMat = async (type: 'SUBTYPE' | 'TYPE' = 'TYPE') => {
  state.selectInstance = null;

  if (type === 'SUBTYPE') {
    if (!state.type) return showMessage('', 'Сначала выберите тип', 'i');
    state.keyModalSubtype = random(1, 999);
    state.typeObject = 'SUBTYPE';
  } else if (type === 'TYPE') {
    modalTitle.value =
      type === 'TYPE'
        ? 'Создание типа материала'
        : 'Создание подтипа материала';
    state.typeObject = 'TYPE';
    state.selectInstance = null;
    state.keyModals = random(1, 999);
  }
};

const showConfirmRemove = () => {
  const element = state.subtypeId
    ? state.subtype
    : state.typeMaterialId
      ? state.type
      : null;
  if (!element) return;

  state.nameDeleteElement = element.name;
  state.isShowConfirm = true;
};

const editMat = async () => {
  const typeMat = state.subtypeId ? 'SUBTYPE' : 'TYPE';

  state.typeObject = typeMat;
  if (typeMat === 'TYPE') {
    state.selectInstance = state.type;
    state.keyModals = random(1, 999);
  } else if (typeMat === 'SUBTYPE') {
    state.selectInstance = state.subtype;
    state.keyModalSubtype = random(1, 999);
  } else state.selectInstance = null;

  modalTitle.value =
    typeMat === 'TYPE'
      ? 'Редактирование типа материала'
      : 'Редактирование подтипа материала';
  state.typeOpenModal = 'edit';
};

const closeModal = () => {
  state.keyModals = null;
  state.keyModalSubtype = null;
  state.isShowConfirm = false;
};
const clickMat = async (parametrs: { id: number; type: string }) => {
  if (parametrs.type == PaginationTableTypes.type) {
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

// const removeSubtype = () => {
//   if (!state.subtypeId) return null;
//   materialStore.deleteSubtype(state.subtypeId);
// };

const removeItem = () => {
  const type = state.subtypeId ? 'SUBTYPE' : 'TYPE';

  if (type == 'TYPE') {
    if (!state.typeMaterialId) return 0;
    materialStore.removeMaterialType(state.typeMaterialId);
    state.typeMaterialId = null;
  } else if (type === 'SUBTYPE') {
    if (!state.subtypeId) return null;
    materialStore.deleteSubtype(state.subtypeId);
    state.subtypeId = null;
  }

  closeModal();
};

onMounted(async () => {
  const { instance } = route.params;
  if (Number(instance) == InstansMaterial.parts)
    state.titlePage = '3. Материалы (типы и подтипы)';
  if (Number(instance) == InstansMaterial.purchased)
    state.titlePage = '4. Покупные Детали (типы и подтипы)';
  if (Number(instance) == InstansMaterial.consumable)
    state.titlePage = '5. Расходные материалы (типы и подтипы)';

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
  --table-body-max-height: calc(58vh - 120px);
  height: 100%;
  width: 100%;
  padding: 15px 5px 15px 15px;
}

.materials-page__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
}

.materials-page__button {
  padding: 11.5px 13px;
}
</style>
