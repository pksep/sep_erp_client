<template>
  <YTableN class="coming-provider-selected-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="coming-provider-selected-table"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_name"
          data-tour-id="ComingProviderSelectedTable-Column-Naimenovanie-1"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_type"
          data-tour-id="ComingProviderSelectedTable-Column-Tip-2"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_unit"
          data-tour-id="ComingProviderSelectedTable-Column-Ei-3"
          :data-testid="`${dataTestid}-HeadRow-ThUnit`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_count"
          data-tour-id="ComingProviderSelectedTable-Column-KolVoVZakaze-4"
          :data-testid="`${dataTestid}-HeadRow-ThCountOrdered`"
        >
          Кол-во в заказе
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_count-parish"
          data-tour-id="ComingProviderSelectedTable-Column-KolVoNaPrihod-5"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_sum"
          data-tour-id="ComingProviderSelectedTable-Column-SummaRub-6"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_note"
          data-tour-id="ComingProviderSelectedTable-Column-Primechanie-7"
          :data-testid="`${dataTestid}-HeadRow-ThNote`"
        >
          Примечание
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_delete"
          data-tour-id="ComingProviderSelectedTable-Column-Stolbec8-8"
          :data-testid="`${dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="coming in comings"
        :key="coming.id"
        class="coming-provider-selected-table__row"
        :data-testid="`${dataTestid}-Row${coming.id}`"
      >
        <!-- Наименование -->
        <YTableTd
          class="coming-provider-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdName`"
        >
          {{ coming.name }}
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          class="coming-provider-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdType`"
        >
          <YBadges
            class="coming-provider-selected-table__badges"
            type="contrast-blue"
            disabled
            :data-testid="`${dataTestid}-Row${coming.id}-TdType-Badges`"
            :text="$t(`recources.${coming.type}`)"
          />
        </YTableTd>

        <!-- Единица измерения -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdUnit`"
        >
          {{ coming.unitType }}
        </YTableTd>

        <!-- Кол-во в заказе -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdCountOrdered`"
        >
          {{ coming.orderedQuantity ?? coming.countParish }}
        </YTableTd>

        <!-- Кол-во на приход -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdCount`"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-provider-selected-table__number-input minor"
            size="small"
            :data-testid="`${dataTestid}-Row${coming.id}-TdCount-Input`"
            :max="coming.availableQuantity ?? coming.countParish"
            :min="0"
          />
        </YTableTd>

        <!-- Сумма, руб -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdSum`"
        >
          <YInputNumber
            v-model="coming.sum"
            class="coming-provider-selected-table__number-input minor"
            size="small"
            :data-testid="`${dataTestid}-Row${coming.id}-TdSum-Input`"
            :min="0"
          />
        </YTableTd>

        <!-- Примечание -->
        <YTableTd
          class="coming-provider-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdNote`"
        >
          <YInput
            v-model="coming.note"
            class="coming-provider-selected-table__input minor"
            data-tour-id="ComingProviderSelectedTable-Field-VveditePrimechanie-1"
            placeholder="Введите примечание"
            :data-testid="`${dataTestid}-Row${coming.id}-TdNote-Input`"
          />
        </YTableTd>

        <YTableTd
          class="coming-provider-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDelete`"
          @click="unmountDelete(coming.id)"
        >
          <div
            class="coming-provider-selected-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper`"
          >
            <YIcon
              class="coming-provider-selected-table__icon"
              height="24"
              name="trashSmall"
              width="24"
              :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTableN>
</template>

<script setup lang="ts">
import {
  IComingProviderSelectedTableEmit,
  IComingProviderSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

defineOptions({
  name: 'ComingProviderSelectedTable'
});

withDefaults(defineProps<IComingProviderSelectedTableProps>(), {
  dataTestid: 'ComingProviderSelectedTable'
});
const emit = defineEmits<IComingProviderSelectedTableEmit>();

/**
 * Удаляет строку из таблицы выбранных позиций.
 * @param id
 */
const unmountDelete = (id: number): void => emit('unmount-delete', id);
</script>

<style scoped>
th.coming-provider-selected-table__th {
  height: 40px;
}

.coming-provider-selected-table__th_type {
  width: 110px;
}

.coming-provider-selected-table__th_name {
  width: clamp(100px, 231px, 100%);
}

.coming-provider-selected-table__th_unit {
  width: 70px;
}

.coming-provider-selected-table__th_count {
  width: 80px;
}

.coming-provider-selected-table__th_count-parish {
  width: 85px;
}

.coming-provider-selected-table__th_sum {
  width: 85px;
}

.coming-provider-selected-table__th_note {
  width: 180px;
}

.coming-provider-selected-table__th_delete {
  width: 34px;
}

.coming-provider-selected-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-provider-selected-table__td_center {
  text-align: center;
}

.coming-provider-selected-table__td_link {
  color: var(--text-brand);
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
  color: var(--status-error);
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

.coming-provider-selected-table__dropdown {
  position: relative;
  --width: 71px;
  width: 100%;

  text-align: left;
}
</style>
