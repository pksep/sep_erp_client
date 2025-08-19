<template>
  <ModalRight
    class="modal-history-action"
    :open="props.open"
    width="760px"
    :data-testid="props.dataTestid"
    @unmount-close="handleClose"
  >
    <template #title> История изменений </template>

    <template #default>
      <div
        ref="modalHistoryActionContent"
        class="modal-history-action__content"
      >
        <div
          v-if="typeof props.name === 'string'"
          class="modal-history-action__information"
        >
          <span class="modal-history-action__information-title">
            {{ props.name }}
          </span>
        </div>
        <div
          class="modal-history-action__information"
          v-else-if="Boolean(props.name)"
          v-for="(name, inx) of props.name"
          :key="name.key"
          :data-testid="`${props.dataTestid}-Information${inx}`"
        >
          <span
            class="modal-history-action__information-title"
            :data-testid="`${props.dataTestid}-Information-Title${inx}`"
          >
            {{ name.key }}
          </span>
          <span
            class="modal-history-action__information-text"
            :data-testid="`${props.dataTestid}-Information-Text${inx}`"
          >
            {{ name.value }}
          </span>
        </div>

        <YTable
          v-if="getActions.length"
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #head>
            <YHeadTableRow
              class="modal-history-action__head-row"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                class="modal-history-action__th modal-history-action__th_date"
                :data-testid="`${props.dataTestid}-Thead-Date`"
                width="185"
              >
                Дата
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_user"
                :data-testid="`${props.dataTestid}-Thead-User`"
                width="210"
              >
                Пользователь
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_job"
                :data-testid="`${props.dataTestid}-Thead-Action`"
                width="303"
              >
                Действие
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              class="modal-history-action__row"
              v-for="action in getActions"
              :key="action.id"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${action.id}`"
            >
              <YTableTd class="modal-history-action__td">
                {{ parseDateHandle(action.createdAt) }}
              </YTableTd>

              <YTableTd class="modal-history-action__td">
                {{ action?.user?.login }}
              </YTableTd>

              <YTableTd class="modal-history-action__td">
                <template
                  v-for="(text, idx) in action.parsedActionsText"
                  :key="idx"
                >
                  <div class="modal-history-action__text" v-html="text" />

                  <template v-if="idx !== action.parsedActionsText.length - 1"
                    >, <br
                  /></template>
                </template>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <p v-else>Нет сохраненных действий пользователей</p>

        <MiniLoader v-if="state.loader" />

        <ModalCompany
          v-if="state.isShowCompanyModal"
          view-only
          :id="state.selectedEntityId"
          @close="unmountCloseModal"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад => заказано у поставщиков => создать заказ => поставщик
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "поставщик"
 */

import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useActionsStore } from '@/stores/actions';
import {
  ActionEntityTypes,
  ActionWithParsedTextType,
  IActionKeyItem,
  IActionText,
  parseDate
} from '@sep-erp-server/zod-shared';
import type { IModalHistoryActionProps } from './interfaces/interfaces.ts';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalCompany from '@/components/Company/ModalCompany.vue';

const handleClose = () => {
  closeModal();
};

const actionsStore = useActionsStore();

const props = withDefaults(defineProps<IModalHistoryActionProps>(), {
  dataTestid: 'ModalHistoryAction'
});
const emits = defineEmits<IYModalEmit>();

const getActions = computed(() => actionsStore.getActions);

const state = reactive<{
  openModal: boolean;
  loader: boolean;
  offset: number;
  isScrolling: boolean;
  isShowCompanyModal: boolean;
  selectedEntityId: number | null;
  keyModal: number;
}>({
  openModal: false,
  loader: false,
  offset: 0,
  isScrolling: false,
  isShowCompanyModal: false,
  selectedEntityId: null,
  keyModal: 0
});

const contentRef = useTemplateRef('modalHistoryActionContent');

const unmountCloseModal = (): void => {
  state.isShowCompanyModal = false;
  state.selectedEntityId = null;
};

const fetchActions = async () => {
  try {
    state.loader = true;
    await actionsStore.fetchActionsByObject({
      typeObject: props.type,
      idObject: props.entityId,
      offset: state.offset
    });

    setEventOnMarks();

    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

const openCompanyModal = (id: number): void => {
  state.selectedEntityId = id;
  state.isShowCompanyModal = true;
  state.keyModal++;
};

const setEventOnMarks = (): void => {
  if (!contentRef.value) return;

  const marks = contentRef.value.querySelectorAll('mark');
  const keys = getKeysArray(getActions.value);

  marks.forEach(mark => {
    const key = mark.dataset.key;

    const keyItem = keys.find(item => item.key === key);
    if (!keyItem) return;

    switch (keyItem.entityType) {
      case ActionEntityTypes.company:
        mark.addEventListener('click', () => {
          openCompanyModal(keyItem.entityId);
        });
        break;

      default:
        break;
    }
  });
};

/**
 * Получаем массив ключей, связанных с сущностнями
 * @param actions
 */
const getKeysArray = (
  actions: (ActionWithParsedTextType & { action: IActionText[] })[]
): IActionKeyItem[] => {
  return (
    actions
      // Фильтруем действия, где есть ключ
      .filter(action => {
        let isKeyExist = false;
        action.action.forEach(item => {
          if (!isKeyExist) {
            isKeyExist = item.keys?.length !== 0;
          }
        });

        return isKeyExist;
      })
      //  приводим массив к плоскому состоянию
      .flatMap(action => {
        return action.action.map(item => item.keys);
      })
      .flat()
  );
};

const closeModal = () => {
  emits('unmount-close');
};

const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

watch(
  () => props.open,
  async () => {
    if (!props.entityId) {
      return closeModal();
    }
    if (props.open) {
      actionsStore.clearAllActions();
      await fetchActions();

      state.openModal = true;
    }
  }
);

onMounted(async () => {
  actionsStore.clearAllActions();
  await fetchActions();

  if (props.open === undefined) {
    state.openModal = true;
  }
});
</script>

<style scoped>
table.table-yui-kit {
  margin: 0;
  border: 0;
  width: 100%;
}

.modal-history-action__information-title {
  color: var(--text-blue);
}

.modal-history-action__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;
  margin-bottom: 15px;

  & span {
    font-size: 18px;
  }
}

tr.table-yui-kit__tr {
  & th.table-yui-kit__th {
    padding-block: 10px;
  }
  & td.table-yui-kit__td {
    text-align: left;
  }
}

tbody tr.table-yui-kit__tr:first-child {
  & td.table-yui-kit__td {
    padding-block: 11px;
  }
}

:deep(.table-yui-kit__td p) {
  margin: 0;
}

.modal-history-action__text {
  display: inline-block;
}

:deep(mark) {
  color: var(--blue20);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}
</style>
