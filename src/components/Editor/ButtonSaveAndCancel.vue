<template>
  <div
    id="buttons"
    :class="[
      `editor-buttons`,
      props.class,
      state.isCollapsed ? 'editor-buttons__large' : ''
    ]"
    :data-testid="props.dataTestid"
  >
    <template v-if="!$slots['default']">
      <div
        class="editor-button__center"
        :data-testid="`${props.dataTestid}-ButtonsCenter`"
      >
        <YButton
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsCenter-Cancel`"
          @click="exit"
          data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"
        >
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="savePermission"
          size="medium"
          :data-testid="`${props.dataTestid}-ButtonsCenter-Save`"
          @click="save"
          data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"
        >
          Сохранить
        </YButton>
      </div>
      <div
        v-if="
          props.type === ActionEntityTypes.shipment ||
          props.type === ActionEntityTypes.rack
        "
        class="editor-button__right"
        :data-testid="`${props.dataTestid}-ButtonsRight`"
      >
        <YButton
          v-if="props.action === ActionsEnum.update"
          class="editor-buttons__button"
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsRight-Print`"
          @click="emits('print')"
          data-tour-id="ButtonSaveAndCancel-Button-Pechat-3"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
        <YButton
          v-if="props.action === ActionsEnum.update"
          v-permission-disabled="archivePermission"
          class="editor-buttons__button"
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsRight-Archive`"
          @click="openBan"
          data-tour-id="ButtonSaveAndCancel-Button-Arhiv-4"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
        <YButton
          v-if="
            props.action === ActionsEnum.update &&
            props.type === ActionEntityTypes.shipment
          "
          v-permission-disabled="createPermission"
          class="editor-buttons__button"
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsRight-AddNewIzd`"
          @click="addOrderInProduct"
          data-tour-id="ButtonSaveAndCancel-Button-DobavitNovoeIzdelieKZakazu-5"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus16" width="16" />
          </template>
          Добавить новое изделие к заказу
        </YButton>
      </div>
      <div
        v-if="
          props.action === ActionsEnum.update &&
          props.type !== ActionEntityTypes.shipment &&
          props.type !== ActionEntityTypes.rack
        "
        class="editor-button__right"
        :data-testid="`${props.dataTestid}-ButtonsRight`"
      >
        <YButton
          v-permission-disabled="archivePermission"
          class="editor-buttons__button"
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsRight-Archive`"
          @click="openBan"
          data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
        <YButton
          v-permission-disabled="createPermission"
          class="editor-buttons__button"
          size="medium"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonsRight-CreateCopy`"
          @click="createCopy"
          data-tour-id="ButtonSaveAndCancel-Button-SozdatKopirovaniem-7"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus16" width="16" />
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
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useGlobalStore } from '@/stores/global';
import type { IPermissionRequirement } from '@/stores/interfaces/permissions/interface';

const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();
const router = useRouter();
const route = useRoute();
const id = ref(+route.params.id);

const emits = defineEmits(['save', 'print']);

const props = withDefaults(defineProps<IButtonSaveAndCancelProps>(), {
  dataTestid: 'ButtonSaveAndCancel'
});

const permissionResourceByEntity: Partial<Record<ActionEntityTypes, string>> = {
  [ActionEntityTypes.product]: 'catalog.products',
  [ActionEntityTypes.cbed]: 'catalog.cbeds',
  [ActionEntityTypes.detal]: 'catalog.detals',
  [ActionEntityTypes.material]: 'catalog.materials',
  [ActionEntityTypes.instrument]: 'catalog.tools',
  [ActionEntityTypes.equipment]: 'catalog.equipment',
  [ActionEntityTypes.inventary]: 'catalog.inventory',
  [ActionEntityTypes.shipment]: 'shipping.tasks',
  [ActionEntityTypes.rack]: 'warehouse.racks'
};

const permissionResource = computed(() =>
  props.type ? permissionResourceByEntity[props.type] : undefined
);

const buildPermission = (
  action: IPermissionRequirement['action']
): IPermissionRequirement | undefined =>
  permissionResource.value
    ? { resource: permissionResource.value, action }
    : undefined;

const savePermission = computed<IPermissionRequirement | undefined>(() => {
  if (props.action === ActionsEnum.update) return buildPermission('update');
  if (
    props.action === ActionsEnum.create ||
    props.action === ActionsEnum.copy
  ) {
    return buildPermission('create');
  }

  return undefined;
});

const createPermission = computed(() => buildPermission('create'));
const archivePermission = computed(() => buildPermission('archive'));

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
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  position: fixed;
  bottom: 20px;
  left: 240px;
  right: 24px;
  width: calc(100vw - 270px);
  z-index: 2;
  border-radius: 10px;
  transition: all 0.3s ease;
  border: 0.5px solid var(--border-table);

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

:is([data-theme='dark'], .theme-dark) .editor-buttons {
}
</style>
