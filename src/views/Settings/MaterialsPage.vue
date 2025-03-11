<template>
  <BasePage class="materials-page">
    <template #title>
      {{ state.titlePage }}
    </template>

    <template #default>
      <div class="materials-page__content">
        <div class="materials-page__row">
          <div class="materials-page__column">
            <PaginationTableNew
              class="materials-page__table"
              title="Тип (Тип профиля заготовки)"
              :items="state.allTypeMaterials"
              :type="PaginationTableTypes.type"
              :sub-type-id="state.subtypeId"
              :type-id="state.typeMaterialId"
              :count="state.getMaterialTypesCount"
              :instans="Number(route.params.instance)"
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

          <div class="materials-page__column">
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
              @change="clickMat"
              @pagination-function="paginationFunction.subType"
              @unmount-clear-items="clearSubtypeMaterial"
            />
          </div>
        </div>

        <div class="materials-page__buttons" v-if="state.hasAcess">
          <YButton class="materials-page__button" @click="createMat('TYPE')">
            <template #left-icon>
              <YIcon :width="16" :height="16" name="plus" />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YButton
            class="materials-page__button"
            :disabled="isTypeMaterialId"
            @click="createMat('SUBTYPE')"
          >
            <template #left-icon>
              <YIcon :width="16" :height="16" name="plus" />
            </template>

            <template #default> Создать подтип</template>
          </YButton>

          <YButton
            class="materials-page__button"
            :disabled="isTypeMaterialId && isSubtypeId"
            @click="editMat()"
          >
            Редактировать
          </YButton>

          <YButton
            class="materials-page__button"
            :disabled="isTypeMaterialId && isSubtypeId"
            @click="removeSubtype"
          >
            Архив
          </YButton>
        </div>
      </div>

      <ModalType
        :type-material="state.selectInstance"
        :type="state.typeObject"
        v-if="state.keyModals"
        :key="state.keyModals"
        @unmount-close="closeModal"
        @unmount="unmount"
      >
        <template #title> {{ modalTitle }} </template>
      </ModalType>

      <ModalAddEditMat
        @unmount="unmount"
        :typeObject="state.typeObject"
        :typeMaterial="state.selectInstance"
        v-if="false"
        :key="state.keyModals"
        :instance="Number(route.params.instance)"
        :type_open="state.typeOpenModal"
      />
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEditMat from '@/components/Materials/ModalAddEditMat';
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

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  typeOpenModal: null,
  subtypeId: null,
  type: null,
  subtype: null,
  unmountPagination: {
    type: null,
    subType: null
  },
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
    } else await materialStore.createMaterialType(data);

    const newValue = state.allTypeMaterials.find(
      type => type.name === res.name
    );

    state.selectInstance = newValue ? newValue : state.selectInstance;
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

  if (type === 'SUBTYPE' && !state.type) {
    return showMessage('', 'Сначала выберите тип', 'i');
  }

  modalTitle.value =
    type === 'TYPE' ? 'Создание типа материала' : 'Создание подтипа материала';
  state.selectInstance = null;
  state.keyModals = random(1, 999);
};

const editMat = async () => {
  const typeMat = state.subtypeId ? 'SUBTYPE' : 'TYPE';

  state.typeObject = typeMat;
  if (typeMat === 'TYPE') state.selectInstance = state.type;
  else if (typeMat === 'SUBTYPE') {
    state.selectInstance = state.subtype;
  } else state.selectInstance = null;

  modalTitle.value =
    typeMat === 'TYPE'
      ? 'Редактирование типа материала'
      : 'Редактирование подтипа материала';
  state.typeOpenModal = 'edit';
  state.keyModals = random(1, 999);
};

const closeModal = () => {
  state.keyModals = null;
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

const removeSubtype = () => {
  if (!state.subtypeId) return null;
  materialStore.deleteSubtype(state.subtypeId);
};

// const removeItem = (type = 'TYPE') => {
//   if (!state.typeMaterialId) return 0;

//   if (type == 'TYPE') {
//     materialStore.removeMaterialType(state.typeMaterialId);
//     state.typeMaterialId = null;
//   }
// };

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
  --table-body-max-height: 580px;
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
