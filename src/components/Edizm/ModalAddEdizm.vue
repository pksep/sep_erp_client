<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEdizm-Overlay-Left"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalAddEdizm-Overlay-Right">
      <div :style="hiddens">
        <h3 data-testid="ModalAddEdizm-Title">
          {{ state.titleapp }} единицы измерения
        </h3>
        <select
          class="select-small"
          v-model="state.selecter"
          v-if="props.parametrs.type == 'create'"
          data-testid="ModalAddEdizm-TypeSelect"
        >
          <option>Выберите тип ЕИ</option>
          <option
            v-for="typeE of props.parametrs.typeE"
            :key="typeE"
            :value="typeE.id"
          >
            {{ typeE.name }}
          </option>
        </select>
        <p class="right-menu-p">
          <span>Ктаркая запись: </span
          ><input
            type="text"
            v-model.trim="state.inputs_short"
            data-testid="ModalAddEdizm-ShortNameInput"
          />
        </p>
        <p class="right-menu-p">
          <span>Полная запись : </span
          ><input
            type="text"
            v-model.trim="state.inputs"
            data-testid="ModalAddEdizm-FullNameInput"
          />
        </p>
        <div class="container__out-btn-control" v-if="state.hasAcess">
          <div class="btn-control out-btn-control">
            <button
              class="btn-status btn-black"
              @click="addEditEdizm"
              data-testid="ModalAddEdizm-SaveButton"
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
              data-testid="ModalAddEdizm-CancelButton"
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
 * /edizm
 * [DiscoveryConditions]:
 * Кликнул на 'Создать'
 */

import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalAddEdizmProps } from '@/components/Edizm/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddEdizmProps>(), {});
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  inputs: '',
  inputs_short: '',
  titleapp: 'Добавление',
  selecter: 'Выберите тип ЕИ',
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything')
  )
});

const addEditEdizm = () => {
  if (typeof state.selecter != 'number' && props.parametrs.type == 'create')
    return 0;

  if (state.inputs.length > 1 && state.inputs_short != '') {
    if (props.parametrs.type == 'create') {
      emits('unmount', {
        type: 'create',
        name: state.inputs,
        short_name: state.inputs_short,
        typeEdizmId: state.selecter
      });
    } else if (props.parametrs.type == 'edit') {
      emits('unmount', {
        type: 'edit',
        id: props.parametrs.obj.id,
        name: state.inputs,
        short_name: state.inputs_short
      });
    }
    destroyModalF();
  } else {
    emits('unmount', {
      type: 'error',
      message: 'Слишком короткое наименование'
    });
  }
};

onMounted(async () => {
  if (props.parametrs.type != 'create') {
    state.titleapp = 'Редактирование';
    state.inputs_short = props.parametrs.obj.short_name;
    state.inputs = props.parametrs.obj.name;
  }
});
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
</style>
