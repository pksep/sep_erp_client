<template>
  <YTable
    ref="table"
    class="common-table production-queue-drag-compact production-queue-drag-hide-controls"
    data-testid="CommonTable-Table"
    :class="{ 'production-queue-drag-enabled': props.changePrioryIdx }"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefresh"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <!-- checkbox -->
      <col v-if="!props.changePrioryIdx" style="width: 26px" />

      <col v-if="props.changePrioryIdx" style="width: 34px" />

      <col v-if="props.changePrioryIdx" style="width: 40px" />

      <!-- popover -->
      <col style="width: 26px" />

      <!-- № -->
      <col style="width: 40px" />

      <!-- Номер ПЗ -->
      <col
        v-if="props.typeWorking === StockOrderType.metall"
        style="width: 65px"
      />

      <!-- Изображение -->
      <col style="width: 95px" />

      <!-- Тип -->
      <col
        v-if="props.typeWorking === StockOrderType.ass"
        style="width: 50px"
      />

      <!-- Обозначение -->
      <col style="width: 140px" />

      <!-- Нааименование -->
      <col style="width: 180px" />

      <!-- № Заказа покупателя -->
      <col style="width: 80px" />

      <!-- Требуемое время готовности -->
      <col
        v-if="props.typeWorking === StockOrderType.metall"
        style="width: 90px"
      />

      <!-- Заказано на складе  -->
      <col style="width: 80px" />

      <!-- Запланировано по ПЗ -->
      <col style="width: 80px" />

      <!-- Доступно к планированиюю -->
      <col style="width: 80px" />

      <!-- Опрации -->
      <!-- Дефицит -->
      <col style="width: 80px" />

      <!-- Дефицит по ЗО -->
      <col style="width: 80px" />

      <!-- Дефицит по ПЗ -->
      <col v-if="typeWorking === StockOrderType.metall" style="width: 80px" />

      <!-- Общий дефицит по ПЗ -->
      <col v-if="typeWorking === StockOrderType.metall" style="width: 80px" />

      <!-- Время изгтовления 1 шт чч:мм -->
      <col style="width: 80px" />

      <!-- Потребность по ЗО -->
      <col style="width: 80px" />

      <!-- Свободное кол-во -->
      <col style="width: 80px" />

      <!-- СВОЕ кол-во -->
      <col style="width: 85px" />

      <!-- Время изготвления -->
      <col style="width: 80px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="CommonTable-Header-Columns">
        <YTableTh
          v-if="props.changePrioryIdx"
          class="common-table__th"
          data-testid="CommonTable-Header-Drag"
          data-tour-id="CommonTable-Column-Stolbec1-1"
        />
        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Delete"
          data-tour-id="CommonTable-Column-Stolbec2-2"
          style="cursor: pointer"
        >
          <div
            class="center_block checkbox_parent"
            data-testid="CommonTable-Row-Select-Container"
            @click.stop
          >
            <YCheckbox
              v-if="!props.deletePosition"
              data-testid="CommonTable-Row-Select-Checkbox"
              size="small"
              :disabled="isDisabledCheckAll"
              :model-value="state.isCheckedAll"
              @update:model-value="selectAllItem"
            />
            <div v-else>
              <ResetButton @click="deleteAllItem" />
            </div>
          </div>
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Popover"
          data-tour-id="CommonTable-Column-Stolbec3-3"
        />

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Number"
          data-tour-id="CommonTable-Column-Element-4"
          >№</YTableTh
        >

        <YTableTh
          v-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-NumberPT"
          data-tour-id="CommonTable-Column-NomerPzSborki-5"
          >Номер ПЗ сборки</YTableTh
        >

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Image"
          data-tour-id="CommonTable-Column-Izobrazhenie-6"
          >Изображение</YTableTh
        >

        <YTableTh
          v-if="props.typeWorking === StockOrderType.ass"
          class="common-table__th"
          data-testid="CommonTable-Header-Product"
          data-tour-id="CommonTable-Column-Tip-7"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Article"
          data-tour-id="CommonTable-Column-Oboznachenie-8"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-Name"
          data-tour-id="CommonTable-Column-Naimenovanie-9"
          >Наименование</YTableTh
        >

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-OrderNumber"
          data-tour-id="CommonTable-Column-ZakazaPokupatelya-10"
        >
          № Заказа покупателя
        </YTableTh>

        <TableThSort
          v-if="typeWorking === StockOrderType.metall && props.sortable"
          v-model="
            state.sortThColumns[
              ProductionTaskPlanSortField.calculatedCreateTime
            ].sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-RequiredTimeToReady"
          data-tour-id="CommonTable-Column-TrebuemoeVremyaGotovnosti-11"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.calculatedCreateTime)
          "
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Требуемое время готовности"
            position="top-center"
          >
            Требуемое время готовности
          </YTooltip>
        </TableThSort>

        <YTableTh
          v-else-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-RequiredTimeToReady"
          data-tour-id="CommonTable-Column-TrebuemoeVremyaGotovnosti-11"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Требуемое время готовности"
            position="top-center"
          >
            Требуемое время готовности
          </YTooltip>
        </YTableTh>

        <TableThSort
          v-if="props.sortable"
          v-model="
            state.sortThColumns[ProductionTaskPlanSortField.ordered].sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-Ordered"
          data-tour-id="CommonTable-Column-ZakazanoNaSklade-12"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.ordered)
          "
        >
          Заказано на складе
        </TableThSort>

        <YTableTh
          v-else
          class="common-table__th"
          data-testid="CommonTable-Header-Ordered"
          data-tour-id="CommonTable-Column-ZakazanoNaSklade-12"
        >
          Заказано на складе
        </YTableTh>

        <TableThSort
          v-if="props.sortable"
          v-model="
            state.sortThColumns[ProductionTaskPlanSortField.orderedByProduction]
              .sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-PlannedByPZ"
          data-tour-id="CommonTable-Column-ZaplanirovanoPoPz-13"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.orderedByProduction)
          "
        >
          Запланировано по ПЗ
        </TableThSort>

        <YTableTh
          v-else
          class="common-table__th"
          data-testid="CommonTable-Header-PlannedByPZ"
          data-tour-id="CommonTable-Column-ZaplanirovanoPoPz-13"
        >
          Запланировано по ПЗ
        </YTableTh>

        <TableThSort
          v-if="props.sortable"
          v-model="
            state.sortThColumns[ProductionTaskPlanSortField.maxAvailable]
              .sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-AvailableForPZ"
          data-tour-id="CommonTable-Column-DostupnoKPlanirovaniyuPoPz-14"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.maxAvailable)
          "
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Доступно к планированию по ПЗ"
            position="top-center"
          >
            Доступно к планированию по ПЗ
          </YTooltip>
        </TableThSort>

        <YTableTh
          v-else
          class="common-table__th"
          data-testid="CommonTable-Header-AvailableForPZ"
          data-tour-id="CommonTable-Column-DostupnoKPlanirovaniyuPoPz-14"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Доступно к планированию по ПЗ"
            position="top-center"
          >
            Доступно к планированию по ПЗ
          </YTooltip>
        </YTableTh>

        <TableThSort
          v-if="props.sortable"
          v-model="
            state.sortThColumns[ProductionTaskPlanSortField.deficit].sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-Deficit"
          data-tour-id="CommonTable-Column-Deficit-15"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.deficit)
          "
        >
          Дефицит
        </TableThSort>

        <YTableTh
          v-else
          class="common-table__th"
          data-testid="CommonTable-Header-Deficit"
          data-tour-id="CommonTable-Column-Deficit-15"
        >
          Дефицит
        </YTableTh>

        <TableThSort
          v-if="props.sortable"
          v-model="
            state.sortThColumns[ProductionTaskPlanSortField.shipmentDeficit]
              .sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitBySO"
          data-tour-id="CommonTable-Column-DeficitPoZo-16"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.shipmentDeficit)
          "
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Дефицит по заказам на отгрузку"
            position="top-center"
          >
            Дефицит по ЗО
          </YTooltip>
        </TableThSort>

        <YTableTh
          v-else
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitBySO"
          data-tour-id="CommonTable-Column-DeficitPoZo-16"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Дефицит по заказам на отгрузку"
            position="top-center"
          >
            Дефицит по ЗО
          </YTooltip>
        </YTableTh>

        <TableThSort
          v-if="typeWorking === StockOrderType.metall && props.sortable"
          v-model="
            state.sortThColumns[
              ProductionTaskPlanSortField.productionTaskDeficit
            ].sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitByPT"
          data-tour-id="CommonTable-Column-DeficitPoPz-17"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(ProductionTaskPlanSortField.productionTaskDeficit)
          "
        >
          Дефицит по ПЗ
        </TableThSort>

        <YTableTh
          v-else-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-DeficitByPT"
          data-tour-id="CommonTable-Column-DeficitPoPz-17"
        >
          Дефицит по ПЗ
        </YTableTh>

        <TableThSort
          v-if="typeWorking === StockOrderType.metall && props.sortable"
          v-model="
            state.sortThColumns[
              ProductionTaskPlanSortField.globalProductionTaskDeficit
            ].sortDesc
          "
          class="common-table__th"
          data-testid="CommonTable-Header-TotalDeficit"
          data-tour-id="CommonTable-Column-ObschiiDeficitPoPz-18"
          :disabled="props.isLoading || props.isPaginating"
          @unmount-change="
            handleChangeSort(
              ProductionTaskPlanSortField.globalProductionTaskDeficit
            )
          "
        >
          Общий дефицит по ПЗ
        </TableThSort>

        <YTableTh
          v-else-if="typeWorking === StockOrderType.metall"
          class="common-table__th"
          data-testid="CommonTable-Header-TotalDeficit"
          data-tour-id="CommonTable-Column-ObschiiDeficitPoPz-18"
        >
          Общий дефицит по ПЗ
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-ProductionTime"
          data-tour-id="CommonTable-Column-VremyaIzgotovleniya1ShtChMin-19"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Время изготовления 1 шт чч:мм"
            position="top-center"
          >
            Время изготовления &ensp;1 шт чч:мм
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-DemandBySO"
          data-tour-id="CommonTable-Column-PotrebnostPoZo-20"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Потребность по заказам покупателя"
            position="top-center"
          >
            Потребность по ЗО
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-FreeQauntity"
          data-tour-id="CommonTable-Column-SvobodnoeKolVo-21"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-MyQuantity"
          data-tour-id="CommonTable-Column-SvoeKolVo-22"
        >
          СВОЕ кол-во
        </YTableTh>

        <YTableTh
          class="common-table__th"
          data-testid="CommonTable-Header-MyProductionTime"
          data-tour-id="CommonTable-Column-VremyaIzgotovleniyaSvoeChMin-23"
        >
          <YTooltip
            class="common-table__tooltip"
            hint="Время изготовления СВОЕ чч:мм"
            position="top-right"
          >
            Время изготовления СВОЕ чч:мм
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search v-if="!props.deletePosition">
      <YSearch
        v-model="state.searchValue"
        class="common-table__search"
        data-testid="CommonTable-Thead-SearchInput"
        data-tour-id="CommonTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"
        placeholder="Поиск по обозначению и наименованию"
        style="width: 580px"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="td-row"
          :data-testid="`CommonTable-SkeletonRow${row}`"
        >
          <YTableTd
            v-for="(columnType, columnIndex) in skeletonColumns"
            :key="columnIndex"
            class="center"
            :data-testid="`CommonTable-SkeletonRow${row}-Cell${columnIndex}`"
          >
            <YSkeleton
              class="common-table__skeleton"
              :class="{
                'common-table__skeleton_image': columnType === 'image'
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <Draggable
        v-else
        v-bind="productionQueueDragOptions"
        class="table-yui-kit__body"
        group="operations"
        handle=".drag-handle"
        item-key="id"
        style="display: contents"
        tag="tbody"
        :disabled="!props.changePrioryIdx"
        :list="state.items"
        :move="dragleavePriory"
        @end="stopQueueDrag"
        @start="startQueueDrag"
        @unchoose="stopQueueDrag"
      >
        <template #item="{ element: item, index: inx }">
          <YTableRow
            class="td-row production-queue-drag-compact-row"
            :data-testid="`CommonTable-Row${item.id}`"
            @click="handleRowSelectionClick($event, inx)"
          >
            <template v-if="!props.deletePosition || item.isSelected">
              <YTableTd
                v-if="props.changePrioryIdx"
                class="drag-handle"
                data-testid="CommonTable-Row-Select"
                :class="{ 'drag-handle_active': props.changePrioryIdx }"
              >
                <div class="center_block" style="height: 100%">
                  <YIcon color="var(--text-light-color)" name="move" />
                </div>
              </YTableTd>

              <YTableTd class="center" data-testid="CommonTable-Row-Select">
                <div
                  class="center_block checkbox_parent"
                  data-testid="CommonTable-Row-Select-Container"
                  @click.stop
                >
                  <YTooltip
                    v-if="!props.deletePosition"
                    hint="Вы не можете ставить значение меньше единицы"
                    position="top-left"
                    :is-can-show="
                      !props.alwaysEnableSelection && !item.myQuantity
                    "
                  >
                    <YCheckbox
                      data-testid="CommonTable-Row-Select-Checkbox"
                      size="small"
                      :disabled="!isItemSelectable(item)"
                      :model-value="item.isSelected"
                      @update:model-value="toggleEntity(inx)"
                    />
                  </YTooltip>

                  <YIcon
                    v-else
                    class="production-queue-drag-keep-control"
                    height="20px"
                    name="delete-small"
                    style="color: red"
                    width="20px"
                    @click="toggleEntity(inx)"
                  />
                </div>
              </YTableTd>

              <YTableTd
                data-testid="CommonTable-Row-Popover"
                @click.stop="togglePopover(item.id, $event)"
              >
                <div class="center_block">
                  <ActionPopover
                    data-testid="CommonTable-Row-Popover-Popover"
                    tooltip="Список заказов и др."
                    :is-show="statePopovers.popoverOpen[item.id]"
                    :options="getItemPopovers(item)"
                    @click.stop="togglePopover(item.id, $event)"
                    @close="closePopover(item.id)"
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-Number"
                style="padding: 0"
              >
                {{ inx + 1 }}
              </YTableTd>

              <!-- Номер ПЗ -->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-Number"
              >
                <ProductionTaskNumber
                  v-if="item.productionTaskId"
                  :production-task-id="item.productionTaskId"
                />
                <span v-else>-</span>
              </YTableTd>

              <!-- Изображение -->
              <YTableTd class="center" data-testid="CommonTable-Row-Image">
                <TableImage
                  class="common-table__image"
                  :ava-alt="item?.entity?.name"
                  :ava-path="item?.entity?.ava_path"
                />
              </YTableTd>

              <!-- Тип -->
              <YTableTd
                v-if="props.typeWorking === StockOrderType.ass"
                class="center"
                data-testid="CommonTable-Row-Path"
              >
                <div class="center_block">
                  <YBadges
                    type="contrast-blue"
                    disabled
                    :text="item.typeIzd == IzdType.product ? 'ИЗД' : 'СБ'"
                  />
                </div>
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                v-permission-disabled="
                  getCatalogEntityViewPermission(item.typeIzd || item.type_izd)
                "
                data-testid="CommonTable-Row-Article"
                :class="{
                  color_red: !item.shipment
                }"
                @dblclick="openInformationModal(item)"
              >
                {{
                  item.type_izd === IzdType.product
                    ? item.entity?.articl
                    : item.entity?.designation
                }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                v-permission-disabled="
                  getCatalogEntityViewPermission(item.typeIzd || item.type_izd)
                "
                class="common-table__td-name"
                data-testid="CommonTable-Row-Name"
                @click.stop="openInformationModal(item)"
              >
                <TableNameCell
                  :attention="item.entity?.attention"
                  :description="item.entity?.description"
                  :discontinued="item.entity?.discontinued"
                  :footer-data-testid="`CommonTable-Row-Name-Footer`"
                  :is-ordered-by-stock-order="item?.isOrderedByStockOrder"
                  :is-show-readness="true"
                  :operations="showOperationLength(item.entity)"
                  :readness="item.precentCreated || 0"
                  @unmount-click-operation="openOperationPath(item)"
                >
                  {{ item.entity?.name }}
                </TableNameCell>
              </YTableTd>

              <!-- № заказа покупателя -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-UrgencyDate"
              >
                {{ item?.shipment?.number_order || '-' }}
              </YTableTd>

              <!-- Требуемое время готовности -->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                class="center"
                data-testid="CommonTable-Row-requiredTimeToReady"
                :class="{
                  link: item.actualStartTime
                }"
                @click="handleClickOnRequiredTime(item)"
              >
                {{
                  item.actualStartTime
                    ? getLocalDateAndTime(item.actualStartTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Заказано -->
              <YTableTd class="center" data-testid="CommonTable-Row-Ordered">
                {{ moreMinNull(item.kolvo_shipments - item.kolvo_create) }}
              </YTableTd>

              <!-- Запланировано по ПЗ -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-PlannedByPZ"
              >
                <span>{{ item.countByProductionTask }}</span>
              </YTableTd>

              <!-- Доступно к планированию по ПЗ -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-AvailableForPZ"
              >
                {{ item.maxAvailable || 0 }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                v-number-colored
                class="center"
                data-testid="CommonTable-Row-Deficit"
              >
                {{ item.entity?.deficit }}
              </YTableTd>

              <!-- Дефицит по заказам склада-->
              <YTableTd
                v-number-colored
                class="center"
                data-testid="CommonTable-Row-DeficitBySO"
              >
                {{ item.shipmentDeficit }}
              </YTableTd>

              <!-- Дефицит по ПЗ-->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                v-number-colored
                class="center"
                data-testid="CommonTable-Row-Deficit"
              >
                {{ item.productionTaskDeficit || 0 }}
              </YTableTd>

              <!-- Общий дефицит по ПЗ-->
              <YTableTd
                v-if="typeWorking === StockOrderType.metall"
                v-number-colored
                class="center"
                data-testid="CommonTable-Row-Deficit"
              >
                {{ item.globalProductionTaskDeficit || 0 }}
              </YTableTd>

              <!-- Время изготовления 1 шт чч:мм -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-ProductionTime"
              >
                {{ getTimeMinutes(item.operationExecutionTime) }}
              </YTableTd>

              <!-- Потребность по заказам склада -->
              <YTableTd class="center" data-testid="CommonTable-Row-DemandBySO">
                {{ item.shipmentNeedsTotal || 0 }}
              </YTableTd>

              <!-- Свободное кол-во -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-FreeQuantity"
              >
                {{ item.freeQuantity }}
              </YTableTd>

              <!-- Свое кол-во -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-MyQuantity"
                data-ignore-row-selection
                @click.stop
                @mousedown.stop
              >
                <YInputNumber
                  v-model="item.myQuantity"
                  class="secondary common-table__input"
                  size="small"
                  is-integer
                  :max="item.maxAvailable"
                  :min="0"
                />
              </YTableTd>

              <!-- Время изготовления СВОЕГО КОЛ-ВО -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-MyProductionTime"
              >
                {{
                  getTimeMinutes(
                    timeComplitedForOperations(
                      item.entity?.techProcesses?.operations || [],
                      item.myQuantity
                    )
                  )
                }}
              </YTableTd>
            </template>
          </YTableRow>
        </template>
      </Draggable>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        class="td-row"
        data-testid="CommonTable-PaginationSkeletonRow"
      >
        <YTableTd
          v-for="(columnType, columnIndex) in skeletonColumns"
          :key="columnIndex"
          class="center"
          :data-testid="`CommonTable-PaginationSkeletonCell${columnIndex}`"
        >
          <YSkeleton
            class="common-table__skeleton"
            :class="{
              'common-table__skeleton_image': columnType === 'image'
            }"
          />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalOperationPathMetaloworking
          v-if="typeWorking === StockOrderType.metall"
          :data-testid="`CommonTable-ModalOperationPathMetaloworking${state.metalloworkingId}`"
          :metaloworking-id="state.metalloworkingId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalOperationPath
          v-if="typeWorking === StockOrderType.ass"
          :assemble-id="state.assemblyId"
          :data-testid="`CommonTable-ModalOperationPath${state.assemblyId}`"
          :open="state.isShowAssembleOpearationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectEntityId"
          :data-testid="`CommonTable-ModalCbed${state.selectEntityId}`"
          :open="state.isShowCbedModal"
          @unmount-change-techprocess="unmountChangeTechprocess"
          @unmount-close="unmountCloseModal"
        />
        <ModalProduct
          :id="state.selectEntityId"
          :data-testid="`CommonTable-ModalProduct${state.selectEntityId}`"
          :open="state.isShowProductModal"
          @unmount-change-techprocess="unmountChangeTechprocess"
          @unmount-close="unmountCloseModal"
        />
        <ModalDetal
          :id="state.selectEntityId"
          :data-testid="`CommonTable-ModalDetal${state.selectEntityId}`"
          :open="state.isShowDetalModal"
          @unmount-change-techprocess="unmountChangeTechprocess"
          @unmount-close="unmountCloseModal"
        />
        <ModalShipmentsToIzed
          :id="state.selectEntityId"
          :data-testid="`CommonTable-ModalShipmentsToIzed${state.selectEntityId}`"
          :open="state.isShowOrders"
          :type="state.typeForShipment"
          @unmount-close="unmountCloseModal"
        />
        <ModalDescription
          :data-testid="`CommonTable-ModalDescription${state.selectEntityId}`"
          :open="state.isShowDescription"
          :parametrs="state.selectDescription"
          @unmount-close="unmountCloseModal"
        />
        <ModalAttachFileComponent
          v-model="state.selectedDocuments"
          :data-testid="`CommonTable-ModalAttachFileComponent${state.selectEntityId}`"
          :open="state.isShowDocument"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { computed, reactive, useTemplateRef, watch } from 'vue';
import { Table } from '@pksep/yui';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { useUsersStore } from '@/stores/users';
import {
  ICommonTableEmits,
  ICommonTableProps,
  IProductionTaskPlanSortColumn,
  IProductionTaskPlanSortItem,
  ProductionTaskPlanSortField
} from './interfaces/common-table';
import { IProductionTaskItem } from './interfaces/production-task-extenstions';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import {
  EntityTypes,
  IzdType,
  ModelTechProcess,
  ModuleInclude,
  moreMinusNum,
  movingPositionsInArray,
  StockOrderType,
  timeComplitedForOperations
} from '@pksep/zod-shared';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import usePopover from '@/extensions/popover/use-popover';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import Draggable from 'vuedraggable';
import ResetButton from '@/UI/ResetButton.vue';
import { getTimeMinutes } from '@/utils/date/default-date';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableImage from '@/UI/TableImage.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const usersStore = useUsersStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const props = withDefaults(defineProps<ICommonTableProps>(), {
  sortable: false
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const {
  productionQueueDragOptions,
  isPaginationSuspended,
  startQueueDrag,
  stopQueueDrag
} = useProductionQueueDrag(
  () => tableRef.value?.scrollWrapperRef?.slotRef,
  () => Boolean(props.changePrioryIdx && !props.isLoading)
);

const SKELETON_ROWS_COUNT = 15;

const emits = defineEmits<ICommonTableEmits>();

const sortThColumns = reactive<
  Record<ProductionTaskPlanSortField, IProductionTaskPlanSortColumn>
>({
  [ProductionTaskPlanSortField.calculatedCreateTime]: {
    sortField: ProductionTaskPlanSortField.calculatedCreateTime,
    sortDesc: props.typeWorking === StockOrderType.metall ? false : undefined,
    number: props.typeWorking === StockOrderType.metall ? 1 : 0
  },
  [ProductionTaskPlanSortField.ordered]: {
    sortField: ProductionTaskPlanSortField.ordered,
    sortDesc: undefined,
    number: 0
  },
  [ProductionTaskPlanSortField.orderedByProduction]: {
    sortField: ProductionTaskPlanSortField.orderedByProduction,
    sortDesc: undefined,
    number: 0
  },
  [ProductionTaskPlanSortField.maxAvailable]: {
    sortField: ProductionTaskPlanSortField.maxAvailable,
    sortDesc: true,
    number: props.typeWorking === StockOrderType.metall ? 2 : 1
  },
  [ProductionTaskPlanSortField.deficit]: {
    sortField: ProductionTaskPlanSortField.deficit,
    sortDesc: undefined,
    number: 0
  },
  [ProductionTaskPlanSortField.shipmentDeficit]: {
    sortField: ProductionTaskPlanSortField.shipmentDeficit,
    sortDesc: undefined,
    number: 0
  },
  [ProductionTaskPlanSortField.productionTaskDeficit]: {
    sortField: ProductionTaskPlanSortField.productionTaskDeficit,
    sortDesc: undefined,
    number: 0
  },
  [ProductionTaskPlanSortField.globalProductionTaskDeficit]: {
    sortField: ProductionTaskPlanSortField.globalProductionTaskDeficit,
    sortDesc: undefined,
    number: 0
  }
});

const state = reactive({
  items: computed(() => props.items),
  sortThColumns,
  metalloworkingId: null,
  isShowMetalloworkinOperationModal: false,
  assemblyId: null,
  isShowAssembleOpearationModal: null,
  isShowDetalModal: false,
  isShowDocument: false,
  isShowDescription: false,
  isCheckedAll: false,

  selectEntityId: null,
  isShowCbedModal: false,
  isShowProductModal: false,

  screenY: 0,

  typeForShipment: null,
  isShowOrders: false,
  searchValue: props.searchValue || '',
  selectedDocuments: [],
  selectDescription: '',
  watchUsersPosition: computed(() =>
    usersStore.getUsers.map(user => {
      return {
        ...user,
        positions: []
      };
    })
  ),
  entiesToStartProduction: 0
});

/**
 * Передает запрос повторной загрузки владельцу данных таблицы.
 */
const unmountRefresh = (): void => {
  // Родитель повторяет запрос с сохраненными параметрами страницы и фильтров.
  emits('unmount-refresh');
};

/** Возвращает активные правила сортировки с внутренним приоритетом. */
const getActiveSortColumns = (): IProductionTaskPlanSortColumn[] => {
  // Неактивное состояние undefined означает возврат к сортировке по умолчанию.
  return Object.values(state.sortThColumns).filter(item =>
    isSortDescActive(item.sortDesc)
  );
};

/** Возвращает следующий номер приоритета для новой активной сортировки. */
const getNextSortNumber = (): number => {
  // Новое поле применяется после уже выбранных пользователем правил.
  return Math.max(0, ...getActiveSortColumns().map(item => item.number)) + 1;
};

/** Перенумеровывает активные правила без пропусков в приоритетах. */
const normalizeSortNumbers = (): void => {
  const activeColumns = getActiveSortColumns().sort((first, second) => {
    // Нулевой приоритет новой колонки временно располагается последним.
    const firstNumber =
      first.number === 0 ? Number.MAX_SAFE_INTEGER : first.number;
    const secondNumber =
      second.number === 0 ? Number.MAX_SAFE_INTEGER : second.number;

    return firstNumber - secondNumber;
  });

  activeColumns.forEach((item, index) => {
    // API ожидает правила в том же порядке, в котором их включил пользователь.
    item.number = index + 1;
  });
};

/** Возвращает API-контракт активных правил без внутреннего приоритета. */
const getSortItemsForEmit = (): IProductionTaskPlanSortItem[] => {
  // Поле number используется только состоянием заголовков таблицы.
  return getActiveSortColumns()
    .sort((first, second) => first.number - second.number)
    .map(item => ({
      sortField: item.sortField,
      sortDesc: item.sortDesc
    }));
};

/**
 * Обновляет приоритет изменённого заголовка и передаёт сортировку владельцу данных.
 * @param sortField Поле, направление которого изменил пользователь.
 */
const handleChangeSort = (sortField: ProductionTaskPlanSortField): void => {
  const sortColumn = state.sortThColumns[sortField];

  if (isSortDescActive(sortColumn.sortDesc) && sortColumn.number === 0) {
    // Новая активная колонка получает следующий свободный приоритет.
    sortColumn.number = getNextSortNumber();
  }

  if (!isSortDescActive(sortColumn.sortDesc)) {
    // Сброшенная колонка больше не участвует в отправляемом массиве.
    sortColumn.number = 0;
  }

  normalizeSortNumbers();
  emits('unmount-sort', getSortItemsForEmit());
};

/**
 * Возвращает типы skeleton-ячеек в том же количестве, что и реальные колонки.
 */
const skeletonColumns = computed((): string[] => {
  const columns: string[] = [];

  // В таблице выбранных позиций добавляется колонка drag-handle.
  if (props.changePrioryIdx) columns.push('default');

  // Служебные колонки: checkbox/delete, popover и порядковый номер.
  columns.push('default', 'default', 'default');

  // Для металлообработки перед изображением есть номер связанного ПЗ сборки.
  if (props.typeWorking === StockOrderType.metall) columns.push('default');

  // Skeleton изображения должен совпадать с размером обычной картинки.
  columns.push('image');

  // Для сборки отображается отдельная колонка типа позиции.
  if (props.typeWorking === StockOrderType.ass) columns.push('default');

  // Общие контентные колонки после изображения.
  columns.push(...Array.from({ length: 13 }, () => 'default'));

  if (props.typeWorking === StockOrderType.metall) {
    // Металлообработка добавляет требуемое время и два столбца дефицита по ПЗ.
    columns.push('default', 'default', 'default');
  }

  return columns;
});

/**
 * Определяет доступность выбора строки с учетом сценария таблицы.
 * @param item - Позиция производственного задания.
 * @returns Доступность чекбокса строки.
 */
const isItemSelectable = (item: IProductionTaskItem): boolean => {
  // При разделении промежуточное количество не должно блокировать чекбокс.
  if (props.alwaysEnableSelection) return true;

  // Обычное создание ПЗ сохраняет прежние ограничения доступного количества.
  return item.myQuantity >= 1 && Boolean(item.maxAvailable);
};

const isDisabledCheckAll = computed(
  () =>
    props.isLoading || props.isPaginating || !state.items.some(isItemSelectable)
);

watch(
  () => state.items,
  (newVal, oldVal) => {
    if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
      state.entiesToStartProduction = state.items.reduce((quantity, item) => {
        return isItemSelectable(item) ? quantity + 1 : quantity;
      }, 0);
    }
  }
);

watch(
  () => props.items,
  () => {
    setCheckAll();
  }
);

watch(
  () => props.searchValue,
  (): void => {
    // Восстанавливаем значение поиска после инициализации фильтров из query.
    state.searchValue = props.searchValue || '';
  }
);

const setCheckAll = (): void => {
  const isExistActiveItems = state.items.some(isItemSelectable);

  if (isExistActiveItems) {
    state.isCheckedAll = state.items.every(
      item => item.isSelected || !isItemSelectable(item)
    );
  } else {
    state.isCheckedAll = false;
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOpearationModal = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowDocument = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.selectEntityId = null;

  state.metalloworkingId = null;
};

/** Обновляет техпроцесс только у строки открытой карточки сущности. */
const unmountChangeTechprocess = (techProcess: ModelTechProcess): void => {
  const item = state.items.find(
    item => item.entity?.id === state.selectEntityId
  );

  if (!item) return;

  item.entity.techProcesses = techProcess;
};

/**
 * Открывает список заказов по требуемой дате производственной сущности.
 * @param item - Строка таблицы создания ПЗ.
 */
const handleClickOnRequiredTime = (item: any): void => {
  // Без рассчитанного старта список заказов не открываем.
  if (!item.actualStartTime) return;

  // Идентификатор берём из связи строки с конкретным типом сущности.
  const entityId = item.cbed_id || item.product_id || item.detal_id;
  if (!entityId) return;

  // Определяем тип сущности для «Списка заказов».
  state.typeForShipment = item.cbed_id
    ? EntityTypes.cbed
    : item.product_id
      ? EntityTypes.product
      : EntityTypes.detal;
  state.selectEntityId = entityId;
  state.isShowOrders = true;
};

const showOperationLength = (entity): number =>
  entity?.techProcesses?.operations?.length || 0;

const openOperationPath = (item): void => {
  if (!item.entity?.techProcesses.operations)
    return showMessage('', 'Нет Технологического процесса!', 'w');

  if (item.detal_id) {
    state.metalloworkingId = item.id;
    state.isShowMetalloworkinOperationModal = true;
  } else {
    state.assemblyId = item.id;
    state.isShowAssembleOpearationModal = true;
  }
};

const toggleEntity = (index: number): void => {
  if (!isItemSelectable(state.items[index])) return;

  state.items[index].isSelected = !state.items[index].isSelected;

  setCheckAll();

  emitSelectPosition();
};

/**
 * Переключает выбор строки только при клике вне интерактивной ячейки количества.
 * @param event - Событие клика по строке таблицы.
 * @param index - Индекс позиции в текущем списке.
 */
const handleRowSelectionClick = (event: MouseEvent, index: number): void => {
  // В таблице удаления выбор строки по клику изначально отключён.
  if (props.deletePosition) return;

  // Поле «СВОЕ кол-во» управляет только количеством и не меняет чекбоксы.
  const eventTarget = event.target;
  if (
    eventTarget instanceof Element &&
    eventTarget.closest('[data-ignore-row-selection]')
  ) {
    return;
  }

  // Остальная площадь строки сохраняет существующее переключение выбора.
  toggleEntity(index);
};

const selectAllItem = (): void => {
  const newVal = !state.isCheckedAll;

  if (state.entiesToStartProduction >= 100 && newVal)
    return showMessage(
      '',
      'Позиций слишком много, нельзя выбрать более 100 позиций сразу',
      'w'
    );

  for (const item of state.items) {
    if (isItemSelectable(item)) {
      item.isSelected = newVal;
    }
  }

  emitSelectPosition();
};

const deleteAllItem = (): void => {
  for (const item of state.items) {
    if (item.myQuantity >= 1) {
      item.isSelected = false;
    }
  }

  emitSelectPosition();
};

const emitSelectPosition = (): void => {
  emits('unmount-change-position', state.items);
};

/**
 * Открывает штатную модалку краткой информации производственной сущности.
 * @param item - Строка доступной либо выбранной позиции ПЗ.
 */
const openInformationModal = (item): void => {
  // Без сущности и её идентификатора модалка не сможет загрузить данные.
  const { entity } = item;
  if (!entity?.id) return showMessage('', 'Произошла ошибка при открытии', 'w');

  // Обе формы поля типа встречаются в обычном создании и разделении ПЗ.
  const entityType = item.typeIzd || item.type_izd;
  if (!canViewCatalogEntity(entityType)) return;

  state.selectEntityId = entity.id;

  if (entityType === IzdType.cbed) {
    state.isShowCbedModal = true;
    return;
  }

  if (entityType === IzdType.product) {
    state.isShowProductModal = true;
    return;
  }

  // Деталь является явным типом либо fallback для старых строк металлообработки.
  state.isShowDetalModal = true;
};

const dragleavePriory = (event, inx: number): void => {
  const movingData = {
    items: state.items,
    inx,
    positionTo: event.positionTo
  };
  if (state.screenY && event.screenY) {
    if (state.screenY > event.screenY) {
      movingData.positionTo = 'top';
      state.items = movingPositionsInArray(movingData);
    }
    if (state.screenY < event.screenY) {
      movingData.positionTo = 'bottom';
      state.items = movingPositionsInArray(movingData);
    }
  }

  state.screenY = 0;
};

const moreMinNull = (num: number): number => moreMinusNum(num);

const getItemPopovers = (item: any) => {
  return [
    {
      value: 'Список заказов',
      permission: ORDERS_LIST_VIEW_POLICY,
      function: () => {
        state.selectEntityId = item.entity.id;
        state.typeForShipment = item.typeIzd;
        state.isShowOrders = true;
      }
    },
    {
      value: 'Документы',
      function: async () => {
        try {
          if (item.typeIzd === EntityTypes.detal) {
            const { documents } = await detalStore.getOneDetal({
              id: item.entity.id,
              modelsInclude: [ModuleInclude.document]
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.cbed) {
            const { documents } = await cbedStore.fetchIncludesCbed({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.product) {
            const { documents } = await productStore.fetchIncludesProduct({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          }
          state.isShowDocument = true;
        } catch (error) {
          console.error(error);
        }
      }
    },
    {
      value: 'Примечание',
      function: () => {
        state.selectDescription = item.description;
        state.isShowDescription = true;
      }
    }
  ];
};

/** Передаёт обычную прокрутку, исключая перенос и восстановление после Esc. */
const callPagination = (event: Event): void => {
  // Перенос использует уже загруженные строки без добавления страниц и скелетонов.
  if (isPaginationSuspended.value) return;

  emits('scroll', event);
};

const handleSearch = (q: string): void => {
  emits('unmount-search', q);
};

defineExpose({
  setCheckAll
});
</script>

<style scoped>
.common-table.production-queue-drag-enabled {
  max-height: calc(100dvh - 300px);
}

:deep(.table__search-th) {
  height: 50px !important;
}

th.common-table__th {
  overflow-wrap: anywhere;
}

.common-table__td_deficit {
  color: var(--status-errorDark);
}

.common-table__tooltip {
  width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.common-table__search {
  position: sticky !important;
  left: 2px;
}

.common-table__image {
  --width: 86px;
  --height: 86px;
}

td.common-table__td-name {
  overflow: hidden;
  position: relative;
}

.common-table__skeleton {
  min-height: 20px;
  width: 100%;
}

.common-table__skeleton_image {
  height: 86px;
  margin: 0 auto;
  width: 86px;
}

.common-table__input {
  width: 100%;
}

:deep(
    fieldset.input-yui-kit.common-table__input
      .input-yui-kit__button-up:disabled
  ),
:deep(
    fieldset.input-yui-kit.common-table__input
      .input-yui-kit__button-down:disabled
  ) {
  background-color: var(--surface-disabled);
  color: var(--text-disabled);
  cursor: not-allowed;
  opacity: 0.35;
}
</style>
