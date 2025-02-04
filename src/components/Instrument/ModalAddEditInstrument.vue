<template>
  <div class="right-menu-modal" data-testid="ModalAddEditInstrument-Container">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEditInstrument-LeftClose"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddEditInstrument-RightContent"
    >
      <div :style="hiddens" data-testid="ModalAddEditInstrument-Hiddens">
        <div
          v-if="props.parametrs.instrument === 'TYPE'"
          data-testid="ModalAddEditInstrument-TypeSection"
        >
          <h3 data-testid="ModalAddEditInstrument-TypeTitle">
            {{ state.titleapp }} типа инструмента или оснастки
          </h3>
          <div class="block" data-testid="ModalAddEditInstrument-TypeBlock">
            <p
              class="p_modal_name"
              data-testid="ModalAddEditInstrument-TypeNameLabel"
            >
              <span data-testid="ModalAddEditInstrument-TypeNameSpan"
                >Наименование:
              </span>
              <input
                type="text"
                v-model.trim="state.inputs"
                data-testid="ModalAddEditInstrument-TypeNameInput"
              />
            </p>
            <div
              class="block_radio"
              data-testid="ModalAddEditInstrument-TypeRadioBlock"
            >
              <p
                class="p_radio"
                data-testid="ModalAddEditInstrument-TypeRadioInstrument"
              >
                <label
                  for="r1"
                  data-testid="ModalAddEditInstrument-TypeRadioInstrumentLabel"
                >
                  Инструмент</label
                >
                <input
                  id="r1"
                  type="radio"
                  value="1"
                  v-model="state.instance_type"
                  data-testid="ModalAddEditInstrument-TypeRadioInstrumentInput"
                />
              </p>
              <p
                class="p_radio"
                data-testid="ModalAddEditInstrument-TypeRadioTool"
              >
                <label
                  for="r2"
                  data-testid="ModalAddEditInstrument-TypeRadioToolLabel"
                >
                  Оснастка</label
                >
                <input
                  id="r2"
                  type="radio"
                  value="2"
                  v-model="state.instance_type"
                  data-testid="ModalAddEditInstrument-TypeRadioToolInput"
                />
              </p>
              <p
                class="p_radio"
                data-testid="ModalAddEditInstrument-TypeRadioMeasurement"
              >
                <label
                  for="r3"
                  data-testid="ModalAddEditInstrument-TypeRadioMeasurementLabel"
                >
                  Мерительный инструмент</label
                >
                <input
                  id="r3"
                  type="radio"
                  value="3"
                  v-model="state.instance_type"
                  data-testid="ModalAddEditInstrument-TypeRadioMeasurementInput"
                />
              </p>
            </div>
          </div>
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalAddEditInstrument-TypeButtons"
          >
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
              data-testid="ModalAddEditInstrument-TypeSaveButton"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
              data-testid="ModalAddEditInstrument-TypeUpdateButton"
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
              data-testid="ModalAddEditInstrument-TypeCancelButton"
            >
              Отменить
            </button>
          </div>
        </div>
        <p
          v-if="props.parametrs.parent"
          data-testid="ModalAddEditInstrument-ParentType"
        >
          <span
            style="font-weight: bold"
            data-testid="ModalAddEditInstrument-ParentTypeLabel"
            >Тип: </span
          ><span npo-copy data-testid="ModalAddEditInstrument-ParentTypeName">{{
            props.parametrs.parent_type
          }}</span>
        </p>
        <div
          v-if="props.parametrs.instrument == 'PODTYPE'"
          data-testid="ModalAddEditInstrument-SubtypeSection"
        >
          <h3 data-testid="ModalAddEditInstrument-SubtypeTitle">
            {{ state.titleapp }} подтипа инструмента или оснастки
          </h3>
          <div
            class="block"
            data-testid="ModalAddEditInstrument-SubtypeNameBlock"
          >
            <p
              class="p_modal_name"
              data-testid="ModalAddEditInstrument-SubtypeNameLabel"
            >
              <span data-testid="ModalAddEditInstrument-SubtypeNameSpan"
                >Наименование:
              </span>
              <input
                type="text"
                v-model.trim="state.inputs"
                data-testid="ModalAddEditInstrument-SubtypeNameInput"
              />
            </p>
          </div>

          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalAddEditInstrument-SubtypeButtons"
          >
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
              data-testid="ModalAddEditInstrument-SubtypeSaveButton"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
              data-testid="ModalAddEditInstrument-SubtypeUpdateButton"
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
              data-testid="ModalAddEditInstrument-SubtypeCancelButton"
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
 * /instrosn 7. База инструмента и оснастки (типы и подтипы)
 * [DiscoveryConditions]:
 * Кликнул на "Создать"
 */

import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalAddEditInstrumentProps } from '@/components/Instrument/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalAddEditInstrumentProps>(), {});
const authStore = useAuthStore();
const state = reactive({
  titleapp: 'Добавление',
  inputs: '',
  instance_type: 1,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const create = () => {
  if (state.inputs.length < 3) return 0;
  emits('unmount', {
    type: props.parametrs.instrument,
    action: 'create',
    name: state.inputs,
    instance_type: state.instance_type
  });
  destroyModalF();
};

const update = () => {
  if (state.inputs.length < 3) return 0;
  emits('unmount', {
    type: props.parametrs.instrument,
    action: 'edit',
    name: state.inputs,
    instance_type: state.instance_type
  });
  destroyModalF();
};

onMounted(() => {
  if (props.parametrs.type != 'create') state.titleapp = 'Редактирование';
  if (props.parametrs.type == 'edit') {
    state.inputs = props.parametrs.data.name;
    state.instance_type = props.parametrs.data.instance_type;
  }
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
