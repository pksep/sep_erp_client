<template>
  <YTableNew class="coming-provider-selected-table">
    <template #head>
      <YHeadTableRowNew class="coming-provider-selected-table">
        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_type"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_unit"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_count"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_sum"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_note"
        >
          Примечание
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_delete"
        />
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="coming in comings"
        :key="coming.id"
        class="coming-provider-selected-table__row"
      >
        <YTableTd class="coming-provider-selected-table__td">
          {{ coming.name }}
        </YTableTd>

        <YTableTd class="coming-provider-selected-table__td">
          <YBadges
            class="coming-provider-selected-table__badges"
            disabled
            :text="coming.type"
            type="contrast-blue"
          />
        </YTableTd>

        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
        >
          {{ coming.unitType }}
        </YTableTd>

        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-provider-selected-table__number-input"
            :min="0"
            size="small"
          />
        </YTableTd>

        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
        >
          <YInputNumber
            v-model="coming.sum"
            class="coming-provider-selected-table__number-input"
            :min="0"
            size="small"
          />
        </YTableTd>

        <YTableTd class="coming-provider-selected-table__td">
          <YInput
            v-model="coming.note"
            placeholder="Введите примечание"
            class="coming-provider-selected-table__input minor"
          />
        </YTableTd>

        <YTableTd
          class="coming-provider-selected-table__td"
          @click="unmountDelete(coming.id)"
        >
          <div class="coming-provider-selected-table__wrapper">
            <YIcon
              class="coming-provider-selected-table__icon"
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
  IComingProviderSelectedTableEmit,
  IComingProviderSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { compareShipmentWorkingDate } from '@sep-erp-server/zod-shared';

defineOptions({
  name: 'ComingProviderSelectedTable'
});

defineProps<IComingProviderSelectedTableProps>();
const emit = defineEmits<IComingProviderSelectedTableEmit>();

const unmountDelete = (id: number): void => emit('unmount-delete', id);
</script>

<style scoped>
th.coming-provider-selected-table__th {
  --th-horizontal-padding: 2px;
  line-height: 100%;
  height: 40px;
}

.coming-provider-selected-table__th_type {
  width: 114px;
}

.coming-provider-selected-table__th_name {
  width: 356px;
}

.coming-provider-selected-table__th_unit {
  width: 88px;
}

.coming-provider-selected-table__th_count {
  width: 85px;
}
.coming-provider-selected-table__th_sum {
  width: 95px;
}

.coming-provider-selected-table__th_note {
  width: 405px;
}

.coming-provider-selected-table__th_delete {
  width: 50px;
}

.coming-provider-selected-table__td {
  --td-vertical-padding: 4.5px;
}

.coming-provider-selected-table__td_center {
  text-align: center;
}

.coming-provider-selected-table__td_link {
  color: var(--blue1);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-provider-selected-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-provider-selected-table__icon {
  color: var(--red5);
}

.coming-provider-selected-table__input,
.coming-provider-selected-table__number-input {
  width: 100%;
}

fieldset.input-yui-kit {
  height: auto;
}

:deep(fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 4.5px 30px 4.5px 14px;
}
</style>
