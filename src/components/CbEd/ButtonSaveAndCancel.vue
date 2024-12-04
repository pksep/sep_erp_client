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

const emits = defineEmits(['save']);

const exit = () => {
  router.push(props.exitPath);
  navigationStore.delitPathNavigate(route.path);
};

const saveCbed = () => emits('save');
</script>

<style>
.editor-buttons {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  align-self: end;
  width: 85vw;
  gap: 20px;
  height: 80px;
  background: var(--white);
  box-shadow: 0px 0px 22px 0px #00000012;
}
</style>
