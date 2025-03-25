<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEditEquipment-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddEditEquipment-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalAddEditEquipment-hiddens">
        <div
          v-if="props.parametrs.equipment == TypeSubTypeEntities.type"
          data-testid="ModalAddEditEquipment-ParametersEquipment"
        >
          <h3 data-testid="ModalAddEditEquipment-title-type">
            {{ state.titleapp }} типа оборудования
          </h3>
          <div class="block" data-testid="ModalAddEditEquipment-Block">
            <p
              class="p_modal_name"
              data-testid="ModalAddEditEquipment-ModalName"
            >
              <span data-testid="ModalAddEditEquipment-ModalName-Span"
                >Наименование:
              </span>
              <input
                type="text"
                @blur="checkNameExistingHandle"
                v-model.trim="state.objectName"
                data-testid="ModalAddEditEquipment-ModalName-Input"
              />
            </p>
          </div>
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalAddEditEquipment-buttonControl-Out"
          >
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
              data-testid="ModalAddEditEquipment-Button-Create"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
              data-testid="ModalAddEditEquipment-Button-Update"
            >
              Сохранить
            </button>
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddEditEquipment-Button-Cancel"
            >
              Отменить
            </button>
          </div>
        </div>
        <p
          v-if="props.parametrs.parent"
          data-testid="ModalAddEditEquipment-TypeInfo"
        >
          <span style="font-weight: bold">Тип: </span
          ><span>{{ props.parametrs.parent.name }}</span>
        </p>
        <div v-if="props.parametrs.equipment == TypeSubTypeEntities.subtype">
          <h3 data-testid="ModalAddEditEquipment-Title-Subtype">
            {{ state.titleapp }} подтипа оборудования
          </h3>
          <div class="block">
            <p style="align-items: center">
              <span>Наименование: </span>
              <input
                type="text"
                @blur="checkNameExistingHandle"
                v-model.trim="state.objectName"
                data-testid="ModalAddEditEquipment-InputName-Subtype"
              />
            </p>
          </div>
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalAddEditEquipment-buttonControl"
          >
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
              data-testid="ModalAddEditEquipment-button-createSubtype"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
              data-testid="ModalAddEditEquipment-button-UpdateSubtype"
            >
              Сохранить
            </button>
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddEditEquipment-button-CancelSubtype"
            >
              Отменить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /baseoborud
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, onMounted, reactive } from 'vue';
import { showMessage } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalAddEditEquipmentProps } from '@/components/Equipment/interfaces/interfaces';
import { useEquipmentStore } from '@/stores/equipment';
import { sha256 } from 'js-sha256';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddEditEquipmentProps>(), {});
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  titleapp: 'Добавление',
  objectName: '',
  hashObjet: {},
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.objectName);
  let entityThisSameNameId;

  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    entityThisSameNameId = state.hashObjet[hash];
  } else {
    entityThisSameNameId = await equipmentStore.checkNameExisting({
      name: state.objectName,
      type: props.parametrs.equipment
    });
    state.hashObjet[hash] = entityThisSameNameId;
  }

  if (
    (props.parametrs?.data?.id !== entityThisSameNameId ||
      !props.parametrs?.data?.id) &&
    entityThisSameNameId
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
};

const create = async () => {
  if (state.objectName.length < 3)
    return showMessage('', 'Наименование должно быть более 3-х символов', 'w');
  const result = await checkNameExistingHandle();

  if (result) {
    emits('unmount', {
      type: props.parametrs.equipment,
      action: 'create',
      name: state.objectName
    });
    destroyModalF();
  }
};

const update = async () => {
  if (state.objectName.length < 3)
    return showMessage('', 'Наименование должно быть более 3-х символов', 'w');

  const result = await checkNameExistingHandle();

  if (result) {
    emits('unmount', {
      type: props.parametrs.equipment,
      action: 'edit',
      name: state.objectName
    });
    destroyModalF();
  }
};

onMounted(() => {
  if (props.parametrs.type != 'create') state.titleapp = 'Редактирование';
  if (props.parametrs.type == 'edit')
    state.objectName = props.parametrs.data.name;
});
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}
.input_znach {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-direction: column;
}
.input_znach p {
  display: flex;
  justify-content: space-between;
  margin-right: 5px;
  margin-left: 5px;
  margin: 0;
  width: 100%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
.block p * {
  margin-left: 10px;
}
.block p {
  display: flex;
  justify-content: space-between;
}
.block p input {
  width: 76%;
}
.select-small {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
}
.out-btn-control {
  margin-top: 10px;
}
.p-types {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.p-types span:first-child {
  font-weight: bold;
}
table {
  user-select: none;
}
.p_modal_name {
  display: flex;
  align-items: center;
}
</style>
