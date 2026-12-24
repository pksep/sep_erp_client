<template>
  <YTable class="coming-provider-selected-table" :data-testid>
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
          <YButton
            v-if="
              coming.type === RecourcesEntityEnum.material && coming.entityId
            "
            v-permission-disabled="getCatalogEntityViewPermission(coming.type)"
            class="coming-provider-selected-table__material"
            size="small"
            type="ghost"
            :data-testid="`${dataTestid}-Row${coming.id}-Material`"
            @click="openMaterial(coming.entityId)"
          >
            {{ coming.name }}
          </YButton>
          <template v-else>{{ coming.name }}</template>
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
      <YTableRow
        v-for="row in unmatched"
        :key="`invoice-${row.id}`"
        :data-testid="`SupplierWaybill-InvoiceRow-${row.id}`"
      >
        <YTableTd class="coming-provider-selected-table__td">
          <YButton
            v-if="row.position.materialId"
            v-permission-disabled="
              getCatalogEntityViewPermission(RecourcesEntityEnum.material)
            "
            class="coming-provider-selected-table__material"
            size="small"
            type="ghost"
            @click="openMaterial(row.position.materialId)"
          >
            {{ row.position.name }}
          </YButton>
          <template v-else>{{ row.position.name }}</template>
          <div class="coming-provider-selected-table__notice">
            {{ row.reason }}
          </div>
        </YTableTd>
        <YTableTd>
          <YBadges
            type="contrast-blue"
            disabled
            :text="$t(`recources.${RecourcesEntityEnum.material}`)"
          />
        </YTableTd>
        <YTableTd class="coming-provider-selected-table__td_center">
          {{ row.position.unit ?? '-' }}
        </YTableTd>
        <YTableTd class="coming-provider-selected-table__td_center">-</YTableTd>
        <YTableTd>
          <YInputNumber
            v-model="row.position.quantity"
            aria-label="Количество на приход"
            class="coming-provider-selected-table__number-input minor"
            size="small"
            :min="0"
          />
        </YTableTd>
        <YTableTd>
          <YInputNumber
            v-model="row.position.amountWithoutVat"
            aria-label="Сумма без НДС"
            class="coming-provider-selected-table__number-input minor"
            size="small"
            :min="0"
          />
        </YTableTd>
        <YTableTd>
          <YBaseFilter
            v-if="hasOrder"
            default-option="Выбрать материал"
            :data-testid="`SupplierWaybill-Assign-${row.id}`"
            :disabled="!materialOptions.length"
            :model-value="''"
            :options="materialOptions"
            @change="emit('assign-invoice-row', row.id, $event)"
          />
          <YButton
            v-else-if="!row.position.materialId"
            v-permission-disabled="
              getCatalogEntityViewPermission(RecourcesEntityEnum.material)
            "
            size="small"
            type="outline"
            :data-testid="`SupplierWaybill-PickDraft-${row.id}`"
            @click="emit('pick-draft-material', row.id)"
          >
            Выбрать материал
          </YButton>
          <YInput
            v-else
            v-model="row.position.note"
            aria-label="Примечание"
            class="coming-provider-selected-table__input minor"
            placeholder="Введите примечание"
            size="small"
          />
        </YTableTd>
        <YTableTd class="coming-provider-selected-table__td_center">
          <YButton
            aria-label="Удалить строку из черновика"
            size="small"
            type="ghost"
            @click="emit('delete-invoice-row', row.id)"
          >
            <YIcon
              class="coming-provider-selected-table__icon"
              height="24"
              name="trashSmall"
              width="24"
            />
          </YButton>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <Teleport to="body">
    <ModalMaterialInformation
      :id="selectedMaterialId"
      :data-testid="`${dataTestid}-MaterialInfo`"
      :open="selectedMaterialId !== null"
      @unmount-close="selectedMaterialId = null"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  IComingProviderSelectedTableEmit,
  IComingProviderSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { RecourcesEntityEnum } from '@/utils/enums';

defineOptions({
  name: 'ComingProviderSelectedTable'
});

withDefaults(defineProps<IComingProviderSelectedTableProps>(), {
  dataTestid: 'ComingProviderSelectedTable'
});
const emit = defineEmits<IComingProviderSelectedTableEmit>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const selectedMaterialId = ref<number | null>(null);

/** Открывает штатную краткую карточку по идентификатору материала. */
function openMaterial(id: number): void {
  if (!canViewCatalogEntity(RecourcesEntityEnum.material)) return;

  selectedMaterialId.value = id;
}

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

.coming-provider-selected-table__material {
  height: auto;
  min-height: 0;
  padding: 0;
  color: var(--text-brand);
  text-align: left;
  white-space: normal;
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-provider-selected-table__notice {
  margin-top: 4px;
  color: var(--text-secondary);
  font-size: 13px;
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
