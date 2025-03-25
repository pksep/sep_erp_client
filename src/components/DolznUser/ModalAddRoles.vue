<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddRoles-RightMenuModal-Destroy"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddRoles-RightMenuModal-DestroyRight"
    >
      <div :style="hiddens" data-testid="ModalAddRoles-RightMenuModal-Hiddens">
        <h3 data-testid="ModalAddRoles-RightMenuModal-Headings">
          {{ state.titleapp }} должности
        </h3>
        <p class="right-menu-p" data-testid="ModalAddRoles-RightMenuModal-Name">
          <span data-testid="ModalAddRoles-RightMenuModal-NameSpan"
            >Наименование: </span
          ><input
            type="text"
            @blur="checkNameExistingHandle"
            v-model.trim="state.objectName"
            placeholder="Пример: Слесарь"
            data-testid="ModalAddRoles-RoleNameInput"
          />
        </p>
        <p
          class="right-menu-p right-menu-p__description"
          data-testid="ModalAddRoles-RightMenuModal-Description"
        >
          <span data-testid="ModalAddRoles-RightMenuModal-DescriptionRole"
            >Описание роли: </span
          ><textarea
            v-model.trim="state.description"
            data-testid="ModalAddRoles-RoleDescriptionTextarea"
          ></textarea>
        </p>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalAddRoles-RightMenuModal-BtnControl"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddRoles-RightMenuModal-BtnControlOut"
          >
            <button
              class="btn-status btn-black"
              @click="addEditRole"
              data-testid="ModalAddRoles-SaveButton"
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
              data-testid="ModalAddRoles-CancelButton"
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
 * /dolznuser
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalAddRolesProps } from '@/components/DolznUser/interfaces/interfaces';
import { sha256 } from 'js-sha256';
import { useRolesStore } from '@/stores/roles';
import { showMessage } from '@/utils';

const authStore = useAuthStore();
const roleStore = useRolesStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddRolesProps>(), {});
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  objectName: '',
  description: '',
  titleapp: 'Добавление',
  hashObjet: {},
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'positionEmployees',
      true
    )
  )
});

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.objectName);
  let roleThisSameNameId;

  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    roleThisSameNameId = state.hashObjet[hash];
  } else {
    roleThisSameNameId = await roleStore.checkNameExisting({
      name: state.objectName
    });
    state.hashObjet[hash] = roleThisSameNameId;
  }

  if (
    (props.parametrs?.id !== roleThisSameNameId || !props.parametrs?.id) &&
    roleThisSameNameId
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
};

const addEditRole = async () => {
  if (state.objectName.length > 3 && state.description.length < 1000) {
    const result = await checkNameExistingHandle();

    if (result) {
      if (props.parametrs.type == 'create') {
        emits('unmount', {
          type: 'create',
          dolzn: state.objectName,
          description: state.description
        });
      } else if (props.parametrs.type == 'edit') {
        emits('unmount', {
          type: 'edit',
          id: props.parametrs.id,
          dolzn: state.objectName,
          description: state.description
        });
      }
      destroyModalF();
    }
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
  state.objectName = props.parametrs.name;
  state.description = props.parametrs.description;
});
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}

.right-menu-p__description {
  position: relative;
  display: flex;
  align-items: flex-start;
  flex-direction: column;
}

.right-menu-p__description > textarea {
  width: 95%;
  resize: none;
}
</style>
