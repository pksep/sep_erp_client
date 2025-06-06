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
          v-if="isMetalloworking"
          class="coming-selected-table__td coming-selected-table__td_center"
        >
          <YInputNumber
            class="coming-selected-table__input minor"
            size="small"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            v-model="coming.countParish"
            @click.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-selected-table__td coming-selected-table__td_center coming-selected-table__td_link"
          @click="unmountSelectKits(coming.id)"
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
import {
  compareShipmentWorkingDate,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { computed } from 'vue';

defineOptions({
  name: 'ComingSelectedTable'
});

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const props = defineProps<IComingSelectedTableProps>();
const emit = defineEmits<IComingSelectedTableEmit>();

const unmountDelete = (id: number): void => emit('unmount-delete', id);
const unmountSelectKits = (id: number): void => emit('unmount-select-kits', id);
</script>

<style scoped>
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

.coming-selected-table__td {
  --td-vertical-padding: 7px;
}

.coming-selected-table__td_center {
  text-align: center;
}

.coming-selected-table__td_link {
  color: var(--blue1);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-selected-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-selected-table__icon {
  color: var(--red5);
}

.coming-selected-table__input {
  width: 100%;
}
</style>
