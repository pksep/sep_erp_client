<template>
  <YTableNew class="coming-provider-selected-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="coming-provider-selected-table"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_type"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_unit"
          :data-testid="`${dataTestid}-HeadRow-ThUnit`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_count"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_sum"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_note"
          :data-testid="`${dataTestid}-HeadRow-ThNote`"
        >
          Примечание
        </YTableTh>

        <YTableTh
          class="coming-provider-selected-table__th coming-provider-selected-table__th_delete"
          :data-testid="`${dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="coming in comings"
        class="coming-provider-selected-table__row"
        :key="coming.id"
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
            disabled
            type="contrast-blue"
            :text="$t(`recources.${coming.type}`)"
            :data-testid="`${dataTestid}-Row${coming.id}-TdType-Badges`"
          />
        </YTableTd>

        <!-- Единица измерения -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdUnit`"
        >
          <YDropdown
            v-if="coming.type === RecourcesEntityEnum.material"
            class="coming-provider-selected-table__dropdown minor"
            :default-option="coming.unitType"
            :options="state.unitsOptions"
            :data-testid="`${dataTestid}-Row${coming.id}-TdUnit-Dropdown`"
          />

          <template v-else>
            {{ coming.unitType }}
          </template>
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd
          class="coming-provider-selected-table__td coming-provider-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdCount`"
        >
          <YInputNumber
            v-model="coming.countParish"
            is-integer
            size="small"
            class="coming-provider-selected-table__number-input minor"
            :min="0"
            :data-testid="`${dataTestid}-Row${coming.id}-TdCount-Input`"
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
            :min="0"
            :data-testid="`${dataTestid}-Row${coming.id}-TdSum-Input`"
          />
        </YTableTd>

        <!-- Примечание -->
        <YTableTd
          class="coming-provider-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdNote`"
        >
          <YInput
            v-model="coming.note"
            placeholder="Введите примечание"
            class="coming-provider-selected-table__input minor"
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
              name="trashSmall"
              width="24"
              height="24"
              :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { IOption } from '@/components/interface';
import {
  IComingProviderSelectedTableEmit,
  IComingProviderSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import { UnitsEnum } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'ComingProviderSelectedTable'
});

withDefaults(defineProps<IComingProviderSelectedTableProps>(), {
  dataTestid: 'ComingProviderSelectedTable'
});
const emit = defineEmits<IComingProviderSelectedTableEmit>();

const state = reactive<{
  unitsOptions: IOption<UnitsEnum>[];
}>({
  unitsOptions: [
    {
      key: UnitsEnum.pc,
      value: 'шт'
    },
    {
      key: UnitsEnum.l,
      value: 'л'
    },
    {
      key: UnitsEnum.kg,
      value: 'кг'
    },
    {
      key: UnitsEnum.m,
      value: 'м'
    },
    {
      key: UnitsEnum.mCub,
      value: 'м.Куб'
    }
  ]
});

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
  hyphens: auto;
  overflow-wrap: anywhere;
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

.coming-provider-selected-table__dropdown {
  position: relative;
  --width: 71px;
  width: 100%;

  text-align: left;
}
</style>
