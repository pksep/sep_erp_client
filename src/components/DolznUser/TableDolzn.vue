<template>
  <YTableNew class="table-dolzn">
    <template #head>
      <YHeadTableRowNew class="table-dolzn__head-row">
        <YTableTh class="table-dolzn__th table-dolzn__cell">№</YTableTh>

        <YTableTh class="table-dolzn__th table-dolzn__cell"
          >Название должности</YTableTh
        >
      </YHeadTableRowNew>
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRowNew
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="table-dolzn__row table-dolzn__row_skeleton"
          :data-testid="`TableDolzn-Body-SkeletonRow-${row}`"
        >
          <YTableTd
            v-for="column in TABLE_DOLZN_COLUMNS_COUNT"
            :key="column"
            class="table-dolzn__td table-dolzn__cell"
            :data-testid="`TableDolzn-Body-SkeletonRow-${row}-Cell-${column}`"
          >
            <YSkeleton class="table-dolzn__skeleton" />
          </YTableTd>
        </YTableRowNew>
      </template>

      <template v-else>
        <YTableRowNew
          v-for="(role, idx) in roles"
          :key="role.id"
          class="table-dolzn__row"
          :class="{ 'table-dolzn__row_active': role === choosedRole }"
          @click="handleChoosed(role)"
        >
          <YTableTd class="table-dolzn__td table-dolzn__cell">{{
            idx + 1
          }}</YTableTd>

          <YTableTd class="table-dolzn__td table-dolzn__cell">
            {{ role.name }}
          </YTableTd>
        </YTableRowNew>
      </template>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  ITableDolznEmit,
  ITableDolznProps
} from '@/components/DolznUser/interfaces/interfaces';
import { IRole } from '@/stores/interfaces/roles/interface';
import { ref, watch } from 'vue';

defineOptions({
  name: 'TableDolzn'
});

const props = withDefaults(defineProps<ITableDolznProps>(), {
  choosedRole: null,
  isLoading: false
});

const emit = defineEmits<ITableDolznEmit>();

const SKELETON_ROWS_COUNT = 12;
const TABLE_DOLZN_COLUMNS_COUNT = 2;
const choosedRole = ref<IRole | null>(null);

/**
 * Выбирает или снимает выбор должности в таблице.
 * @param role Должность, по которой пользователь кликнул.
 */
const handleChoosed = (role: IRole): void => {
  // Повторный клик по выбранной строке сбрасывает выбор.
  if (role === choosedRole.value) {
    choosedRole.value = null;
  } else {
    // Клик по новой строке делает ее активной.
    choosedRole.value = role;
  }

  // Передаем актуальный выбор родительскому компоненту.
  emit('unmount-choose', choosedRole.value);
};

/**
 * Синхронизирует локальное состояние выбранной должности с пропсом.
 */
const setChoosedRole = (): void => {
  // Обновляем локальный ref после изменения выбора снаружи.
  choosedRole.value = props.choosedRole;
};

watch(props, () => setChoosedRole(), {
  immediate: true
});
</script>

<style scoped>
.table-dolzn {
  background-color: transparent;
}

.table-dolzn__th {
  --th-vertical-padding: 12px;
  line-height: 100%;
  color: #1d2433;
}

.table-dolzn__row {
  background-color: var(--white);

  transition: background-color 0.2s esas;
  cursor: pointer;
}

.table-dolzn__row:hover,
.table-dolzn__row_active {
  background-color: var(--primary-hover-light-color);
}

.table-dolzn__row_skeleton {
  cursor: default;
}

.table-dolzn__row_skeleton:hover {
  background-color: var(--white);
}

.table-dolzn__td {
  --td-vertical-padding: 11.5px;
  color: #181818;
}

.table-dolzn__td:first-child {
  text-align: center;
}

.table-dolzn__cell:first-child {
  width: 70px;
}

.table-dolzn__cell:last-child {
  width: 698px;
}

.table-dolzn__skeleton {
  min-height: 1lh;
  width: 100%;
}

.table-dolzn__cell:first-child .table-dolzn__skeleton {
  width: 32px;
  margin: 0 auto;
}

.table-dolzn__cell:last-child .table-dolzn__skeleton {
  max-width: 280px;
}
</style>
