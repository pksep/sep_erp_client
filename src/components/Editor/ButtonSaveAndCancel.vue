<template>
  <div class="editor-buttons">
    <div class="editor-button__center">
      <YButton @click="exit" type="outline" size="medium"> Отменить </YButton>
      <YButton @click="save" size="medium"> Сохранить </YButton>
    </div>
    <div
      class="editor-button__right"
      v-if="props.action === ActionsEnum.update"
    >
      <YButton @click="openBan" size="medium">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
      <YButton @click="createCopy" size="medium">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать копированием
      </YButton>
    </div>
  </div>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="props.name"
    @ban="banned"
    @cancel="val => (state.banDialogOpen = val)"
  />
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { computed, reactive } from 'vue';
import { useNavigationStore } from '@/stores/navigation';
import { ActionsEnum } from '@/layouts/enums/enums';
import type { IButtonSaveAndCancelProps } from './interfaces/interfaces';
import { useBanDetal } from '@/extensions/use-ban-detal';
import BanDialog from '@/UI/BanDialog';

const props = defineProps<IButtonSaveAndCancelProps>();

const state = reactive({
  banDialogOpen: false
});

const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();
const id = computed(() => +route.params.id);

const emits = defineEmits(['save']);

const exit = (): void => {
  router.push(props.exitPath);
  navigationStore.delitPathNavigate(route.path);
};

const openBan = (): void => {
  state.banDialogOpen = true;
};

const banned = () => {
  useBanDetal(props.type, id.value);
  state.banDialogOpen = false;
  exit();
};

const createCopy = () =>
  router.push({ path: `/${props.type}/edit/true/${id.value}` });

const save = () => emits('save');
</script>

<style>
.editor-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  padding-right: 25px;
  align-content: center;
  height: 80px;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  position: fixed;
  bottom: 20px;
  left: 250px;
  right: 24px;
  z-index: 2;
  border-radius: 10px;
}

.editor-button__center {
  display: grid;
  gap: 15px;
  grid-auto-flow: column;
  grid-column-start: 2;
  justify-self: center;
}

.editor-button__right {
  display: grid;
  grid-auto-flow: column;
  grid-column-start: 3;
  gap: 18px;
  justify-self: end;
}
</style>
