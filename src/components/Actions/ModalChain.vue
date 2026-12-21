<template>
  <ModalRight
    class="modal-chain"
    data-tour-id="ModalChain-Main"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open="state.openModal"
    @unmount-close="closeModal"
    @unmount-refresh="setActualData"
    @unmount-support="startThisTour"
  >
    <template #title> Цепочка событий </template>

    <template #default>
      <section
        v-if="!isEmptyF(state.selectedAction)"
        class="short-information"
        :data-testid="`${props.dataTestid}-SectionInformation`"
      >
        <h3
          class="short-information__headings"
          :data-testid="`${props.dataTestid}-SectionInformation-Heading`"
        ></h3>

        <div
          class="modal-history-action__information"
          data-tour-id="ModalChain-Author"
        >
          <span class="modal-chain-action__information-title">
            Автор события:
          </span>
          {{ state.selectedAction?.user?.login }}
        </div>
        <div
          class="modal-history-action__information"
          data-tour-id="ModalChain-CreatedAt"
        >
          <span class="modal-chain-action__information-title">
            Дата создания:
          </span>
          {{ getLocalDate(state.selectedAction?.createdAt, '-') }}
        </div>

        <VueFlow
          class="interaction-flow"
          data-tour-id="ModalChain-Flow"
          fit-view-on-init
          :edges="edges"
          :node-types="nodeTypes"
          :nodes="visibleNodes"
          @node-click="selectBranch"
          @nodes-change="syncNodePositions"
        />
      </section>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalChainTour } from './modal-chain.tour';
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty } from 'lodash';
import { computed, markRaw, onMounted, reactive, ref, watch } from 'vue';
import { VueFlow } from '@vue-flow/core';
import type { Edge, NodeChange, NodeMouseEvent } from '@vue-flow/core';
import useActions from '@/api/actions';
import type {
  IActionChainNode,
  IModalChainProps
} from './interfaces/interfaces';
import BlockNumberNode from './BlockNumberNode.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { formatActionDates } from '@/utils/date/format-action-dates';
import ModalRight from '@/UI/ModalRight.vue';
import { removeTagOverContent } from '@/utils/strings/remove-tag-over-content';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const { fetchActionWithChilds } = useActions();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalChainProps>(), {});

const state = reactive({
  openModal: false,
  loader: false,
  isFetchError: false,
  selectedAction: null
});

const nodes = ref<IActionChainNode[]>([]);
const edges = ref<Edge[]>([]);
const selectedBranchId = ref<string | null>(null);

/** Сохраняет текущие координаты Vue Flow при перемещении блоков. */
const syncNodePositions = (changes: NodeChange[]): void => {
  // Выделение и размеры обрабатывает Vue Flow; здесь синхронизируем только позиции.
  const movedNodes = new Map<string, IActionChainNode>();

  changes.forEach(change => {
    if (change.type !== 'position') return;

    // Индекс строим только при наличии перемещений, включая групповой перенос.
    if (!movedNodes.size) {
      nodes.value.forEach(node => movedNodes.set(node.id, node));
    }

    const node = movedNodes.get(change.id);
    if (!node) return;

    // Одинаковые координаты не записываем повторно, чтобы избежать цикла обновлений.
    if (
      node.position.x === change.position.x &&
      node.position.y === change.position.y
    ) {
      return;
    }

    node.position = { ...change.position };
  });
};

/** Выделяет выбранный блок и его потомков, сохраняя основное действие. */
const visibleNodes = computed<IActionChainNode[]>(() => {
  // До первого клика сохраняем исходное выделение основного действия и потомков.
  if (selectedBranchId.value === null) return nodes.value;

  const childrenById = new Map<string, string[]>();

  // Индексируем связи, чтобы обход ветки не сканировал весь граф для каждого узла.
  edges.value.forEach(edge => {
    const children = childrenById.get(edge.source) ?? [];
    children.push(edge.target);
    childrenById.set(edge.source, children);
  });

  const branchIds = new Set<string>();
  const pendingIds = [selectedBranchId.value];

  // Выделяем поддерево нажатого блока; его предки не сохраняют выделение.
  while (pendingIds.length) {
    const descendantId = pendingIds.pop()!;
    if (branchIds.has(descendantId)) continue;

    branchIds.add(descendantId);
    pendingIds.push(...(childrenById.get(descendantId) ?? []));
  }

  // Основное действие непрозрачно при любом выборе; исходные данные не меняем.
  return nodes.value.map(node => ({
    ...node,
    data: {
      ...node.data,
      used: node.id === `${props.actionId}` || branchIds.has(node.id)
    }
  }));
});

