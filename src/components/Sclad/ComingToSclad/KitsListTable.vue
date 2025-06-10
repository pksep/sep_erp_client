<template>
  <YTable class="kits-list-table">
    <template #head>
      <YHeadTableRow class="kits-list-table__head-row">
        <YTableTh class="kits-list-table__th kits-list-table__th_checkbox">
          <div class="kits-list-table__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              class="kits-list-table__checkbox"
              size="small"
              @change="handleTotalSelected"
            />
          </div>
        </YTableTh>

        <YTableTh class="kits-list-table__th kits-list-table__th_queue">
          №
        </YTableTh>

        <YTableTh class="kits-list-table__th kits-list-table__th_number">
          № Заказа
        </YTableTh>

        <YTableTh class="kits-list-table__th kits-list-table__th_complited">
          Собрано
        </YTableTh>

        <YTableTh class="kits-list-table__th kits-list-table__th_employee">
          Сотрудник
        </YTableTh>

        <YTableTh class="kits-list-table__th kits-list-table__th_count">
          Кол-во на отгрузку
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(kit, idx) in state.kits"
        :key="kit.id"
        class="kits-list-table__row"
        @click="handleSelect(kit, !kit.isSelected)"
      >
        <YTableTd class="kits-list-table__td">
          <div class="kits-list-table__wrapper">
            <YCheckbox
              class="kits-list-table__checkbox"
              v-model="kit.isSelected"
              size="small"
              :disabled="kit.isDisabled"
              @change="isSelected => handleSelect(kit, isSelected)"
              @click.stop
            />
          </div>
        </YTableTd>

        <YTableTd class="kits-list-table__td kits-list-table__td_center">
          {{ idx }}
        </YTableTd>

        <YTableTd class="kits-list-table__td">
          {{ kit.number_order }}
        </YTableTd>

        <YTableTd class="kits-list-table__td kits-list-table__td_center">
          {{ kit.kolvo_collected }}
        </YTableTd>

        <YTableTd class="kits-list-table__td">
          {{ kit.user }}
        </YTableTd>

        <YTableTd class="kits-list-table__td">
          <div class="kits-list-table__label">
            <YInputNumber
              class="kits-list-table__input minor"
              size="small"
              :min="0"
              :max="kit.kolvo_collected"
              v-model="kit.countToReceived"
              @click.stop
              @update:modelValue="unmountChange"
            />
            <div class="kits-list-table__description">
              из {{ kit.kolvo_collected }}
            </div>
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IKitTableEmit,
  IKitTableProps,
  ITableKitAssemble
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useUsersStore } from '@/stores/users';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'KitsListTable'
});

const usersStore = useUsersStore();

const props = withDefaults(defineProps<IKitTableProps>(), {
  maxCreateQuantity: 0
});
const emit = defineEmits<IKitTableEmit>();

const state = reactive<{ kits: ITableKitAssemble[]; isAllSelected: boolean }>({
  kits: [],
  isAllSelected: true
});

/**
 * Отправляет выбранные наборы
 */
const unmountChange = () => {
  const selected = state.kits.filter(kit => kit.isSelected);

  emit('unmount-change', selected);
};

watch(
  () => props.kits,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик на общий чекбокс
 * @param isSelected
 */
const handleTotalSelected = (isSelected: boolean): void => {
  state.kits = state.kits.map(kit => ({
    ...kit,
    isSelected: kit.isDisabled ? false : isSelected
  }));

  state.isAllSelected = isSelected;

  unmountChange();
};

/**
 * Обрабатывает выбор набора
 * @param kit
 * @param isSelected
 */
const handleSelect = (kit: ITableKitAssemble, isSelected: boolean): void => {
  if (!kit.isDisabled) {
    kit.isSelected = isSelected;

    setTotalCheckbox();

    unmountChange();
  }
};

/**
 * Устанавливает состояние глобального чекбокса
 */
const setTotalCheckbox = (): void => {
  if (state.kits.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.kits.every(
    kit => kit.isSelected || kit.isDisabled
  );
};

/**
 * Инициализирует данные
 */
const init = async (): Promise<void> => {
  const users = await usersStore.getAllUsers({
    light: true,
    checkedCaсhе: true
  });

  if (users) {
    let currentQuantity = 0;
    for (const kitOrigin of props.kits) {
      const isMax = currentQuantity >= props.maxCreateQuantity;
      currentQuantity += Number(kitOrigin.countToReceived);

      const kit: ITableKitAssemble = {
        ...kitOrigin,
        isSelected: !isMax,
        isDisabled: isMax
      };

      state.kits.push(kit);
    }
  }
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.kits-list-table {
}
.kits-list-table__head-row {
}

th.kits-list-table__th {
  height: 66px;
  line-height: 100%;
}
.kits-list-table__th,
.kits-list-table__td {
  hyphens: auto;
  word-wrap: break-word;
}

.kits-list-table__th_checkbox {
  width: 50px;
}

.kits-list-table__th_queue {
  width: 61px;
}

.kits-list-table__th_number {
  width: 140px;
}

.kits-list-table__th_complited {
  width: 110px;
}

.kits-list-table__th_employee {
  width: 185px;
}

.kits-list-table__th_count {
  width: 150px;
}

.kits-list-table__td_center {
  text-align: center;
}

.kits-list-table__wrapper {
  display: flex;
  justify-content: center;
}

.kits-list-table__checkbox {
}

.kits-list-table__label {
  display: flex;
  align-items: center;
  gap: 5px;
}

.kits-list-table__input {
  width: 100%;
  max-width: 79px;
}

.kits-list-table__description {
  flex-shrink: 0;
}

.kits-list-table__row {
}

.kits-list-table__td {
}
</style>
