<template>
  <YTableNew class="coming-selected-table">
    <template #head>
      <YHeadTableRowNew class="coming-selected-table">
        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_article"
        >
          Артикул
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_count-parish"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_max"
        >
          Макс.доступное по отметкам
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_plane"
        >
          План. дата прихода
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_delete"
        />
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="coming in comings"
        :key="coming.id"
        class="coming-selected-table__row"
      >
        <YTableTd class="coming-selected-table__td">
          {{ coming.designation }}
        </YTableTd>

        <YTableTd class="coming-selected-table__td">
          {{ coming.name }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_center"
        >
          {{ coming.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_center"
        >
          {{ coming.maxCreateKol }}
        </YTableTd>

        <YTableTd class="coming-selected-table__td">
          {{ compareShipmentWorkingDate(coming) }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td"
          @click="unmountDelete(coming.id)"
        >
          <div class="coming-selected-table__wrapper">
            <YIcon
              class="coming-selected-table__icon"
              name="trashSmall"
              width="24"
              height="24"
            />
          </div>
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IComingSelectedTableEmit,
  IComingSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { compareShipmentWorkingDate } from '@sep-erp-server/zod-shared';

defineOptions({
  name: 'ComingSelectedTable'
});

defineProps<IComingSelectedTableProps>();
const emit = defineEmits<IComingSelectedTableEmit>();

const unmountDelete = (id: number): void => emit('unmount-delete', id);
</script>

<style scoped>
.coming-selected-table {
}

th.coming-selected-table__th {
  --th-horizontal-padding: 2px;
  line-height: 100%;
  height: 40px;
}

.coming-selected-table__th_article {
  width: 141px;
}

.coming-selected-table__th_name {
  width: 472px;
}

.coming-selected-table__th_count-parish {
  width: 130px;
}

.coming-selected-table__th_max,
.coming-selected-table__th_plane {
  width: 200px;
}

.coming-selected-table__th_delete {
  width: 50px;
}

.coming-selected-table__row {
}

.coming-selected-table__td {
  --td-vertical-padding: 7px;
}

.coming-selected-table__td_center {
  text-align: center;
}

.coming-selected-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-selected-table__icon {
  color: var(--red5);
}
</style>
