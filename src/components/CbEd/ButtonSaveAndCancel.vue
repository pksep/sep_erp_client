<template>
  <div class="editor-buttons">
    <YButton @click="exit" type="outline" size="medium"> Отменить </YButton>
    <YButton @click="saveCbed" size="medium"> Сохранить </YButton>
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { useNavigationStore } from '@/stores/navigation';
import type { IButtonSaveAndCancelProps } from './interfaces/interfaces';

const props = defineProps<IButtonSaveAndCancelProps>();

const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();

const emits = defineEmits(['click']);

const exit = () => {
  router.push(props.path);
  navigationStore.delitPathNavigate(route.path);
};

const saveCbed = () => emits('click');
</script>

<style>
.editor-buttons {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  align-self: flex-end;
  width: 60vw;
  gap: 20px;
  height: 80px;
  background: var(--white);
  position: fixed;
}
</style>
