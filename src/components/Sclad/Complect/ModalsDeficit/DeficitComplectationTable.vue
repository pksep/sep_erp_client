<template>
  <YTable
    class="deficit-complectation-table"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="emit('unmount-refresh')"
  >
    <template #colspan>
      <!-- checkbox -->
      <col v-if="isSelect" style="width: 26px" />
      <!-- popover -->
      <col style="width: 26px" />
      <!-- Принадлежность обозначение -->
      <col v-if="isFull" style="width: 140px" />
      <!-- Принадлежность наименований -->
      <col v-if="isFull" style="width: 180px" />
      <!-- Обозначение -->
      <col style="width: 140px" />
      <!-- Наименование -->
      <col style="width: 180px" />
      <!-- ЕИ -->
      <col style="width: 50px" />
      <!-- Кол-во на ед. -->
      <col style="width: 70px" />
      <!-- Потребность -->
      <col style="width: 80px" />
      <!-- Дефицит по комплектации -->
      <col style="width: 80px" />
      <!-- Собрано наборов родителя -->
      <col v-if="isFull" style="width: 80px" />
      <!-- Потребность по ЗС -->
      <col style="width: 80px" />
      <!-- Общий дефицит -->
      <col style="width: 80px" />
      <!-- Свободное Кол-во  -->
      <col style="width: 70px" />
      <!-- Кол-во -->
      <col style="width: 70px" />
      <!-- В наборах -->
      <col style="width: 70px" />
      <!-- Место -->
      <col style="width: 70px" />
      <!-- Статус -->
      <col style="width: 100px" />
      <!-- Заказано на складе -->
      <col style="width: 80px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="deficit-complectation-table__head-row"
        :data-testid="`${dataTestid}-HeadRow `"
      >
        <YTableTh
          v-if="isSelect"
          class="deficit-complectation-table__th no-print"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationCheckboxColumn`"
        >
          <div
            class="deficit-complectation-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="deficit-complectation-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th no-print"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Popover`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationPopoverColumn`"
        />

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th deficit-complectation-table__th_belongin"
          colspan="2"
          :data-testid="`${dataTestid}-HeadRow-Belongin`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationBelongingColumns`"
        >
          Принадлежность
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.designation"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.designation'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationDesignationColumn`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.name"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.name')
          }"
          :data-testid="`${dataTestid}-HeadRow-Name`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationNameColumn`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.ei"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.ei')
          }"
          :data-testid="`${dataTestid}-HeadRow-EI`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationEIColumn`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.countPerUnit"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.countPerUnit'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-CountPerUnit`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationCountPerUnitColumn`"
        >
          Кол-во на ед.
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.demand"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.demand')
          }"
          :data-testid="`${dataTestid}-HeadRow-Demand`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationDemandColumn`"
        >
          Потребность
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.deficitByComplectation"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.deficitByComplectation'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-DeficitByComplectation`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationDeficitByComplectationColumn`"
        >
          Дефицит по комплектации
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th"
          data-excel-column="complectation.parentCollected"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.parentCollected'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-ComplitedByParent`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationCompletedByParentColumn`"
        >
          Собрано наборов родителя
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.totalDemand"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.totalDemand'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-TotalDemand`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationTotalDemandColumn`"
        >
          Потребность по ЗС
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.totalDeficit"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.totalDeficit'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-TotalDeficit`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationTotalDeficitColumn`"
        >
          Общий дефицит
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_on-storage"
          colspan="4"
          :data-testid="`${dataTestid}-HeadRow-OnStorage`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationOnStorageColumns`"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.status"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.status')
          }"
          :data-testid="`${dataTestid}-HeadRow-Status`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationStatusColumn`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.orderedOnProduction"
          rowspan="2"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.orderedOnProduction'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-OrderOnProduction`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationOrderOnProductionColumn`"
        >
          Заказано на складе
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="deficit-complectation-table__head-row deficit-complectation-table__head-row_sub"
        :data-testid="`${dataTestid}-HeadRowSub`"
      >
        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th"
          data-excel-column="complectation.parentDesignation"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.parentDesignation'
            )
          }"
          :data-testid="`${dataTestid}-HeadRowSub-Designation`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationBelongingDesignationColumn`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th"
          data-excel-column="complectation.parentName"
          :class="{
            'selected-th': props.selectedColumns?.has(
              'complectation.parentName'
            )
          }"
          :data-testid="`${dataTestid}-HeadRowSub-Name`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationBelongingNameColumn`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.freeCount"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.freeCount')
          }"
          :data-testid="`${dataTestid}-HeadRowSub-FreeCount`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationFreeCountColumn`"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.count"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.count')
          }"
          :data-testid="`${dataTestid}-HeadRowSub-Count`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationCountColumn`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.inKits"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.inKits')
          }"
          :data-testid="`${dataTestid}-HeadRowSub-InKits`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationInKitsColumn`"
        >
          В наборах
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th"
          data-excel-column="complectation.pleace"
          :class="{
            'selected-th': props.selectedColumns?.has('complectation.pleace')
          }"
          :data-testid="`${dataTestid}-HeadRowSub-Pleace`"
          :data-tour-id="`${props.dataTourPrefix}-ComplectationPlaceColumn`"
        >
          Место
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="state.items.length">
        <template v-for="(items, idx) in state.items" :key="idx">
          <YTableRow
            :id="`${items.label}`"
            class="deficit-complectation-table__row deficit-complectation-table__row_title"
            :data-testid="`${dataTestid}-RowTitle${idx}`"
          >
            <YTableTd
              class="YTableTd deficit-complectation-table__td deficit-complectation-table__td_title"
              :colspan="columnCount"
              :data-testid="`${dataTestid}-RowTitle${idx}-TdTitle`"
            >
              <div
                class="deficit-complectation-table__title"
                :data-testid="`${dataTestid}-RowTitle${idx}-Title`"
              >
                {{ items.label }}
              </div>
            </YTableTd>
          </YTableRow>

          <YTableRow
            v-for="(item, idy) in items.items"
            :id="`${items.label}-${item.id}`"
            :key="`${idx}-${idy}-${item.id}`"
            class="deficit-complectation-table__row deficit-complectation-table__row_item"
            :data-testid="`${dataTestid}-TableRow${idx}${item.id}`"
          >
            <!-- checkbox -->
            <YTableTd
              v-if="isSelect"
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox`"
              @click="handleSelect(item, !item.isSelected)"
            >
              <div
                class="deficit-complectation-table__wrapper"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox-WrapperCheckbox`"
              >
                <YCheckbox
                  v-model="item.isSelected"
                  class="deficit-complectation-table__checkbox"
                  size="small"
                  :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox-WrapperCheckbox-Checkbox`"
                  @change="value => handleSelect(item, value)"
                  @click.stop
                />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              v-if="
                item.type === SpetificationEntityKeys.listCbed ||
                item.type === SpetificationEntityKeys.listDetal
              "
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover`"
              @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
            >
              <div
                class="deficit-complectation-table__wrapper"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover-WrapperPopover`"
              >
                <YPopover
                  class="deficit-complectation-table__popover"
                  tooltip="Операции"
                  :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover-WrapperPopover-Popover`"
                  :is-show="statePopover.popoverOpen[`${idx}-${item.id}`]"
                  :options="item.popover"
                  @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
                  @close="closePopover(`${idx}-${item.id}`)"
                />
              </div>
            </YTableTd>

            <YTableTd
              v-else
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover`"
            />

            <!-- обозначение принадлежности -->
            <YTableTd
              v-if="isFull"
              class="deficit-complectation-table__td"
              :class="{
                color_red:
                  item.parent?.actualShipmentId !== undefined &&
                  !item.parent.actualShipmentId
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SubDesignation`"
            >
              {{ item?.parent?.designation }}
            </YTableTd>

            <!-- Наименование принадлежности -->
            <YTableTd
              v-if="isFull"
              v-permission-disabled="
                getCatalogEntityViewPermission(item.parent?.type)
              "
              class="deficit-complectation-table__td link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SUBName`"
              @click="handleClickParentName(item)"
            >
              <TableNameCell
                class="deficit-complectation-table"
                :attention="item?.parent?.attention"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SubName-NameCell`"
                :description="item?.parent?.description"
                :discontinued="item?.parent?.discontinued"
                @unmount-click-operation="handleClickOperation(item)"
              >
                {{ item?.parent?.name }}
              </TableNameCell>
            </YTableTd>

            <!-- обозначение -->
            <YTableTd
              class="deficit-complectation-table__td"
              :class="{
                color_red:
                  item.actualShipmentId !== undefined && !item.actualShipmentId
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Designation`"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(
                  getComplectationCatalogEntityType(item.type)
                )
              "
              class="deficit-complectation-table__td deficit-complectation-table__td_name link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Name`"
              @click="handleClickName(item)"
            >
              <TableNameCell
                class="deficit-complectation-table"
                :attention="item.attention"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Name-NameCell`"
                :description="item.description"
                :discontinued="item.discontinued"
                :is-ordered-by-stock-order="
                  isShowTableNameFooter(item)
                    ? item.isOrderedByStockOrder
                    : false
                "
                :is-show-readness="isShowTableNameFooter(item)"
                :readness="
                  isShowTableNameFooter(item) ? item.reandess : undefined
                "
              >
                {{ item.name }}
              </TableNameCell>
            </YTableTd>

            <!-- ЕИ -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Ei`"
            >
              {{ getComplectationMeasureName(item) }}
            </YTableTd>

            <!-- Кол-во на ед. -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-CountPerUnit`"
            >
              {{ item.countPerUnit }}
            </YTableTd>

            <!-- Потребность -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Demand`"
            >
              {{ item.demand }}
            </YTableTd>

            <!-- Дефицит по комплектации  -->
            <YTableTd
              v-number-colored="item.deficitByComplectation"
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-DeficitByComplectation`"
            >
              {{
                item.deficitByComplectationLabel || item.deficitByComplectation
              }}
            </YTableTd>

            <!-- Собрано наборов родителя  -->
            <YTableTd
              v-if="isFull"
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-CollectedSetsOfParent`"
            >
              {{ item?.parent?.countCompleted || 0 }}
            </YTableTd>

            <!-- Общая потребность на склад  -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :class="{
                link:
                  item.type === SpetificationEntityKeys.listCbed ||
                  item.type === SpetificationEntityKeys.listDetal
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TotalDemand`"
              @click="handleClickOnStorage(item)"
            >
              {{ item.totalDemand }}
            </YTableTd>

            <!-- Общий дефицит  -->
            <YTableTd
              v-number-colored
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TotalDeficit`"
            >
              {{ item.totalDeficit }}
            </YTableTd>

            <!-- свободное кол-во  -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-FreeCount`"
            >
              {{ item.freeCount }}
            </YTableTd>

            <!-- Кол-во  -->
            <YTableTd
              class="deficit-complectation-table__td center link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Count`"
              @click="handleClickOnCount(item)"
              @click.middle="handleClickOnCount(item)"
            >
              {{ item.count }}
            </YTableTd>

            <!-- В наборах -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :class="{
                link:
                  item.type === SpetificationEntityKeys.listCbed ||
                  item.type === SpetificationEntityKeys.listDetal
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-InKits`"
              @click="handleClickOnKits(item)"
            >
              {{ item.inKits }}
            </YTableTd>

            <!-- Место -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Pleace`"
            >
              {{ item.pleace }}
            </YTableTd>

            <!-- Статус -->
            <YTableTd
              class="deficit-complectation-table__td"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Status`"
            >
              <YBadges
                class="deficit-complectation-table__badges"
                disabled
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Status-Badges`"
                :text="item.status"
                :type="item.statusType"
              />
            </YTableTd>

            <!-- Заказано на складе -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-OrderedOnProduction`"
            >
              {{ item.orderedOnProduction }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow
        v-else
        class="deficit-complectation-table__row"
        :data-testid="`${dataTestid}-TableRowEmpty`"
      >
        <YTableTd
          class="deficit-complectation-table__td"
          :colspan="columnCount"
        >
          <div class="deficit-complectation-table__title">Нет данных</div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMatertialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <AssemblyKitByParent
          :data-testid="`${dataTestid}-AssemblyKitByParent`"
          :entity-id="state.selectedId"
          :entity-type="state.selectedType"
          :open="state.isShowKitsByParents"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongin"
          :type="IzdType[state.selectedType]"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IDeficitCompectationItem,
  IDeficitCompectationTableProps,
  IDeficitComplectationArrItems,
  IDeficitComplectationItemWithAction,
  IDeficitComplectationTableEmit
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { showMessage } from '@/utils';
import {
  ActionEntityTypes,
  EdizmIdByName,
  EntityTypes,
  IzdType,
  openInNewTab,
  returnEzName,
  SpetificationEntityKeys,
  UnitsEnum
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const PIECES_UNIT_ID = EdizmIdByName[UnitsEnum.pc];
const PIECES_UNIT_NAME = returnEzName(PIECES_UNIT_ID);

defineOptions({
  name: 'DeficitComplectationTable'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const router = useRouter();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IDeficitCompectationTableProps>(), {
  dataTestid: 'DeficitComplectationTable',
  isFull: false,
  isSelect: false,
  dataTourPrefix: 'DeficitComplectationTable',
  isFetchError: false
});

const emit = defineEmits<IDeficitComplectationTableEmit>();

const selectedItemsIds = computed<IDeficitComplectationArrItems<number>[]>(
  () => {
    return state.items.map(itemsType => ({
      label: itemsType.label,
      items: itemsType.items
        .filter(item => item.isSelected)
        .map(item => item.id)
    }));
  }
);

const isDisabledTotalCheckbox = computed(
  () =>
    state.items.flatMap(items => items.items.map(item => item.id)).length === 0
);

const columnCount = computed(() => {
  // минимальный размер
  let count = 15;

  // Добавляем колонку выбора
  if (props.isSelect) count += 1;

  // Добавляем колонки из полного представления
  if (props.isFull) count += 3;

  return count;
});

const state = reactive<{
  items:
    | IDeficitComplectationArrItems<IDeficitComplectationItemWithAction>[]
    | null;
  isTotalSelect: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowMatertialModal: boolean;
  isShowProductModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowKitsByParents: boolean;
  isShowBelongin: boolean;
  selectedId: number | null;
  selectedType: ActionEntityTypes | null;
}>({
  items: [],
  isTotalSelect: false,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowMatertialModal: false,
  isShowAssembleOperationModal: false,
  isShowProductModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowKitsByParents: false,
  isShowBelongin: false,
  selectedId: null,
  selectedType: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowMatertialModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowProductModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowKitsByParents = false;
  state.isShowBelongin = false;
  state.selectedId = null;
  state.selectedType = null;
};

const isShowTableNameFooter = (
  item: IDeficitComplectationItemWithAction
): boolean =>
  item.type === SpetificationEntityKeys.listCbed ||
  item.type === SpetificationEntityKeys.listDetal;

/**
 * Возвращает ЕИ позиции комплектации
 */
const getComplectationMeasureName = (
  item: IDeficitComplectationItemWithAction
): string => {
  if (item.ei) return item.ei;

  if (
    item.type === SpetificationEntityKeys.listCbed ||
    item.type === SpetificationEntityKeys.listDetal
  )
    return PIECES_UNIT_NAME;

  return '';
};

/**
 * Преобразует ключ раздела спецификации в тип сущности каталога.
 */
const getComplectationCatalogEntityType = (
  type: SpetificationEntityKeys
): ActionEntityTypes => {
  // Сборочные единицы и детали имеют отдельные карточки каталогов.
  if (type === SpetificationEntityKeys.listCbed) return ActionEntityTypes.cbed;
  if (type === SpetificationEntityKeys.listDetal)
    return ActionEntityTypes.detal;

  // Покупные детали и материалы открываются одной карточкой материала.
  return ActionEntityTypes.material;
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окно краткой информации по типу (сборка, деталь, материал)
 * @param item
 */
const handleClickName = (item: IDeficitComplectationItemWithAction): void => {
  // Не открываем карточку без права просмотра соответствующего каталога.
  if (!canViewCatalogEntity(getComplectationCatalogEntityType(item.type)))
    return;

  state.selectedId = item.id;
  switch (item.type) {
    case SpetificationEntityKeys.listCbed:
      state.isShowCbedModal = true;
      break;

    case SpetificationEntityKeys.listDetal:
      state.isShowDetalModal = true;
      break;

    case SpetificationEntityKeys.listPokDet:
      state.isShowMatertialModal = true;
      break;

    case SpetificationEntityKeys.materialList:
      state.isShowMatertialModal = true;
      break;

    default:
      break;
  }
};

const handleClickParentName = (
  item: IDeficitComplectationItemWithAction
): void => {
  if (!item.parent) return;

  // Не открываем карточку принадлежности без права просмотра её каталога.
  if (!canViewCatalogEntity(item.parent.type)) return;

  state.selectedId = item.parent.id;
  switch (item.parent.type) {
    case EntityTypes.cbed:
      state.isShowCbedModal = true;
      break;

    case EntityTypes.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает клик по наборам
 *
 * Открывает модальное окно "Набор по родителям"  по типу (сборка, деталь)
 * @param item
 */
const handleClickOnKits = (item: IDeficitComplectationItemWithAction): void => {
  if (
    !(
      item.type === SpetificationEntityKeys.listDetal ||
      item.type === SpetificationEntityKeys.listCbed
    )
  )
    return;
  state.selectedId = item.id;
  state.selectedType = item.entityType;

  state.isShowKitsByParents = true;
};

/**
 * Обрабатывает клик по "общая потребность на склад"
 *
 * Открывает модальное окно "Принадлежность" по типу (сборка, деталь)
 * @param item
 */
const handleClickOnStorage = (
  item: IDeficitComplectationItemWithAction
): void => {
  state.selectedId = item.id;
  state.selectedType = item.entityType;

  state.isShowBelongin = true;
};

/**
 * Обрабатывает клик на "Кол-во"
 *
 * Открывает страницу ревизи в новой вкладке
 * @param entityId
 * @param entityType
 */
const handleClickOnCount = (
  item: IDeficitComplectationItemWithAction
): void => {
  const route = router.resolve({
    name: 'revision',
    params: {
      entityId: item.id,
      entityType: item.entityType
    }
  });

  openInNewTab(route.fullPath);
};

/*
 * Обрабатывает клик по операциям
 * Открывает модальное окно маршрута для сборки или металлообработки
 */
const handleClickOperation = (
  item: IDeficitComplectationItemWithAction
): void => {
  if (item.type === SpetificationEntityKeys.listDetal) {
    if (!item.metalloworkingId) {
      showMessage('', 'Деталь не отправлена на сборку', 'i');
      return;
    }

    state.selectedId = item.metalloworkingId;
    state.isShowMetalloworkinOperationModal = true;
    return;
  }

  if (item.type === SpetificationEntityKeys.listCbed) {
    if (!item.assembleId) {
      showMessage('', 'Сборка не отправлена на сборку', 'i');
      return;
    }

    state.selectedId = item.assembleId;
    state.isShowAssembleOperationModal = true;
  }
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IDeficitComplectationItemWithAction,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedItemsIds.value);
};

/**
 * Устанавливает состояние для глобального чекбокаса таблицы
 *
 * Если элементов нет, то сбрасывает состояние глобального чекбокса
 *
 * Если все элементы выбраны, то устанавливает состояние глобального чекбокса
 */
const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect)
    isSelect = state.items
      .flatMap(items => items.items.map(item => item))
      .every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

/**
 * Обрабатывает событие изменения глобального чекбокса таблицы
 *
 * Изменяет состояние чекбоксов всех элементов
 * @param isSelected
 */
const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items.forEach(itemsType => {
    itemsType.items.forEach(item => {
      item.isSelected = isSelected;
    });
  });

  emit('unmount-select', selectedItemsIds.value);
};

/**
 * Возвращает элемент с действиями
 * @param item
 */
const getItemWithAction = (
  item: IDeficitCompectationItem
): IDeficitComplectationItemWithAction => {
  return {
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Операции',
        function: () => handleClickOperation(item)
      }
    ]
  };
};

/**
 * Инициализирует данные
 */
const init = (): void => {
  state.items = props.items.map(item => ({
    label: item.label,
    items: item.items.map(item => getItemWithAction(item))
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.deficit-complectation-table {
  color: var(--text-primary);
}

.deficit-complectation-table__head-row {
  position: sticky;
  top: 0;
}

.deficit-complectation-table__head-row_sub {
  color: var(--text-brand);
}

th.deficit-complectation-table__th {
  height: 30px;
  border-bottom: 0.5px solid var(--border-table);
}

.deficit-complectation-table
  .deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th {
  height: 50px;
}

.deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th:first-child {
  border-left: 0.5px solid var(--border-table);
}

th.deficit-complectation-table__th_on-storage {
  width: 310px;
  border-bottom: 0.5px solid transparent;
}

th.deficit-complectation-table__th_belongin {
  width: 285px;
  border-bottom: 0.5px solid transparent;
}

.deficit-complectation-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-complectation-table__row_item > td.table-td {
  position: relative;
  height: auto;
  min-height: 125px;
}

td.deficit-complectation-table__td_name {
  overflow: hidden;
  position: relative;
}

.deficit-complectation-table__td_title {
  height: 1lh;
  position: relative;
  color: var(--text-brand);
  font-weight: 700;
  font-size: 14px;
}

.deficit-complectation-table__title {
  position: sticky;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.deficit-complectation-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
