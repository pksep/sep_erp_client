<template>
  <ModalRight
    v-bind="props"
    class="assembly-kit-by-parent"
    :loader="stateNew.loader"
    :data-testid
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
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
          :items="stateNew.itemsWithKits"
          :data-testid="`${dataTestid}-TableKits`"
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

import { onMounted, reactive, watch } from 'vue';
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
} from '@sep-erp-server/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import TableAssemblyKits from '@/components/Assembly/TableAssemblyKits.vue';

const assemblyStore = useAssembleStore();

const props = withDefaults(defineProps<IAssemblyKitByParent>(), {});
const emits = defineEmits<IYModalEmit>();

const stateNew = reactive<{
  loader: boolean;
  itemsWithKits: ITableAssemblyKitItem[];
  entity: ModelCbed | ModelProduct | null;
}>({
  loader: false,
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
  return data.parentKitList.map(item => {
    let type = 'СБ';

    switch (item.entity.type) {
      case IzdType.detal:
        type = 'Д';
        break;

      case IzdType.product:
        type = 'ИЗД';
        break;

      default:
        break;
    }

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

const init = async (): Promise<void> => {
  stateNew.loader = true;
  const data = await assemblyStore.getKitsByParents(
    props.entityId,
    props.entityType
  );
  stateNew.loader = false;

  if (!data) return closeModal();
  stateNew.entity = data.entity;
  stateNew.itemsWithKits = getTableAssemblyKitItem(data);
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      try {
        await init();
      } catch (error) {
        console.error(error);
      }
    } else {
      stateNew.entity = null;
      stateNew.itemsWithKits = [];
    }
  },
  {
    immediate: true
  }
);

onMounted(async () => {});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}

.assembly-kit-by-parent__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.assembly-kit-by-parent__table {
  color: var(--black3);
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
</style>
