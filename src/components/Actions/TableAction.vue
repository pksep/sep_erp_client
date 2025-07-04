<template>
  <div class="table-action">
    <YTableNew
      class="table-action__table"
      is-show-vertical-scroll
      :data-testId="`TableAction-${state.id}`"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRowNew
          class="table-action__head-row"
          :data-testId="`TableAction-${state.id}-head-row`"
        >
          <YTableTh
            class="table-action__th table-action__cell"
            :data-testId="`TableAction-${state.id}-th-1`"
          />

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testId="`TableAction-${state.id}-th-2`"
          >
            Дата и время
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testId="`TableAction-${state.id}-th-1`"
          >
            Инициатор
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testId="`TableAction-${state.id}-th-1`"
          >
            Тип объекта
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testId="`TableAction-${state.id}-th-1`"
          >
            Действие
          </YTableTh>
        </YHeadTableRowNew>
      </template>

      <template #body>
        <YTableRowNew
          v-for="(action, idx) in actions"
          :key="action.id"
          class="table-action__row"
          :data-testId="`TableAction-${state.id}-row-${idx}`"
        >
          <YTableTd
            class="table-action__td table-action__cell"
            :data-testId="`TableAction-${state.id}-row-${idx}-cell-1`"
            @click="openPopover(action.id)"
            @click.stop
          >
            <YPopover
              :data-testId="`TableAction-${state.id}-row-${idx}-cell-1-tooltip-popover`"
              :options="getPopoverOptions(action)"
              :is-show="state.openPopover[action.id]"
              @close="() => (state.openPopover[action.id] = false)"
              class="table-action__popover"
              tooltip="Документы"
              :tooltip-position="idx ? 'top-left' : 'bottom-left'"
            />
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testId="`TableAction-${state.id}-row-${idx}-cell-2`"
          >
            {{ getLocalDate(action.createdAt) }}
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testId="`TableAction-${state.id}-row-${idx}-cell-3`"
            >{{ action?.user?.login }}</YTableTd
          >

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testId="`TableAction-${state.id}-row-${idx}-cell-4`"
          >
            {{ $tt('entityNames', action?.type_object) }}
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testId="`TableAction-${state.id}-row-${idx}-cell-5`"
          >
            {{ action?.parsedActionsText?.join(', \n') }}
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>

    <ModalOpenFile
      v-if="!!state.parametrs"
      :parametrs="state.parametrs"
      @unmount="state.parametrs = null"
    />

    <!-- <ModalChain
      @unmount="closeChainModal"
      :open="state.openActionChain"
      :action-id="state.selectedActionId"
    /> -->
  </div>
</template>

<script setup lang="ts">
import {
  ITableActionEmits,
  ITableActionProps
} from '@/components/Actions/interfaces/interfaces';
import { reactive, useId } from 'vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { ModelActions } from '@sep-erp-server/zod-shared';
import ModalChain from './ModalChain.vue';

defineOptions({
  name: 'TableAction'
});
defineProps<ITableActionProps>();
const emit = defineEmits<ITableActionEmits>();

const state = reactive<{
  id: string;
  parametrs: any;
  selectedActionId: number | null;
  openActionChain: boolean;
  openPopover: {
    [key: number]: boolean;
  };
}>({
  selectedActionId: null,
  openActionChain: false,
  id: useId(),
  parametrs: null,
  openPopover: {}
});

const closeChainModal = () => {
  state.selectedActionId = null;
  state.openActionChain = false;
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const getPopoverOptions = (action: ModelActions) => {
  const options = [];
  if (action?.document_id) {
    options.push({
      value: 'Документы',
      function: () => {
        if (action.document_id) {
          state.parametrs = { id: action.document_id };
        } else {
          showMessage('', 'Документ не существует', 'w');
        }
      }
    });
  }

  if (action?.id)
    options.push({
      value: 'Цепочка событий',
      function: () => {
        state.selectedActionId = action?.id;
        state.openActionChain = true;
      }
    });
  return options;
};
</script>

<style scoped>
.table-action {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
  color: #181818;
  background-color: white;
  align-self: flex-start;
}

.table-action__table {
  height: var(--table-action-height, 80vh);
}

.table-action__th {
  --th-vertical-padding: 25.5px;
  --th-horizontal-padding: 0px;
}
:deep(.table-action__th.table-th) {
  line-height: 100%;
}

.table-action__th:first-child {
  --th-horizontal-padding: 0px;
  --th-vertical-padding: 0px;
}

.table-action__cell {
  word-wrap: break-word;
}

.table-action__cell:first-child {
  width: 28px;
  min-width: 28px;
}

.table-action__cell:nth-child(2) {
  min-width: 160px;
  width: 14.5%;
}

.table-action__cell:nth-child(3) {
  min-width: 130px;
  width: 18.8%;
}

.table-action__cell:nth-child(4) {
  min-width: 150px;
  width: 24.6%;
}

.table-action__cell:nth-child(5) {
  min-width: 220px;
  width: calc(42.1% - 28px);
}

.table-action__row {
  min-height: 40px;
}

.table-action__td:first-child {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.table-action__tools-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.table-action__td .table-action__tooltip {
  --tooltip-hint-gap: 20px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-action__popover {
  margin: 0 6px;
}

:deep(.tooltip-yui-kit__hint_top-left) {
  transform: translate(-7.5%);
}

:deep(.table-action__tooltip:has(.active-yui-kit) .tooltip-yui-kit__hint) {
  visibility: hidden;
}
</style>
