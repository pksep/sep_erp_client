<template>
  <YSelectList
    class="filter-by-attachment"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isFilterByAttachmentOpened"
    @change="val => (state.isFilterByAttachmentOpened = val)"
  >
    <template #header>
      <p v-if="props.label" data-testid="FilterByAttachment-Header-Label">
        {{ props.label }}
      </p>

      <YButton
        data-testid="FilterByAttachment-Button-Choose"
        size="little"
        type="primary"
        @click="() => (state.showDialog = true)"
      >
        Выбрать поставки
      </YButton>

      <YButton
        data-testid="FilterByAttachment-Button-Clear"
        size="little"
        type="outline"
        :disabled="!hasSelectedItems"
        @click.stop="removeAllItems"
      >
        Сбросить
      </YButton>

      <YIcon
        v-if="state.isFilterByAttachmentOpened"
        class="parent-filter__close-icon"
        data-testid="FilterByAttachment-Icon-Up"
        name="chevron-up"
      />

      <YIcon
        v-else
        class="parent-filter__close-icon"
        data-testid="FilterByAttachment-Icon-Down"
        name="chevron-down"
      />

      <ModalAttachmentCompanyEntity
        :list="state.obj"
        :open="state.showDialog"
        @unmount-close="state.showDialog = false"
        @unmount-select="setAttachment"
      />
    </template>

    <template #options>
      <YTableSimple
        v-if="hasSelectedItems"
        class="parent-filter__table"
        data-testid="FilterByAttachment-Table"
      >
        <template #head>
          <YHeadTableRowNew>
            <YTableTh data-testid="FilterByAttachment-Table-Head-Name">
              Наименование
            </YTableTh>

            <YTableTh
              class="parent-filter__th-remove"
              data-testid="FilterByAttachment-Table-Head-Remove"
            />
          </YHeadTableRowNew>
        </template>

        <template #body>
          <template
            v-for="attachment in state.attachmentDialogElements"
            :key="attachment.is"
          >
            <YTableRowNew
              v-if="state.obj[attachment.is].length"
              data-testid="FilterByAttachment-Table-Row-Category"
            >
              <YTableTd class="parent-filter__sub-header" colspan="2">
                {{ attachment.title }}
              </YTableTd>
            </YTableRowNew>

            <YTableRowNew
              v-for="(item, i) in state.obj[attachment.is]"
              :key="item.id"
              data-testid="FilterByAttachment-Table-Row-Item"
            >
              <YTableTd class="parent-filter__td">
                {{ item.name }}
              </YTableTd>

              <YTableTd class="parent-filter__td">
                <YButton
                  class="remove-button"
                  data-testid="FilterByAttachment-Table-Button-Remove"
                  size="little"
                  type="ghost"
                  @click="deleteAttachment(i, attachment.is)"
                >
                  <YIcon height="24" name="delete-small" width="24" />
                </YButton>
              </YTableTd>
            </YTableRowNew>
          </template>
        </template>
      </YTableSimple>

      <span
        v-else
        class="parent-filter__description"
        data-testid="FilterByAttachment-Empty"
      >
        <span class="red">*</span>
        Ничего не выбрано. Нажмите «Выбрать объект», чтобы добавить.
      </span>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { defineAsyncComponent, reactive } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import ModalAttachmentCompanyEntity from '@/components/Company/ModalAttachmentCompanyEntity.vue';
import { computed } from 'vue';

const hasSelectedItems = computed(() => {
  return Object.values(state.obj).some(arr => arr.length > 0);
});

const emits = defineEmits(['unmount']);

const state = reactive({
  showDialog: false,
  showAttachmentModal: false,
  typeRecource: null as RecourcesEntityEnum | null,
  obj: {
    [RecourcesEntityEnum.material]: [],
    [RecourcesEntityEnum.equipment]: [],
    [RecourcesEntityEnum.instrument]: [],
    [RecourcesEntityEnum.inventary]: []
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: RecourcesEntityEnum.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: RecourcesEntityEnum.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: RecourcesEntityEnum.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: RecourcesEntityEnum.inventary
    }
  ],
  isFilterByAttachmentOpened: false
});

const removeAllItems = (): void => {
  state.obj = {
    [RecourcesEntityEnum.material]: [],
    [RecourcesEntityEnum.equipment]: [],
    [RecourcesEntityEnum.instrument]: [],
    [RecourcesEntityEnum.inventary]: []
  };

  emits('unmount', state.obj);
};

const setAttachment = (res: any): void => {
  state.obj = res;
  emits('unmount', state.obj);
  state.showDialog = false;
};

const deleteAttachment = (index: number, is: RecourcesEntityEnum) => {
  state.obj[is] = state.obj[is].filter((_, i) => i !== index);
  emits('unmount', state.obj);
};

const props = withDefaults(defineProps<IFilterProps>(), {});
</script>

<style scoped>
.filter-by-attachment {
  width: inherit;
}

.filter-by-attachment :deep(.select-list-yui-kit__current) {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
  padding: 6px 5px;
}

.filter-by-attachment :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom: 0;
}

.parent-filter__close-icon {
  margin-left: auto;
  font-size: 16px;
}

.filter-by-attachment :deep(.select-list-yui-kit__list) {
  border-top: 0;
  border-radius: 0 0 10px 10px;
  margin-top: -1px;
  padding: 5px;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;
}

.parent-filter__description .red {
  color: var(--error-color);
}

.parent-filter__table {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 5px;
  --border-radius: 10px;
  font-size: 12px;
}

.parent-filter__th-remove {
  width: 30px;
}

.parent-filter__sub-header {
  --td-vertical-padding: 2.5px;
  font-size: 12px;
  color: var(--primary-color);
  font-weight: bold;
  text-align: center;
}

.parent-filter__td {
  overflow: hidden;
  overflow-wrap: break-word;
}

.remove-button {
  padding: 1px;
  margin-left: -7px;
}

.remove-button :deep(.icon-yui-kit) {
  color: var(--color, var(--error-color));
}
</style>
