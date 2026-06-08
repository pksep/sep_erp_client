<template>
  <section class="editor_aliases">
    <h3 class="editor__description-headings">Наименование / Алиасы</h3>

    <YTableSimple
      class="table-yui-kit editor_aliases__table"
      data-testid="CreatorMaterial-Layout-Right-Aliases-Table"
    >
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored">Наименование</th>
          <th class="table-yui-kit__th colored">По умолчанию</th>
          <th class="table-yui-kit__th colored"></th>
        </tr>
      </thead>

      <tbody class="table-yui-kit__tbody">
        <tr
          v-for="materialAlias in aliases"
          :key="materialAlias.id"
          class="table-yui-kit__tr"
        >
          <td class="table-yui-kit__td">
            <YInput
              v-model="materialAlias.alias"
              class="editor_aliases__input"
              placeholder="Введите наименование"
            />
          </td>
          <td class="table-yui-kit__td text-center">
            <div class="center">
              <YRadio
                v-model="defaultMaterialAliasId"
                name="material-alias-default"
                :value="materialAlias.id"
              />
            </div>
          </td>
          <td class="table-yui-kit__td">
            <div class="center">
              <YButton
                class="editor_aliases__delete"
                size="small"
                type="ghost"
                :class="{
                  editor_aliases__delete_active: !materialAlias.default
                }"
                :disabled="materialAlias.default"
                @click.stop="handleOpenDeleteModal(materialAlias)"
              >
                <YIcon height="24" name="delete-small" width="24" />
              </YButton>
            </div>
          </td>
        </tr>

        <tr class="table-yui-kit__tr editor_aliases__row_add">
          <td class="table-yui-kit__td editor_aliases__td_add" colspan="3">
            <div class="editor_aliases__wrapper">
              <YButton
                class="editor_aliases__button_add"
                data-testid="CreatorMaterial-Layout-Right-Aliases-YButton-AddAlias"
                size="small"
                type="ghost"
                @click="addMaterialAlias"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>
                Добавить
              </YButton>
            </div>
          </td>
        </tr>
      </tbody>
    </YTableSimple>

    <ModalConfirm
      cancel-label="Нет"
      confirm-label="Да"
      data-testid="MaterialAliasesTable-DeleteConfirm"
      :open="isDeleteModalOpen"
      @unmount-close="handleCloseDeleteModal"
      @unmount-confirm="handleConfirmDeleteModal"
    >
      <template #title>Удаление</template>

      <template #default>
        Вы уверены, что хотите удалить {{ deleteMaterialAliasName }}?
      </template>
    </ModalConfirm>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import type { IMaterialAlias } from '@/api/interface/interface';
import { useMaterialStore } from '@/stores/material';

const props = defineProps<{
  aliases: IMaterialAlias[];
  materialId: number | null;
}>();

const materialStore = useMaterialStore();
const isDeleteModalOpen = ref(false);
const deleteMaterialAliasId = ref<number | null>(null);
const deleteMaterialId = ref<number | null>(null);
const deleteMaterialAliasName = ref('');

const defaultMaterialAliasId = computed<number | null>({
  get: () =>
    props.aliases.find(materialAlias => materialAlias.default)?.id ?? null,
  set: value => {
    if (!value) return;

    materialStore.setMaterialAliases(
      props.aliases.map(materialAlias => ({
        ...materialAlias,
        default: materialAlias.id === value
      }))
    );
  }
});

watch(
  () => [props.materialId, props.aliases.length, defaultMaterialAliasId.value],
  () => {
    if (props.materialId) return;

    if (!props.aliases.length) {
      materialStore.setMaterialAliases([
        {
          id: -Date.now(),
          material_id: 0,
          alias: '',
          default: true
        }
      ]);
      return;
    }

    if (!defaultMaterialAliasId.value) {
      materialStore.setMaterialAliases(
        props.aliases.map((materialAlias, index) => ({
          ...materialAlias,
          default: index === 0
        }))
      );
    }
  },
  {
    immediate: true
  }
);

const addMaterialAlias = () => {
  materialStore.setMaterialAliases([
    ...props.aliases,
    {
      id: -Date.now(),
      material_id: props.materialId || 0,
      alias: '',
      default: false
    }
  ]);
};

const handleOpenDeleteModal = (materialAlias: IMaterialAlias) => {
  if (materialAlias.default) return;

  if (materialAlias.id < 0) {
    materialStore.removeMaterialAlias(
      materialAlias.id,
      materialAlias.material_id
    );
    return;
  }

  deleteMaterialAliasId.value = materialAlias.id;
  deleteMaterialId.value = materialAlias.material_id;
  deleteMaterialAliasName.value = materialAlias.alias;
  isDeleteModalOpen.value = true;
};

const handleCloseDeleteModal = () => {
  isDeleteModalOpen.value = false;
  deleteMaterialAliasId.value = null;
  deleteMaterialId.value = null;
  deleteMaterialAliasName.value = '';
};

const handleConfirmDeleteModal = async () => {
  if (!deleteMaterialAliasId.value) {
    handleCloseDeleteModal();
    return;
  }

  await materialStore.removeMaterialAlias(
    deleteMaterialAliasId.value,
    deleteMaterialId.value || 0
  );

  handleCloseDeleteModal();
};
</script>

<style scoped>
.editor_aliases {
  display: grid;
  align-content: start;
  gap: 10px;
  padding: 20px;
  background: var(--white);
}

.table-yui-kit__th:nth-child(1) {
  width: 320px;
}

.table-yui-kit__th:nth-child(2) {
  width: 100px;
}

.table-yui-kit__th:nth-child(3) {
  width: 50px;
}

.editor__description-headings {
  margin: 0;
  font-size: 18px;
}

.editor_aliases__table {
  overflow: hidden;

  & .table-yui-kit__th {
    height: 58px !important;
  }

  & .table-yui-kit__tr {
    height: 40px !important;
  }

  & .table-yui-kit__td {
    height: 40px;
    padding: 3px 8px;
    overflow: visible;
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

.editor_aliases__delete {
  padding: 0 4px !important;
  min-height: 24px;
  background-color: transparent !important;

  & .icon-yui-kit {
    color: var(--error-dark-color);
  }

  &.disabled-yui-kit {
    &:hover .icon-yui-kit,
    & .icon-yui-kit {
      color: var(--border-color);
    }
  }
}

.editor_aliases__delete_active {
  --color: var(--error-color);
}

.editor_aliases__input {
  width: 100%;
}

:deep(fieldset.editor_aliases__input) {
  height: 32px;
  --background: var(--background-light-color);
}

:deep(fieldset.editor_aliases__input)::before {
  border: 1px solid transparent;
  border-radius: 5px;
}

:deep(fieldset.editor_aliases__input:hover)::before {
  border: 1px solid #77a6ff;
}

:deep(fieldset.editor_aliases__input.pressed)::before {
  border: 1px solid #77a6ff;
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

.editor_aliases__row_add {
  background: transparent !important;
}

.editor_aliases__td_add {
  padding: 0px 10px !important;
}

.editor_aliases__wrapper {
  display: flex;
  justify-content: center;
}

.editor_aliases__button_add {
  margin: 0px;
}

.center {
  display: flex;
  justify-content: center;
}

.text-center {
  text-align: center;
}
</style>
