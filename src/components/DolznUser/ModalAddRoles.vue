<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>{{ state.titleapp }} должности</h3>
        <p class="right-menu-p">
          <span>Наименование: </span
          ><input
            type="text"
            v-model.trim="state.nputs"
            placeholder="Пример: Слесарь"
          />
        </p>
        <p class="right-menu-p">
          <span>Сокращение (EN): </span
          ><input
            type="text"
            v-model.trim="state.inputs_short"
            placeholder="Пример: (SLESAR)"
          />
        </p>
        <div class="container__out-btn-control" v-if="state.hasAcess">
          <div class="btn-control out-btn-control">
            <button class="btn-status btn-black" @click="addEditRole">
              Сохранить
            </button>
            <button class="btn-status" @click="destroyModalF">Отменить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * /dolznuser
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth.ts';

const authStore = useAuthStore();
const emits = defineEmits(['unmount']);
const props = defineProps(['parametrs']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  inputs: '',
  inputs_short: '',
  titleapp: 'Добавление',
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'positionEmployees',
      true
    )
  )
});

const addEditRole = () => {
  if (state.inputs.length > 3 && state.inputs_short.length > 1) {
    if (props.parametrs.type == 'create') {
      emits('unmount', {
        type: 'create',
        dolzn: state.inputs,
        short_dolzn: state.inputs_short.toUpperCase()
      });
    } else if (props.parametrs.type == 'edit') {
      emits('unmount', {
        type: 'edit',
        id: props.parametrs.id,
        dolzn: state.inputs,
        short_dolzn: state.inputs_short.toUpperCase()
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

onMounted(() => {
  if (props.parametrs.type == 'create') return 0;

  state.titleapp = 'Редактирование';
  state.inputs = props.parametrs.description;
  state.inputs_short = props.parametrs.value;
});
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}
</style>