/** Переключает ветку или снимает временное выделение повторным кликом. */
const selectBranch = ({ node }: NodeMouseEvent): void => {
  // Принимаем клики и по непрозрачным потомкам текущей выбранной ветки.
  const clickedNode = nodes.value.find(item => item.id === node.id);
  if (!clickedNode) return;

  // Основное действие возвращает исходную ветку и никогда не теряет выделение.
  if (node.id === `${props.actionId}` || node.id === selectedBranchId.value) {
    selectedBranchId.value = null;
    return;
  }

  selectedBranchId.value = node.id;
};

const nodeTypes = {
  blockNumber: markRaw(BlockNumberNode)
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    // Временное выделение не переносим в следующее открытие модалки.
    if (!props.open) selectedBranchId.value = null;
    if (props.open) await setActualData();
  }
);

const isEmptyF = entity => {
  return isEmpty(entity);
};

/** Закрывает модалку и сбрасывает временный выбор ветки. */
const closeModal = (): void => {
  // Следующее открытие начинается с исходного выделения.
  selectedBranchId.value = null;
  state.openModal = false;
  setTimeout(() => emits('unmount'), 10);
};

/** Загружает основное событие и его цепочку. */
const setActualData = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора события.
  if (!props.actionId) return closeModal();

  // Сохраняем текущие данные, чтобы не очищать их при ошибке обновления.
  const previousAction = state.selectedAction;
  const previousNodes = nodes.value;
  const previousEdges = edges.value;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Загружаем данные, без которых модальное окно не может быть отображено.
    const action = await fetchActionWithChilds(props.actionId);
    if (!action) {
      // Пустой ответ считаем ошибкой основного запроса.
      state.isFetchError = true;
      return;
    }

    // Обновляем состояние только после успешной загрузки.
    state.selectedAction = action;
    nodes.value = [];
    edges.value = [];

    const isCurrentUsed = state.selectedAction?.id === props.actionId;

    nodes.value.push({
      id: `${state.selectedAction?.id}`,
      type: 'blockNumber',
      data: {
        label: `${state.selectedAction?.parsedActionsText?.map(item => removeTagOverContent(formatActionDates(item)))?.join(', \n')}`,
        createdAt: state.selectedAction?.createdAt,
        used: isCurrentUsed
      },
      position: { x: 0, y: 0 }
    });

    calculateTreeLayout(state.selectedAction, 0, -250, 250, isCurrentUsed);
    // Новую цепочку показываем с исходным выделением только после успешной сборки.
    selectedBranchId.value = null;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.selectedAction = previousAction;
    nodes.value = previousNodes;
    edges.value = previousEdges;
    // Отменённый запрос не отображаем как ошибку интерфейса.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Завершаем индикацию загрузки при любом результате.
    state.loader = false;
  }
};

const calculateTreeLayout = (
  parentAction: any,
  level: number,
  minX: number,
  maxX: number,
  isUsedBranch: boolean = false
): void => {
  if (!parentAction?.child_actions?.length) return;

  const childCount = parentAction.child_actions.length;
  const step = (maxX - minX) / (childCount + 1);

  parentAction.child_actions.forEach((childAction, index) => {
    const x = minX + step * (index + 1);
    const y = (level + 1) * 100;

    const isChildUsed = isUsedBranch || childAction.id === props.actionId;

    nodes.value.push({
      id: `${childAction.id}`,
      type: 'blockNumber',
      data: {
        label: `${childAction?.parsedActionsText?.map(item => removeTagOverContent(formatActionDates(item)))?.join(', \n')}`,
        createdAt: childAction?.createdAt,
        used: isChildUsed
      },
      position: { x, y }
    });

    edges.value.push({
      id: `${parentAction?.id}-${childAction.id}`,
      source: `${parentAction?.id}`,
      target: `${childAction.id}`
    });

    const childWidth = (maxX - minX) * 0.7;
    const childMinX = x - childWidth / 2;
    const childMaxX = x + childWidth / 2;

    calculateTreeLayout(
      childAction,
      level + 1,
      Math.max(minX, childMinX),
      Math.min(maxX, childMaxX),
      isChildUsed
    );
  });
};

onMounted(async () => {
  if (!props.actionId) {
    return (state.openModal = false);
  }
  if (!props.open) {
    state.openModal = true;
  }

  await setActualData();
});

const { startThisTour } = useTour('modal-chain-tour', modalChainTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/theme-default.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/controls@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/minimap@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/node-resizer@latest/dist/style.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--border-table);
}

.interaction-flow {
  height: 600px;
  width: 100%;
  background-color: var(--action-disabled-bg);
}

.modal-chain {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;

  --vf-node-color: var(--text-primary);
  --vf-node-bg: var(--surface-overlay);
  --vf-node-text: var(--text-primary);
}

.short-information__characteristic-table {
  padding: 8px 20px;
}

.modal-chain-action__information-title {
  color: var(--text-brand);
}

:deep(.block-number) {
  color: var(--text-secondary);
}
</style>
