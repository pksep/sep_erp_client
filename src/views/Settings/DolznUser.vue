<template>
  <BasePage class="dolzn-user">
    <template #title> Должности сотрудников </template>

    <template #default>
      <div class="dolzn-user__column">
        <TableDolzn
          ref="tableRef"
          :choosed-role
          class="dolzn-user__table"
          :roles="allRoles"
          @unmount-choose="handleChoose"
        />

        <div class="dolzn-user__buttons">
          <YButton
            :disabled="!hasAcess"
            class="dolzn-user__button"
            @click="handleCreate"
          >
            <template #left-icon>
              <YIcon name="plus16" :width="16" :height="16" />
            </template>

            <template #default>Добавить</template>
          </YButton>

          <YButton
            :disabled="!isCanChange"
            class="dolzn-user__button"
            @click="handleEdit"
          >
            <template #left-icon>
              <YIcon name="editing" :width="16" :height="16" />
            </template>

            <template #default>Редактировать</template>
          </YButton>

          <YButton
            :disabled="!isCanChange"
            class="dolzn-user__button"
            @click="handleDelete"
          >
            <template #left-icon>
              <YIcon name="archive" :width="16" :height="16" />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>
      </div>

      <ModalRoles
        v-if="isShowModal"
        :parametrs
        @unmount-cancel="hideModal"
        @unmount-action="handleAction"
      />

      <ModalConfirm
        v-if="isShowConfirm"
        @unmount-close="hideModal"
        @unmount-confirm="deleteRole"
      >
        <template #title>Архив</template>

        Вы уверены, что хотите перенести в архив “{{ choosedRole?.name }}”?
      </ModalConfirm>

      <Loader v-if="loader" data-testid="DolznUser-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage';
import TableDolzn from '@/components/DolznUser/TableDolzn.vue';
import useDolznUser from '@/extensions/dolzn-user/use-dolzn-user';
import ModalRoles from '@/components/DolznUser/ModalRoles';
import { IRole } from '@/stores/interfaces/roles/interface';
import { IModalRoleActionDto } from '@/components/DolznUser/interfaces/interfaces';
import changeStyleProperties from '@/utils/changeStyleProperties';
import ModalConfirm from '@/UI/ModalConfirm';

const authStore = useAuthStore();
const {
  allRoles,
  choosedRole,
  createRole,
  updateRole,
  fetchRoles,
  deleteRole,
  handleChoose: composableHandleChoose
} = useDolznUser();

const isShowModal = ref<boolean>(false);
const isShowConfirm = ref<boolean>(false);
const loader = ref<boolean>(false);
const type = ref<'create' | 'edit'>('create');

const tableRef = useTemplateRef<InstanceType<typeof TableDolzn>>('tableRef');
tableRef.value;
const parametrs = computed<{
  type: 'create' | 'edit';
  role: IRole | null;
}>(() => ({
  type: type.value,
  role: choosedRole.value
}));

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'settings',
    'changeEverything',
    'positionEmployees',
    true
  )
);
const isCanChange = computed(() => hasAcess.value && choosedRole.value);

const hideModal = (): void => {
  isShowModal.value = false;
  isShowConfirm.value = false;
};

const showModalRoles = (): void => {
  isShowModal.value = true;
};

const showConfirm = (): void => {
  isShowConfirm.value = true;
};

const handleChoose = (role: IRole | null): void => {
  composableHandleChoose(role);
};

const handleCreate = (): void => {
  (type.value = 'create'), showModalRoles();
};

const handleDelete = (): void => {
  showConfirm();
};

const handleEdit = (): void => {
  type.value = 'edit';
  showModalRoles();
};

const handleAction = async (data: IModalRoleActionDto): Promise<void> => {
  loader.value = true;

  if (type.value === 'create') {
    await createRole({
      description: data.description,
      name: data.name
    });
  } else if (type.value === 'edit') {
    await updateRole(data.name, data.description);
  }

  loader.value = false;
};

const setHeight = (): void => {
  if (tableRef.value) {
    const height = document.documentElement.clientHeight;

    const tableHeight = height - 209 - 66;

    changeStyleProperties(
      {
        '--table-body-max-height': tableHeight + 'px'
      },
      tableRef.value.$el
    );
  }
};

onMounted(async () => {
  setHeight();
  window.addEventListener('resize', setHeight);
  loader.value = true;
  await fetchRoles();
  loader.value = false;
});

onUnmounted(() => {
  window.removeEventListener('resize', setHeight);
});
</script>

<style scoped>
.dolzn-user {
  --base-page-font-size: 16px;
}
.dolzn-user__column {
  display: flex;
  flex-direction: column;
  max-width: 770px;
  gap: 10px;
}
.dolzn-user__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dolzn-user__button {
  padding: 10.5px 13px;
}

.dolzn-user__table :deep(.table__table) {
  height: auto;
}
.dolzn-user__table :deep(.table__body) {
  height: auto;
  max-height: var(--table-body-max-height);
}
</style>
