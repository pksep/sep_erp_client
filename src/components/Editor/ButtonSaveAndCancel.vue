<template>
  <div
    :class="[
      `editor-buttons`,
      props.class,
      state.isCollapsed ? 'editor-buttons__large' : ''
    ]"
    :data-testid="props.dataTestid"
    id="buttons"
  >
    <template v-if="!$slots['default']">
      <div
        class="editor-button__center"
        :data-testid="`${props.dataTestid}-ButtonsCenter`"
      >
        <YButton
          @click="exit"
          type="outline"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsCenter-Cancel`"
        >
          Отменить
        </YButton>
        <YButton
          @click="save"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsCenter-Save`"
        >
          Сохранить
        </YButton>
      </div>
      <div
        class="editor-button__right"
        v-if="
          props.type === ActionEntityTypes.shipment ||
          props.type === ActionEntityTypes.rack
        "
        :data-testid="`${props.dataTestid}-ButtonsRight`"
      >
        <YButton
          v-if="props.action === ActionsEnum.update"
          type="outline"
          class="editor-buttons__button"
          @click="emits('print')"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsRight-Print`"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="printer" />
          </template>
          Печать
        </YButton>
        <YButton
          v-if="props.action === ActionsEnum.update"
          type="outline"
          class="editor-buttons__button"
          @click="openBan"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsRight-Archive`"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
        <YButton
          v-if="
            props.action === ActionsEnum.update &&
            props.type === ActionEntityTypes.shipment
          "
          type="outline"
          class="editor-buttons__button"
          @click="addOrderInProduct"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsRight-AddNewIzd`"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus16" />
          </template>
          Добавить новое изделие к заказу
        </YButton>
      </div>
      <div
        class="editor-button__right"
        v-if="
          props.action === ActionsEnum.update &&
          props.type !== ActionEntityTypes.shipment &&
          props.type !== ActionEntityTypes.rack
        "
        :data-testid="`${props.dataTestid}-ButtonsRight`"
      >
        <YButton
          type="outline"
          @click="openBan"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsRight-Archive`"
          class="editor-buttons__button"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
        <YButton
          type="outline"
          @click="createCopy"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsRight-CreateCopy`"
          class="editor-buttons__button"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus16" />
          </template>
          Создать копированием
        </YButton>
      </div>
    </template>
    <slot v-else />
  </div>
  <ModalConfirm
    v-if="state.banDialogOpen"
    :open="state.banDialogOpen"
    @unmount-close="() => (state.banDialogOpen = false)"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ props.name }}”?
      {{
        props.type !== ActionEntityTypes.shipment
          ? 'Все, связанные с этой сущностью, наборы будут деактивированы.'
          : ''
      }}
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { computed, reactive, ref } from 'vue';
import { useNavigationStore } from '@/stores/navigation';
import { ActionsEnum } from '@/layouts/enums/enums';
import type { IButtonSaveAndCancelProps } from './interfaces/interfaces';
import { useBanItem } from '@/extensions/use-ban-item';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useGlobalStore } from '@/stores/global';

const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();
const router = useRouter();
const route = useRoute();
const id = ref(+route.params.id);

const emits = defineEmits(['save', 'print']);

const props = withDefaults(defineProps<IButtonSaveAndCancelProps>(), {
  dataTestid: 'ButtonSaveAndCancel'
});

const state = reactive({
  banDialogOpen: false,
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

const exit = (): void => {
  router.push({ name: props.exitPath });
  navigationStore.delitPathNavigate(route.path);
};

const openBan = (): void => {
  state.banDialogOpen = true;
};

const banned = () => {
  useBanItem(props.type, id.value);
  state.banDialogOpen = false;
  exit();
};

const createCopy = async () => {
  await router.push({
    name: props.routeName,
    params: {
      copy: 'true',
      id: id.value
    }
  });
};

const addOrderInProduct = async () => {
  const id = +route.params.id;
  await router.push({ path: `/` });
  await router.push({
    name: 'issueshipment-add-order',
    params: {
      edit: 'false',
      parent: props.parentId || id,
      id: 0
    }
  });
};

const save = () => emits('save');

onBeforeRouteUpdate(to => {
  id.value = +to.params.id;
});
</script>

<style>
.editor-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  align-content: center;
  padding: 15px;
  height: 80px;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  position: fixed;
  bottom: 20px;
  left: 240px;
  right: 24px;
  width: calc(100vw - 270px);
  z-index: 2;
  border-radius: 10px;
  transition: all 0.3s;

  & > div {
    height: 50px;
  }
}

.editor-buttons__large {
  width: calc(100vw - 100px);
  left: 70px;
}

.editor-button__center {
  display: grid;
  gap: 20px;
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
button.editor-buttons__button.button-yui-kit {
  gap: 10px;
}

.editor-buttons__button svg {
  display: flex;
}
</style>
