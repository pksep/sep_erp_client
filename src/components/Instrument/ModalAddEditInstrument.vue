<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div v-if="props.parametrs.instrument === 'TYPE'">
          <h3>{{ state.titleapp }} типа инструмента или оснастки</h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="state.inputs" />
            </p>
            <div class="block_radio">
              <p class="p_radio">
                <label for="r1"> Инструмент</label>
                <input
                  id="r1"
                  type="radio"
                  value="1"
                  v-model="state.instance_type"
                />
              </p>
              <p class="p_radio">
                <label for="r2"> Оснастка</label>
                <input
                  id="r2"
                  type="radio"
                  value="2"
                  v-model="state.instance_type"
                />
              </p>
              <p class="p_radio">
                <label for="r3"> Мерительный инструмент</label>
                <input
                  id="r3"
                  type="radio"
                  value="3"
                  v-model="state.instance_type"
                />
              </p>
            </div>
          </div>
          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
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
            >
              Отменить
            </button>
          </div>
        </div>
        <p v-if="props.parametrs.parent" class="name_parg">
          <span style="font-weight: bold">Тип: </span
          ><span>{{ props.parametrs.parent.name }}</span>
        </p>
        <div v-if="props.parametrs.instrument == 'PODTYPE'">
          <h3>{{ state.titleapp }} подтипа инструмента или оснастки</h3>
          <div class="block">
            <p class="p_modal_name">
              <span>Наименование: </span>
              <input type="text" v-model.trim="state.inputs" />
            </p>
          </div>

          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'create'"
              @click="create"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              v-if="props.parametrs.type == 'edit'"
              @click="update"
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
