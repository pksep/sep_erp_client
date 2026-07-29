<template>
  <ModalRight
    v-bind="props"
    class="assembly-kit-by-parent"
    width="758px"
    :data-testid
    :is-error="stateNew.isFetchError"
    :loader="stateNew.loader"
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-refresh="init"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Наборы по родителям </template>

    <template #default>
      <div
        class="assembly-kit-by-parent__content"
        :data-testid="`${dataTestid}-Content`"
      >
        <YTable
          class="assembly-kit-by-parent__table"
          :data-testid="`${dataTestid}-TableMain`"
        >
          <template #head>
            <YHeadTableRow
              class="assembly-kit-by-parent__head-row"
              :data-testid="`${dataTestid}-TableMain-HeadRow`"
            >
              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_designation"
                :data-testid="`${dataTestid}-TableMain-HeadRow-Designation`"
              >
                Обозначение
              </YTableTh>

              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_name"
                :data-testid="`${dataTestid}-TableMain-HeadRow-Name`"
              >
                Наименование
              </YTableTh>

              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_in-kits"
                :data-testid="`${dataTestid}-TableMain-HeadRow-InKits`"
              >
                В наборах
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              class="assembly-kit-by-parent__row"
              :data-testid="`${dataTestid}-TableMain-Row`"
            >
              <!-- Обозначение -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-Designation`"
              >
                {{ stateNew.entity?.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-Name`"
              >
                {{ stateNew.entity?.name }}
              </YTableTd>

              <!-- В наборах -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-InKits`"
              >
                {{ stateNew.entity?.in_kit }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <TableAssemblyKits
          class="assembly-kit-by-parent__table"
          :data-testid="`${dataTestid}-TableKits`"
          :items="stateNew.itemsWithKits"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { reactive, watch } from 'vue';
import {
  IAssemblyKitByParent,
  ITableAssemblyKitItem
} from './interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import {
  IGetKitsByParents,
  IzdType,
  ModelCbed,
  ModelProduct
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import TableAssemblyKits from '@/components/Assembly/TableAssemblyKits.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const assemblyStore = useAssembleStore();

const props = withDefaults(defineProps<IAssemblyKitByParent>(), {});
const emits = defineEmits<IYModalEmit>();

const stateNew = reactive<{
  loader: boolean;
  isFetchError: boolean;
  itemsWithKits: ITableAssemblyKitItem[];
  entity: ModelCbed | ModelProduct | null;
}>({
  loader: false,
  isFetchError: false,
  itemsWithKits: [],
  entity: null
});

const closeModal = (): void => {
  emits('unmount-close');
};

/**
 * Возвращает форматированные данные из запроса для таблицы
 * @param data
 */
const getTableAssemblyKitItem = (
  data: IGetKitsByParents
): ITableAssemblyKitItem[] => {
  const assign = {
    [IzdType.cbed]: 'СБ',
    [IzdType.detal]: 'Д',
    [IzdType.product]: 'ИЗД'
  };

  return data.parentKitList.map(item => {
    const type = assign[item.entity.type];

    return {
      id: item.entity.id,
      name: item.entity.name,
      designation: item.entity.designation,
      type: type,
      kits: item.kits.map(kit => ({
        id: kit.id,
        numberKit: kit.number_order,
        complited: kit.kolvo_collected,
        received: kit.quantity_received || 0
      }))
    };
  });
};

/** Загружает основную информацию о наборах по родителям. */
const init = async (): Promise<void> => {
  // Сохраняем текущие данные для восстановления после ошибки обновления.
  const previousEntity = stateNew.entity;
  const previousItems = stateNew.itemsWithKits;
  // Сбрасываем ошибку перед повторным запросом.
  stateNew.isFetchError = false;
  stateNew.loader = true;
  try {
    // Выполняем основной запрос модального окна.
    const data = await assemblyStore.getKitsByParents(
      props.entityId,
      props.entityType
    );
    if (!data) {
      // Пустой ответ отображаем как ошибку всего модального окна.
      stateNew.isFetchError = true;
      return;
    }
    // Обновляем данные только после успешного ответа.
    stateNew.entity = data.entity;
    stateNew.itemsWithKits = getTableAssemblyKitItem(data);
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    stateNew.entity = previousEntity;
    stateNew.itemsWithKits = previousItems;
    // Отменённый запрос не является ошибкой интерфейса.
    if (isAbortError(error)) return;
    stateNew.isFetchError = true;
    // Серверное сообщение выводим только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Всегда завершаем состояние загрузки.
    stateNew.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // При открытии загружаем основное содержимое модального окна.
      await init();
    } else {
      // При закрытии очищаем данные и состояние ошибки.
      stateNew.entity = null;
      stateNew.itemsWithKits = [];
      stateNew.isFetchError = false;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.assembly-kit-by-parent__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.assembly-kit-by-parent__table {
  color: var(--text-color);
}

th.assembly-kit-by-parent__th {
  line-height: 100%;
  height: 66px;
}
.assembly-kit-by-parent__th_designation {
  width: 170px;
}

.assembly-kit-by-parent__th_name {
  width: 330px;
}

.assembly-kit-by-parent__th_in-kits {
  width: 190px;
}

.assembly-kit-by-parent__td {
  height: 40px;
}
</style>
