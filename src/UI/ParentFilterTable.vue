<template>
  <YTable
    class="parent-filter__table"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRow
        class="parent-filter-table__header-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="parent-filter-table__th parent-filter-table__header-designation"
          data-tour-id="ParentFilterTable-Designation"
          :data-testid="`${props.dataTestid}-Thead-Designation`"
          >{{ $tt('parentFilter.table.designation') }}
        </YTableTh>

        <YTableTh
          class="parent-filter-table__th parent-filter-table__header-name"
          data-tour-id="ParentFilterTable-Name"
          :data-testid="`${props.dataTestid}-Thead-Name`"
          >{{ $tt('parentFilter.table.name') }}</YTableTh
        >

        <YTableTh
          class="parent-filter-table__th parent-filter-table__header-remove"
          data-tour-id="ParentFilterTable-Remove"
          :data-testid="`${props.dataTestid}-Thead-Remove`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="[title, model] in state.tableItems" :key="title">
        <YTableRow
          v-if="model.entities.length > 0"
          :data-testid="`${props.dataTestid}-Tbody-TableRowTitleProduct`"
        >
          <YTableTd
            class="parent-filter-table__sub-header-title"
            colspan="3"
            :data-testid="`${props.dataTestid}-TableRow-TitleProduct`"
          >
            {{ $tt(title) }}
          </YTableTd>
        </YTableRow>
        <YTableRow
          v-for="item in model.entities"
          :key="item.id"
          :data-testid="`${props.dataTestid}-Tbody-TableRowProduct`"
        >
          <YTableTd
            :data-testid="`${props.dataTestid}-Tbody-DesignationProduct`"
          >
            {{ item?.designation }}
          </YTableTd>
          <YTableTd
            class="parent-filter__table-td__name"
            :data-testid="`${props.dataTestid}-Tbody-NameProduct`"
          >
            <TableNameCell
              :attention="item.attention"
              :discontinued="item.discontinued"
            >
              {{ item?.name }}
            </TableNameCell>
          </YTableTd>
          <YTableTd :data-testid="`${props.dataTestid}-Tbody-RemoveProduct`">
            <div class="parent-filter-table__wrapper">
              <IconButton
                :data-testid="`${props.dataTestid}-Remove-Button`"
                @click="deleteItem(item.id, item.type)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, watch } from 'vue';
import { useParentTableItems } from '@/UI/items/parent-filter';
import type {
  IParentTableItems,
  EntriesEntityType,
  IParentFilterTableEmits
} from './interfaces/parent-filter';
import { EntityTypes } from '@pksep/zod-shared';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import IconButton from '@/UI/Button/IconButton.vue';

const props = withDefaults(defineProps<IParentTableItems>(), {
  dataTestid: 'ParentFilter-Table',
  multiple: false
});

const emits = defineEmits<IParentFilterTableEmits>();

const state = reactive({
  tableItems: new Map()
});

const updateTableItems = (items: EntriesEntityType[]): void => {
  if (!items?.length) {
    state.tableItems.clear();
    return;
  }
  state.tableItems = useParentTableItems({
    entities: items
  });
};

watch(
  () => props.items,
  item => updateTableItems(item),
  { deep: true }
);

const deleteItem = (id: number, type: EntityTypes): void => {
  let items = [];
  state.tableItems.forEach(item => {
    if (item.entities) {
      if (props.multiple) {
        item.entities = item.entities.filter(
          entity => entity.id !== id || entity.type !== type
        );
        items = [...items, ...item.entities];
      } else {
        item.entities = item.entities.filter(entity => entity.id !== id);
        items = item.entities;
      }
    }
  });
  if (!items.length) {
    state.tableItems.clear();
  }

  emits('unmount-remove', items);
};

onMounted(() => updateTableItems(props.items));

onUnmounted(() => {
  state.tableItems.clear();
});
</script>

<style scoped>
.parent-filter__table {
  width: 100%;
  --border-radius: 10px;
  font-size: 12px;

  & th.parent-filter-table__header-designation {
    width: 110px;
  }

  & th.parent-filter-table__header-remove {
    width: 30px;
  }

  & .parent-filter-table__header-name {
    width: Min(240px, 100%);
  }

  & td.table-td.parent-filter__table-td__name {
    & .parent-filter__table-td__name-attention {
      &:deep(svg.icon-yui-kit) {
        width: inherit;
        height: inherit;
      }
    }
  }
  & td {
    overflow: hidden;
    overflow-wrap: break-word;
  }

  & :deep(tbody.simple-table-yui-kit__body:has(tr.table-row:last-child)) {
    & .table-row > * {
      border-bottom: 0;
    }
  }
}

td.parent-filter-table__sub-header-title {
  height: 30px;
  --td-font-size: 16px;
  color: var(--text-brand);
  font-weight: bold;
  text-align: center;
}

button.button-yui-kit.remove-button {
  padding: 1px;
  margin-left: -2px;

  & .icon-yui-kit {
    color: var(--color, var(--status-error));
  }
}

.parent-filter-table__wrapper {
  display: flex;
  justify-content: center;
}

.parent-filter-table__th {
  height: 40px;
}
</style>
