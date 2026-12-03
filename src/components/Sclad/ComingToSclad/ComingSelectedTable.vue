<template>
  <YTable class="coming-selected-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="coming-selected-table"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_article"
          data-tour-id="ComingSelectedTable-Column-Oboznachenie-1"
          :data-testid="`${dataTestid}-HeadRow-ThArticle`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_name"
          data-tour-id="ComingSelectedTable-Column-Naimenovanie-2"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_count-parish"
          data-tour-id="ComingSelectedTable-Column-KolVoNaPrihod-3"
          :data-testid="`${dataTestid}-HeadRow-ThCountParish`"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_max"
          data-tour-id="ComingSelectedTable-Column-MaksDostupnoePoOtmetkam-4"
          :data-testid="`${dataTestid}-HeadRow-ThMax`"
        >
          Макс.доступное по отметкам
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_required-date"
          data-tour-id="ComingSelectedTable-Column-RequiredDate-5"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredDate`"
        >
          Дата требуемой готовности
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_production-delay"
          data-tour-id="ComingSelectedTable-Column-ProductionDelay-6"
          hint="Просрочка изготовления, чч:мм"
          :data-testid="`${dataTestid}-HeadRow-ThProductionDelay`"
        >
          Просрочка изготовления
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_delete"
          data-tour-id="ComingSelectedTable-Column-Stolbec6-6"
          :data-testid="`${dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="coming in comings"
        :key="coming.id"
        class="coming-selected-table__row"
        :data-testid="`${dataTestid}-Row${coming.id}`"
      >
        <YTableTd
          class="coming-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDesignation`"
        >
          {{ coming.designation }}
        </YTableTd>

        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(coming.type)"
          class="coming-selected-table__td coming-selected-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdName`"
          @click="handleClickOnName(coming)"
        >
          {{ coming.name }}
        </YTableTd>

        <YTableTd
          v-if="isMetalloworking"
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdInput`"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-selected-table__input secondary"
            size="small"
            is-integer
            :data-testid="`${dataTestid}-Row${coming.id}-TdInput-Input`"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            @click.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-selected-table__td coming-selected-table__td_center coming-selected-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdParish`"
          @click="unmountSelectKits(coming.id)"
        >
          {{ coming.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdMax`"
        >
          {{ coming.maxCreateKol }}
        </YTableTd>

        <!-- Показываем те же плановые значения, что и в таблице выбора. -->
        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdRequiredDate`"
        >
          {{ getLocalDateAndTime(coming.calculatedCreateTime, true) }}
        </YTableTd>

        <!-- Сервер возвращает минуты; часы и подсветка совпадают с таблицей выбора. -->
        <YTableTd
          v-number-colored.isPositive
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdProductionDelay`"
        >
          {{
            typeof coming.productionDelay === 'number'
              ? getTimeHoursFromMinutes(coming.productionDelay)
              : '-'
          }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDelete`"
          @click="unmountDelete(coming.id)"
        >
          <div
            class="coming-selected-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper`"
          >
            <YIcon
              class="coming-selected-table__icon"
              height="24"
              name="trashSmall"
              width="24"
              :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IComing,
  IComingSelectedTableEmit,
  IComingSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { EntityTypes, WaybilTypeComingEnums } from '@pksep/zod-shared';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { computed, reactive } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'ComingSelectedTable'
});

const props = defineProps<IComingSelectedTableProps>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const emit = defineEmits<IComingSelectedTableEmit>();

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const state = reactive<{
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  selectedEntityId: number | null;
}>({
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  selectedEntityId: null
});

const unmountDelete = (id: number): void => emit('unmount-delete', id);
const unmountSelectKits = (id: number): void => emit('unmount-select-kits', id);

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
};

const handleClickOnName = (coming: IComing): void => {
  if (!canViewCatalogEntity(coming.type)) return;

  state.selectedEntityId = coming.entityId;
  switch (coming.type) {
    case EntityTypes.detal:
      state.isShowDetal = true;
      break;

    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    default:
      break;
  }
};
</script>

<style scoped>
th.coming-selected-table__th {
  height: 66px;
  hyphens: auto;
}

.coming-selected-table__th_article {
  width: 140px;
}

.coming-selected-table__th_name {
  width: clamp(200px, 480px, 100%);
}

.coming-selected-table__th_count-parish {
  width: 85px;
}

.coming-selected-table__th_max {
  width: 110px;
}
.coming-selected-table__th_required-date {
  width: 105px;
}

.coming-selected-table__th_production-delay {
  width: 90px;
}

.coming-selected-table__th_delete {
  width: 34px;
}

.coming-selected-table__td {
  height: 40px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-selected-table__td_center {
  text-align: center;
}

.coming-selected-table__td_link {
  color: var(--text-brand);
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
  color: var(--status-error);
}

.coming-selected-table__input {
  width: 100%;
}
</style>
