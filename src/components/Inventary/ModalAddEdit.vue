<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEdit-Destroy"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalAddEdit-Destroy-Right">
      <div :style="hiddens" data-testid="ModalAddEdit-Destroy-hiddens">
        <div
          v-if="parametrs.inventary == TypeSubTypeEntities.type"
          data-testid="ModalAddEdit-Destroy-Inventary"
        >
          <h3 data-testid="ModalAddEdit-Input-Headings">
            {{ state.titleapp }} типа непроизв. техники и инвентаря
          </h3>
          <div class="block" data-testid="ModalAddEdit-Input-Block">
            <p class="p_modal_name" data-testid="ModalAddEdit-Input-ModalName">
              <span data-testid="ModalAddEdit-Input-NameText"
                >Наименование:
              </span>
              <input
                type="text"
                @blur="checkNameExistingHandle"
                v-model.trim="state.objectName"
                data-testid="ModalAddEdit-Input-Name"
              />
            </p>
          </div>
        </div>
        <p v-if="parametrs.parent" data-testid="ModalAddEdit-Parametrs">
          <span
            data-testid="ModalAddEdit-Parametrs-Type"
            style="font-weight: bold"
            >Тип:
          </span>
          <span data-testid="ModalAddEdit-Parametrs-Name" npo-copy>{{
            parametrs.parent.name
          }}</span>
        </p>
        <div
          data-testid="ModalAddEdit-InventaryTypes"
          v-if="parametrs.inventary == TypeSubTypeEntities.subtype"
        >
          <h3 data-testid="ModalAddEdit-InventaryTypes-Title">
            {{ state.titleapp }} подтипа непроизв. техники и инвентаря
          </h3>
          <div class="block" data-testid="ModalAddEdit-Block">
            <p
              class="p_modal_name"
              data-testid="ModalAddEdit-ParagraphModalName"
            >
              <span data-testid="ModalAddEdit-ModalName-Text"
                >Наименование:
              </span>
              <input
                @blur="checkNameExistingHandle"
                data-testid="ModalAddEdit-ModalName-objectName"
                type="text"
                v-model.trim="state.objectName"
              />
            </p>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalAddEdit-ModalName-ButtonControl"
        >
          <div
            class="btn-control out-btn-control wh_25p"
            v-if="state.hasAcess"
            data-testid="ModalAddEdit-ModalName-ButtonControlOut"
          >
            <button
              class="btn-status btn-black"
              v-if="parametrs.type == 'create'"
              @click="create"
              data-testid="ModalAddEdit-Button-Save"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="parametrs.type == 'edit'"
              @click="update"
              data-testid="ModalAddEdit-Button-Save"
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
              data-testid="ModalAddEdit-Button-Cancel"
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
 * /basetech 9. База непосредственной техники и инвентаря ( типы и подтипы )
 * [DiscoveryConditions]:
 * Кликнул на "Создать"
 */

import { computed, onMounted, reactive } from 'vue';
import { showMessage } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalAddEditProps } from '@/components/Inventary/interfaces/interfaces';
import { sha256 } from 'js-sha256';
import { useInventaryStore } from '@/stores/inventary';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const props = withDefaults(defineProps<IModalAddEditProps>(), {});
const state = reactive({
  titleapp: 'Добавление',
  objectName: '',
  hashObjet: {},
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  )
});

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.objectName);
  let instrumentThisSameNameId;

  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    instrumentThisSameNameId = state.hashObjet[hash];
  } else {
    instrumentThisSameNameId = await inventaryStore.checkNameExisting({
      name: state.objectName,
      type: props.parametrs.inventary
    });
    state.hashObjet[hash] = instrumentThisSameNameId;
  }

  if (
    (props.parametrs?.data?.id !== instrumentThisSameNameId ||
      !props.parametrs?.data?.id) &&
    instrumentThisSameNameId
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
      type: props.parametrs.inventary,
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
      type: props.parametrs.inventary,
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
.block_radio {
  height: 50px;
}
.right-menu-p > input {
  width: 50%;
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
.p_radio label {
  color: black;
  font-size: 15px;
}
.p_radio {
  width: fit-content;
  float: left;
}
.block p * {
  margin-left: 10px;
}

.block .p_modal_name {
  display: flex;
  justify-content: space-between;
}
.block p input[type='radio'] {
  width: fit-content;
}
.block p input[type='text'] {
  width: 100%;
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
