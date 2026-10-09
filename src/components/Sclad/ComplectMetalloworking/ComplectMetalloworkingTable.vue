<template>
  <YTable
    class="complect-metalloworking-table"
    :data-testid="`${props.dataTestid}-Element-Modifier`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <!-- checkbox -->
      <col
        class="no-print"
        style="width: 50px; display: none"
        :data-testid="`${props.dataTestid}-Table-ColumnCheckbox`"
      />

      <!-- popover -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${props.dataTestid}-Table-ColumnPopover`"
      />

      <!-- № -->
      <col
        style="width: 40px"
        :class="{
          'no-print': !selectedColumns.has('number')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnNumber`"
      />

      <!-- Создать отметку -->
      <col
        class="no-print"
        style="width: 70px"
        :data-testid="`${props.dataTestid}-Table-ColumnCreateMark`"
      />

      <!-- Изображение -->
      <col
        style="width: 95px"
        :class="{
          'no-print': !selectedColumns.has('image')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnImage`"
      />

      <!-- Обозначение -->
      <col
        style="width: 140px"
        :class="{
          'no-print': !selectedColumns.has('designation')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnDesignation`"
      />

      <!-- Наименование -->
      <col
        style="width: 180px"
        :class="{
          'no-print': !selectedColumns.has('name')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnName`"
      />

      <!-- Заказано на складе -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('count')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCount`"
      />

      <!-- Заказано по ПЗ -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('orderedByProduction')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnOrderedByProduction`"
      />

      <!-- Просрочка начала работ,ч -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('startTimeDelay')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnStartTimeDelay`"
      />

      <!-- Просрочка расчётного начала работ, ч -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('calculatedStartTimeDelay')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCalculatedStartTimeDelay`"
      />

      <!-- Требуемое время готовности -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('calculatedCreateTime')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCalculatedCreateTime`"
      />

      <!-- Расчётная дата изготовления -->
      <col
        style="width: 110px"
        :class="{
          'no-print': !selectedColumns.has('calculateNeedsTime')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCalculateNeedsTime`"
      />

      <!-- Просрочка изготовления, ч -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('productionDelay')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnProductionDelay`"
      />

      <!-- Параметры заготовки -->
      <col
        style="width: 130px"
        :class="{
          'no-print': !selectedColumns.has('parametrs')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnParametrs`"
      />

      <!-- Заготовка -->
      <col
        style="width: 120px"
        :class="{
          'no-print': !selectedColumns.has('material')
        }"
        :data-testid="`${props.dataTestid}-Table-Columnmaterial`"
      />

      <!-- Предыдущая операция -->
      <col
        style="width: 134px"
        :class="{
          'no-print': !selectedColumns.has('prevOperation')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnPrevOperation`"
      />

      <!-- Статус -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !selectedColumns.has('status')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnStatus`"
      />

      <!-- Сделано, шт -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('complited')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnComplited`"
      />

      <!-- Осталось, шт -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('remaining')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnRemaining`"
      />

      <!-- Норма времени -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('standartTime')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnStandartTime`"
      />

      <!-- Дата исполнения -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('dataExecution')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnDataExecution`"
      />

      <!-- Исполнитель -->
      <col
        style="width: 140px"
        :class="{
          'no-print': !selectedColumns.has('executer')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnExecuter`"
      />

      <!-- Отработано -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !selectedColumns.has('worked')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnWorked`"
      />

      <!-- Следущая операция -->
      <col
        style="width: 160px"
        :class="{
          'no-print': !selectedColumns.has('nextOperation')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnNextOperation`"
      />
    </template>

    <template #head>
      <YHeadTableRow
        class="complect-metalloworking-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow-Element-Modifier`"
      >
        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_checkbox no-print"
          style="display: none"
          :data-testid="`${props.dataTestid}-ThCheckbox-Element-Modifier`"
        >
          <div class="complect-metalloworking-table__wrapper">
            <YCheckbox
              v-model="state.isTotalSelect"
              class="complect-metalloworking-table__checkbox"
              size="small"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_popover no-print"
          data-tour-id="ComplectMetalloworkingTable-Column-Stolbec2-2"
          :data-testid="`${props.dataTestid}-ThPopover-Element-Modifier`"
        />

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_number"
          data-tour-id="ComplectMetalloworkingTable-Column-Element-3"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('number'),
            'no-print': !selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-ThNumber-Element-Modifier`"
        >
          №
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_create-mark no-print"
          data-tour-id="ComplectMetalloworkingTable-Column-SozdatOtmetku-4"
          :data-testid="`${props.dataTestid}-ThCreateMark-Element-Modifier`"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_image"
          data-tour-id="ComplectMetalloworkingTable-Column-Izobrazhenie-5"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('image'),
            'no-print': !selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-ThImage-Element-Modifier`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_designation"
          data-tour-id="ComplectMetalloworkingTable-Column-Oboznachenie-6"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('designation'),
            'no-print': !selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-ThDesignation-Element-Modifier`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_name"
          data-tour-id="ComplectMetalloworkingTable-Column-Naimenovanie-7"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('name'),
            'no-print': !selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-ThName-Element-Modifier`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_count"
          data-tour-id="ComplectMetalloworkingTable-Column-ZakazanoNaSklade-8"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('count'),
            'no-print': !selectedColumns.has('count')
          }"
          :data-testid="`${props.dataTestid}-ThCount-Element-Modifier`"
        >
          Заказано на складе
        </YTableTh>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.orderedByProduction]
              .sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_ordered-by-production"
          data-tour-id="TableOperation-ThOrderedByProduction"
          :class="{
            'complect-metalloworking-table__th_selected': selectedColumns.has(
              'orderedByProduction'
            ),
            'no-print': !selectedColumns.has('orderedByProduction')
          }"
          :data-testid="`${props.dataTestid}-ThOrderedByProduction-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.orderedByProduction)
          "
        >
          Заказано по ПЗ
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.startTimeDelay].sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_start-time-delay"
          data-tour-id="TableOperation-ThStartTimeDelay"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('startTimeDelay'),
            'no-print': !selectedColumns.has('startTimeDelay')
          }"
          :data-testid="`${props.dataTestid}-ThStartTimeDelay-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.startTimeDelay)
          "
        >
          Просрочка начала работ,ч
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[
              ProductionPlanSortField.calculatedStartTimeDelay
            ].sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_start-time-delay"
          data-tour-id="TableOperation-ThCalculatedStartTimeDelay"
          :class="{
            'complect-metalloworking-table__th_selected': selectedColumns.has(
              'calculatedStartTimeDelay'
            ),
            'no-print': !selectedColumns.has('calculatedStartTimeDelay')
          }"
          :data-testid="`${props.dataTestid}-ThCalculatedStartTimeDelay-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculatedStartTimeDelay)
          "
        >
          Просрочка расчётного начала работ, ч
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.calculatedCreateTime]
              .sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_calculated-create-time"
          data-tour-id="TableOperation-ThCalculatedCreateTime"
          :class="{
            'complect-metalloworking-table__th_selected': selectedColumns.has(
              'calculatedCreateTime'
            ),
            'no-print': !selectedColumns.has('calculatedCreateTime')
          }"
          :data-testid="`${props.dataTestid}-ThCalculatedCreateTime-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculatedCreateTime)
          "
        >
          Требуемое время готовности
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.calculateNeedsTime]
              .sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_calculate-needs-time"
          data-tour-id="TableOperation-ThCalculateNeedsTime"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('calculateNeedsTime'),
            'no-print': !selectedColumns.has('calculateNeedsTime')
          }"
          :data-testid="`${props.dataTestid}-ThCalculateNeedsTime-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculateNeedsTime)
          "
        >
          Расчётная дата изготовления
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.productionDelay]
              .sortDesc
          "
          class="complect-metalloworking-table__th complect-metalloworking-table__th_production-delay"
          data-tour-id="TableOperation-ThProductionDelay"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('productionDelay'),
            'no-print': !selectedColumns.has('productionDelay')
          }"
          :data-testid="`${props.dataTestid}-ThProductionDelay-Element-Modifier`"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.productionDelay)
          "
        >
          Просрочка изготовления, ч
        </TableThSort>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_patametrs"
          data-tour-id="ComplectMetalloworkingTable-Column-ParametryZagotovki-10"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('parametrs'),
            'no-print': !selectedColumns.has('parametrs')
          }"
          :data-testid="`${props.dataTestid}-ThParameters-Element-Modifier`"
        >
          Параметры заготовки
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_workpiece"
          data-tour-id="ComplectMetalloworkingTable-Column-Zagotovka-11"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('material'),
            'no-print': !selectedColumns.has('material')
          }"
          :data-testid="`${props.dataTestid}-ThWorkpiece-Element-Modifier`"
        >
          Заготовка
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_prev-operation"
          data-tour-id="ComplectMetalloworkingTable-Column-PredyduschayaOperaciya-12"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('prevOperation'),
            'no-print': !selectedColumns.has('prevOperation')
          }"
          :data-testid="`${props.dataTestid}-ThPrevOperation-Element-Modifier`"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_status"
          data-tour-id="ComplectMetalloworkingTable-Column-Status-13"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('status'),
            'no-print': !selectedColumns.has('status')
          }"
          :data-testid="`${props.dataTestid}-ThStatus-Element-Modifier`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_complited"
          data-tour-id="ComplectMetalloworkingTable-Column-SdelanoSht-14"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('complited'),
            'no-print': !selectedColumns.has('complited')
          }"
          :data-testid="`${props.dataTestid}-ThCompleted-Element-Modifier`"
        >
          Сделано, шт
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_remaining"
          data-tour-id="ComplectMetalloworkingTable-Column-OstalosSht-15"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('remaining'),
            'no-print': !selectedColumns.has('remaining')
          }"
          :data-testid="`${props.dataTestid}-ThRemaining-Element-Modifier`"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_standart-time"
          data-tour-id="ComplectMetalloworkingTable-Column-NormaVremeniChMin-16"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('standartTime'),
            'no-print': !selectedColumns.has('standartTime')
          }"
          :data-testid="`${props.dataTestid}-ThStandardTime-Element-Modifier`"
        >
          Норма времени <br />
          ч/мин
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_date-exexcution"
          data-tour-id="ComplectMetalloworkingTable-Column-DataIspolneniya-17"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('dataExecution'),
            'no-print': !selectedColumns.has('dataExecution')
          }"
          :data-testid="`${props.dataTestid}-ThDateExecution-Element-Modifier`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_executer"
          data-tour-id="ComplectMetalloworkingTable-Column-Ispolnitel-18"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('executer'),
            'no-print': !selectedColumns.has('executer')
          }"
          :data-testid="`${props.dataTestid}-ThExecutor-Element-Modifier`"
        >
          Исполнитель
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_worked"
          data-tour-id="ComplectMetalloworkingTable-Column-OtrabotanoChMin-19"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('worked'),
            'no-print': !selectedColumns.has('worked')
          }"
          :data-testid="`${props.dataTestid}-ThWorked-Element-Modifier`"
        >
          Отработано ч/мин
        </YTableTh>

        <YTableTh
          class="complect-metalloworking-table__th complect-metalloworking-table__th_next-operation"
          data-tour-id="ComplectMetalloworkingTable-Column-SleduschayaOperaciya-20"
          :class="{
            'complect-metalloworking-table__th_selected':
              selectedColumns.has('nextOperation'),
            'no-print': !selectedColumns.has('nextOperation')
          }"
          :data-testid="`${props.dataTestid}-ThNextOperation-Element-Modifier`"
        >
          Следущая операция
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="complect-metalloworking-table__search"
        data-tour-id="ComplectMetalloworkingTable-Filter-PoiskPoOboznacheniyuNaimenovaniyuIZagotovke-1"
        placeholder="Поиск по обозначению, наименованию и заготовке"
        show-history
        :data-testid="`${props.dataTestid}-Search-Element-Modifier`"
        @choosed="unmounSerach"
        @enter="unmounSerach"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow
          v-for="l in 10"
          :key="l"
          class="complect-metalloworking-table__row"
        >
          <YTableTd
            v-for="i in 14"
            :key="i"
            class="complect-metalloworking-table__td"
          >
            <YSkeleton class="complect-metalloworking-table__skeleton" />
          </YTableTd>

          <YTableTd class="complect-metalloworking-table__td">
            <TableZag is-loading :characteristics="{}" />
          </YTableTd>

          <YTableTd
            v-for="i in 10"
            :key="i"
            class="complect-metalloworking-table__td"
          >
            <YSkeleton class="complect-metalloworking-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, idx) in state.items"
          :key="item.id"
          class="complect-metalloworking-table__row"
          :data-testid="`${props.dataTestid}-Row-${item.id}`"
          @click="handleSelect(item, !item.isSelected)"
        >
          <!-- Checkbox -->
          <YTableTd
            class="complect-metalloworking-table__td no-print"
            style="display: none"
            :data-testid="`${props.dataTestid}-TdCheckbox-${item.id}`"
          >
            <div class="complect-metalloworking-table__wrapper">
              <YCheckbox
                v-model="item.isSelected"
                class="complect-metalloworking-table__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox-Element-Modifier`"
                @change="value => handleSelect(item, value)"
                @click.stop
              />
            </div>
          </YTableTd>

          <!-- Выбор действий -->
          <YTableTd
            class="complect-metalloworking-table__td no-print"
            :data-testid="`${props.dataTestid}-TdPopover-${item.id}`"
            @click.stop="togglePopover(idx, $event)"
          >
            <div class="complect-metalloworking-table__wrapper">
              <ActionPopover
                class="complect-metalloworking-table__popover"
                tooltip="Примечание и др."
                :data-testid="`${props.dataTestid}-Popover-Element-Modifier`"
                :is-show="statePopover.popoverOpen[idx]"
                :options="item.popover"
                @click.stop="togglePopover(idx, $event)"
                @close="closePopover(idx)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('number')
            }"
            :data-testid="`${props.dataTestid}-TdNumber-${item.id}`"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Создать отметку -->
          <YTableTd
            class="complect-metalloworking-table__td no-print"
            :data-testid="`${props.dataTestid}-TdCreateMark-${item.id}`"
            @click.stop="handleClickCreateMark(item)"
          >
            <div class="complect-metalloworking-table__wrapper">
              <YButton
                class="complect-metalloworking-table__button"
                type="secondary"
                :data-testid="`${props.dataTestid}-ButtonCreateMark-Element-Modifier`"
              >
                <YIcon
                  class="complect-metalloworking-table__icon"
                  height="16"
                  name="open-document"
                  width="16"
                  :data-testid="`${props.dataTestid}-IconCreateMark-Element-Modifier`"
                />
              </YButton>
            </div>
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            class="complect-metalloworking-table__td"
            :class="{
              'no-print': !selectedColumns.has('image')
            }"
            :data-testid="`${props.dataTestid}-TdImage-${item.id}`"
          >
            <TableImage
              class="complect-metalloworking-table__image"
              :ava-alt="item.name"
              :ava-path="item.image"
              :data-testid="`${props.dataTestid}-Image-Element-Modifier`"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="complect-metalloworking-table__td"
            :class="{
              'no-print': !selectedColumns.has('designation'),
              color_red: !item.shipmentId
            }"
            :data-testid="`${props.dataTestid}-TdDesignation-${item.id}`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="DETALS_VIEW_PERMISSION"
            class="complect-metalloworking-table__td complect-metalloworking-table__td_name link"
            :class="{
              'no-print': !selectedColumns.has('name')
            }"
            :data-testid="`${props.dataTestid}-TdName-${item.id}`"
            @click.stop="handleClickName(item.detalId)"
          >
            <TableNameCell
              class="complect-metalloworking-table__name"
              :attention="item.attention"
              :discontinued="item.discontinued"
              :footer-data-testid="`${props.dataTestid}-TdNameFooter-${item.id}`"
              :is-ordered-by-stock-order="item.isOrderedByStockOrder"
              :is-show-readness="false"
              :operations="item.operations"
              :readness="0"
              @unmount-click-operation="handleClickOperation(item.id)"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Кол-во, шт -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('count')
            }"
            :data-testid="`${props.dataTestid}-TdCount-${item.id}`"
          >
            {{ item.count }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('orderedByProduction')
            }"
            :data-testid="`${props.dataTestid}-TdOrderedByProduction-${item.id}`"
          >
            {{ item.orderedByProduction }}
          </YTableTd>

          <!-- Просрочка начала работ,ч -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('startTimeDelay'),
              color_red:
                typeof item.startTimeDelay === 'number' &&
                item.startTimeDelay < 0,
              color_green:
                typeof item.startTimeDelay === 'number' &&
                item.startTimeDelay >= 0
            }"
            :data-testid="`${props.dataTestid}-TdStartTimeDelay-${item.id}`"
          >
            {{
              typeof item.startTimeDelay === 'number'
                ? getTimeHoursFromMinutes(item.startTimeDelay)
                : '-'
            }}
          </YTableTd>

          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('calculatedStartTimeDelay'),
              color_red:
                typeof item.calculatedStartTimeDelay === 'number' &&
                item.calculatedStartTimeDelay < 0,
              color_green:
                typeof item.calculatedStartTimeDelay === 'number' &&
                item.calculatedStartTimeDelay >= 0
            }"
            :data-testid="`${props.dataTestid}-TdCalculatedStartTimeDelay-${item.id}`"
          >
            {{
              typeof item.calculatedStartTimeDelay === 'number'
                ? getTimeHoursFromMinutes(item.calculatedStartTimeDelay)
                : '-'
            }}
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('calculatedCreateTime')
            }"
            :data-testid="`${props.dataTestid}-TdCalculatedCreateTime-${item.id}`"
          >
            {{ getLocalDateAndTime(item.calculatedCreateTime, true) || '-' }}
          </YTableTd>

          <!-- Расчётная дата изготовления -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="[
              getAlertDateClass(
                item.calculateNeedsTime,
                item.calculatedCreateTime
              ),
              {
                'no-print': !selectedColumns.has('calculateNeedsTime'),
                color_red: getAlertIsNotExistMainTime(item.operationsArr)
              }
            ]"
            :data-testid="`${props.dataTestid}-TdCalculateNeedsTime-${item.id}`"
          >
            {{ getLocalDateAndTime(item.calculateNeedsTime, true) || '-' }}

            <TableTimeAttentionIcon
              v-if="
                getAlertDateClass(
                  item.calculateNeedsTime,
                  item.calculatedCreateTime
                )
              "
              class="complect-metalloworking-table__icon_time"
              :tooltip="
                getDateTooltip([
                  [
                    getAlertDateClass(
                      item.calculateNeedsTime,
                      item.calculatedCreateTime
                    ),
                    DateAlertMessage.latePlaned
                  ]
                ])
              "
            />

            <TableIsNotExistTimeIcon
              v-if="getAlertIsNotExistMainTime(item.operationsArr)"
              class="complect-metalloworking-table__icon complect-metalloworking-table__icon_not-exist"
            />
          </YTableTd>

          <!-- Просрочка изготовления, ч -->
          <YTableTd
            v-number-colored.isPositive
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('productionDelay')
            }"
            :data-testid="`${props.dataTestid}-TdProductionDelay-${item.id}`"
          >
            {{
              typeof item.productionDelay === 'number'
                ? getTimeHoursFromMinutes(item.productionDelay)
                : '-'
            }}
          </YTableTd>

          <!-- Параметры заготовки -->
          <YTableTd
            class="complect-metalloworking-table__td complect-metalloworking-table__td_parametrs"
            :class="{
              'no-print': !selectedColumns.has('parametrs')
            }"
            :data-testid="`${props.dataTestid}-TdParameters-${item.id}`"
          >
            <TableZag
              :characteristics="item.parametrs"
              :data-testid="`${props.dataTestid}-TableZag-Element-Modifier`"
            />
          </YTableTd>

          <!-- Заготовка -->
          <YTableTd
            class="complect-metalloworking-table__td"
            :class="{
              'no-print': !selectedColumns.has('material'),
              link: item.material
            }"
            :data-testid="`${props.dataTestid}-TdWorkpiece-${item.id}`"
            @click="handleClickMaterial(item)"
          >
            {{ item.material?.name }}
          </YTableTd>

          <!-- Операции -->

          <!-- Предыдущая операция -->
          <TableTdOperationExtension
            v-if="item.prevOperation"
            :id="item.prevOperation.id"
            class="complect-metalloworking-table__td complect-metalloworking-table__td-operation complect-metalloworking-table__td_prev-operation"
            :class="{
              'complect-metalloworking-table__td-operation_in-work':
                item?.prevOperation?.complited,
              'complect-metalloworking-table__td-operation_complited':
                item?.prevOperation?.complited >= item.prevOperation.total,
              'no-print': !selectedColumns.has('prevOperation')
            }"
            :count="item.prevOperation.total"
            :data-testid="`${props.dataTestid}-TdprevOperation-${item.id}`"
            :date-execute="item.prevOperation.dateExecute"
            :execution-time="item.prevOperation.executionTime"
            :finished-count="item.prevOperation.complited"
            :is-correct-date="item.prevOperation.isCorrectDate"
            :is-has-material="item.prevOperation.isHasMaterial"
            :is-show-material-info="item.prevOperation.idx === 1"
            :main-time="item.prevOperation.mainTime"
            @click.stop="handleClickNewOperation(item.prevOperation)"
          >
            {{ item.prevOperation.name }}
          </TableTdOperationExtension>

          <YTableTd
            v-else
            class="complect-metalloworking-table__td complect-metalloworking-table__td-operation complect-metalloworking-table__td_prev-operation"
            :class="{
              'no-print': !selectedColumns.has('prevOperation')
            }"
            :data-testid="`${props.dataTestid}-TdPrevOperationEmpty-${item.id}`"
          >
            Нет
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="complect-metalloworking-table__td"
            :class="{
              'no-print': !selectedColumns.has('status')
            }"
            :data-testid="`${props.dataTestid}-TdStatus-${item.id}`"
          >
            <YBadges
              class="complect-metalloworking-table__budges"
              disabled
              :data-testid="`${props.dataTestid}-Badges-Element-Modifier`"
              :text="item.status"
              :type="item.statusBadgesType"
            />
          </YTableTd>

          <!-- Сделано, шт -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('complited')
            }"
            :data-testid="`${props.dataTestid}-TdCompleted-${item.id}`"
          >
            {{ item.complited }}
          </YTableTd>

          <!-- Осталось, шт -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('remaining')
            }"
            :data-testid="`${props.dataTestid}-TdRemaining-${item.id}`"
          >
            {{ item.remaining }}
          </YTableTd>

          <!-- Норма времени -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('standartTime')
            }"
            :data-testid="`${props.dataTestid}-TdStandardTime-${item.id}`"
          >
            {{ item.standartTime }}
          </YTableTd>

          <!-- Дата исполнения -->
          <YTableTd
            class="complect-metalloworking-table__td"
            :class="{
              'no-print': !selectedColumns.has('dataExecution')
            }"
            :data-testid="`${props.dataTestid}-TdDateExecution-${item.id}`"
          >
            {{ item.dataExecution }}
          </YTableTd>

          <!-- Исполнитель -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('executer')
            }"
            :data-testid="`${props.dataTestid}-TdExecutor-${item.id}`"
          >
            {{ item.executer }}
          </YTableTd>

          <!-- Отработано, н.ч. -->
          <YTableTd
            class="complect-metalloworking-table__td center"
            :class="{
              'no-print': !selectedColumns.has('worked')
            }"
            :data-testid="`${props.dataTestid}-TdWorked-${item.id}`"
          >
            {{ item.worked }}
          </YTableTd>

          <!-- Следущая операция -->
          <TableTdOperationExtension
            v-if="item.nextOperation"
            :id="item.nextOperation.id"
            class="complect-metalloworking-table__td complect-metalloworking-table__td-operation complect-metalloworking-table__td_next-operation"
            position-tooltip="bottom-right"
            :class="{
              'complect-metalloworking-table__td-operation_in-work':
                item?.nextOperation?.complited,
              'complect-metalloworking-table__td-operation_complited':
                item?.nextOperation?.complited >= item.nextOperation.total,
              'no-print': !selectedColumns.has('nextOperation')
            }"
            :count="item.nextOperation.total"
            :data-testid="`${props.dataTestid}-TdNextOperation-${item.id}`"
            :date-execute="item.nextOperation.dateExecute"
            :execution-time="item.nextOperation.executionTime"
            :finished-count="item.nextOperation.complited"
            :is-correct-date="item.nextOperation.isCorrectDate"
            :is-has-material="item.nextOperation.isHasMaterial"
            :is-show-material-info="item.nextOperation.idx === 1"
            :main-time="item.nextOperation.mainTime"
            @click.stop="handleClickNewOperation(item.nextOperation)"
          >
            {{ item.nextOperation.name }}
          </TableTdOperationExtension>

          <YTableTd
            v-else
            class="complect-metalloworking-table__td complect-metalloworking-table__td-operation complect-metalloworking-table__td_next-operation"
            :class="{
              'no-print': !selectedColumns.has('nextOperation')
            }"
            :data-testid="`${props.dataTestid}-TdNextOperationEmpty-${item.id}`"
          >
            Нет
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="complect-metalloworking-table__row">
        <YTableTd
          v-for="i in 14"
          :key="i"
          class="complect-metalloworking-table__td"
        >
          <YSkeleton class="complect-metalloworking-table__skeleton" />
        </YTableTd>

        <YTableTd class="complect-metalloworking-table__td">
          <TableZag is-loading :characteristics="{}" />
        </YTableTd>

        <YTableTd
          v-for="i in 10"
          :key="i"
          class="complect-metalloworking-table__td"
        >
          <YSkeleton class="complect-metalloworking-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedDetalId"
          :data-testid="`${props.dataTestid}-ModalDetal-Element-Modifier`"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${props.dataTestid}-ModalOperationPath-Element-Modifier`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperationPathModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalAttachFileComponent
          v-model="state.selectedDocuments"
          :data-testid="`${props.dataTestid}-ModalAttachFile-Element-Modifier`"
          :open="state.isShowDocumentModal"
          @close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription-Element-Modifier`"
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrderModal"
          :id="state.selectedShipmentId"
          :key="state.keyModal"
          :data-testid="`${props.dataTestid}-ModalShipments-Element-Modifier`"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalBelonging-Element-Modifier`"
          :open="state.isShowBelongingModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="state?.selectedMetalloworkingId"
          :data-testid="`${props.dataTestid}-ModalMark-Element-Modifier`"
          :open="state?.isShowMarkModal"
          :operation-id="state?.selecteOperationId"
          :t-operation-id="state?.selecteTypeOperationId"
          :type-izd="ProductionOperationType.metalworking"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import { IShortOperationItem } from '@/components/ProductionTask/interface';
import usePopover from '@/extensions/popover/use-popover';
import { usePermissionsStore } from '@/stores/permissions';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  EntityTypes,
  IzdType,
  ModelDocuments,
  openInNewTab,
  ProductionPlanSortField,
  ProductionOperationType
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';
import { useRouter } from 'vue-router';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import TableThSort from '@/UI/Table/TableThSort.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import {
  ITableItemPopover,
  ITableItemSelected,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  IComplectMetalloworkinTableOperationEmit,
  IComplectMetalloworkinTableOperationProps,
  IComplectMetallTableOperationItemExtension,
  TComplectMetalloworkingTableOperationSortField
} from '@/components/Sclad/ComplectMetalloworking/interface';
import {
  DETALS_VIEW_PERMISSION,
  PRODUCTION_OPERATION_METALWORKING_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);

const ModalMark = defineAsyncComponent(
  () => import('@/components/Sclad/ModalMark.vue')
);

const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);

defineOptions({
  name: 'ComplectMetalloworkingTable'
});

const permissionsStore = usePermissionsStore();
const router = useRouter();
const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = withDefaults(
  defineProps<IComplectMetalloworkinTableOperationProps>(),
  {
    selectedColumns: () => new Set(),
    isErrorFetch: false
  }
);
const emit = defineEmits<IComplectMetalloworkinTableOperationEmit>();

/**
 * Запрашивает повторную загрузку комплектации металлообработки у родителя.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  permissionsStore.canRequirement(
    PRODUCTION_OPERATION_METALWORKING_PERMISSIONS.update
  )
);

const state = reactive<{
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowDocumentModal: boolean;
  isShowBelongingModal: boolean;
  isShowOrderModal: boolean;
  isShowDescription: boolean;
  isShowMarkModal: boolean;
  isShowMaterialModal: boolean;
  isTotalSelect: boolean;
  items: (IComplectMetallTableOperationItemExtension &
    ITableItemSelected &
    ITableItemPopover)[];
  keyModal: number;
  selectedDetalId: number | null;
  selectedMetalloworkingId: number | null;
  selectedDescription: string;
  selectedDocuments: ModelDocuments[];
  selectedShipmentId: number | null;
  selecteOperationId: number | null;
  selectedId: number | null;
  selecteTypeOperationId: number | null;
  searchValue: string;
  sortThColumns: Record<
    TComplectMetalloworkingTableOperationSortField,
    ITableSortThItemWithNumber<TComplectMetalloworkingTableOperationSortField>
  >;
}>({
  isShowDetalModal: false,
  isShowOperationPathModal: false,
  isShowDocumentModal: false,
  isShowBelongingModal: false,
  isShowOrderModal: false,
  isShowDescription: false,
  isShowMarkModal: false,
  isShowMaterialModal: false,
  isTotalSelect: false,
  items: [],
  keyModal: 0,
  selectedDetalId: null,
  selectedId: null,
  selectedShipmentId: null,
  selectedDocuments: [],
  selectedMetalloworkingId: null,
  selectedDescription: '',
  selecteOperationId: null,
  selecteTypeOperationId: null,
  searchValue: props.searchValue || '',
  sortThColumns: {
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortField: ProductionPlanSortField.calculateNeedsTime,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.calculatedCreateTime]: {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.startTimeDelay]: {
      sortField: ProductionPlanSortField.startTimeDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.productionDelay]: {
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined,
      number: 0
    }
  }
});

const unmountSelect = (): void => emit('unmount-select', selectedIds.value);

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmounSerach = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
  state.isShowOperationPathModal = false;
  state.isShowDocumentModal = false;
  state.isShowBelongingModal = false;
  state.isShowOrderModal = false;
  state.isShowDescription = false;
  state.isShowMarkModal = false;
  state.isShowMaterialModal = false;
  state.selectedDetalId = null;
  state.selectedId = null;
  state.selectedMetalloworkingId = null;
  state.selectedShipmentId = null;
  state.selectedDocuments = [];
  state.selectedDescription = '';
  state.selecteOperationId = null;
  state.selecteTypeOperationId = null;
  state.keyModal = 0;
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

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  unmountSelect();
};

const handleClickMaterial = (
  item: IComplectMetallTableOperationItemExtension
): void => {
  if (!item.material && !item.material.id) return;
  state.selectedId = item.material.id;
  state.isShowMaterialModal = true;
};

const handleSelect = (
  item: IComplectMetallTableOperationItemExtension & ITableItemSelected,
  isSelected: boolean
): void => {
  item.isSelected = isSelected;

  checkAndSetTotalCheckbox();

  unmountSelect();
};

const handleClickName = (detalId: number): void => {
  if (!permissionsStore.canRequirement(DETALS_VIEW_PERMISSION)) return;

  state.selectedDetalId = detalId;
  state.isShowDetalModal = true;
};

const handleClickOperation = (metalloworkingId: number): void => {
  state.selectedMetalloworkingId = metalloworkingId;
  state.isShowOperationPathModal = true;
  state.keyModal++;
};

/**
 * Обрабатывает клик на предыдущию и следующую операцию
 */
const handleClickNewOperation = (operation: IShortOperationItem): void => {
  const route = router.resolve({
    name: 'operation-metall',
    params: {
      operationId: operation.typeOperationId,
      operationName: operation.name
    }
  });
  openInNewTab(route.fullPath);
};

const handleClickCreateMark = (
  item: IComplectMetallTableOperationItemExtension
): void => {
  state.selectedMetalloworkingId = item.id;
  state.selecteOperationId = item.currentId;
  state.selecteTypeOperationId = item.currentTypeId;
  state.keyModal++;
  state.isShowMarkModal = true;
};

const checkAndSetTotalCheckbox = (): void => {
  let isSelected = state.items.length === 0 ? false : true;

  if (isSelected) isSelected = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelected;
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<TComplectMetalloworkingTableOperationSortField>[] => {
    // В приоритете участвуют только колонки с выбранным направлением.
    return Object.values(state.sortThColumns).filter(item =>
      isSortDescActive(item.sortDesc)
    );
  };

/**
 * Возвращает следующий номер приоритета сортировки.
 * @returns Следующий номер приоритета.
 */
const getNextSortNumber = (): number => {
  // Максимальный активный номер становится базой для новой сортировки.
  const maxNumber = Math.max(
    0,
    ...getActiveSortColumns().map(item => item.number)
  );

  // Новая сортировка должна идти после уже включенных.
  return maxNumber + 1;
};

/**
 * Сжимает номера активных сортировок без пропусков.
 */
const normalizeSortNumbers = (): void => {
  const activeSortColumns = getActiveSortColumns().sort(
    (firstItem, secondItem) => {
      // Нулевой номер считаем отсутствующим приоритетом.
      const firstNumber =
        firstItem.number === 0 ? Number.MAX_SAFE_INTEGER : firstItem.number;

      // Нулевой номер считаем отсутствующим приоритетом.
      const secondNumber =
        secondItem.number === 0 ? Number.MAX_SAFE_INTEGER : secondItem.number;

      // Сортируем по текущему внутреннему приоритету.
      return firstNumber - secondNumber;
    }
  );

  activeSortColumns.forEach((item, index) => {
    // После нормализации номера идут подряд с единицы.
    item.number = index + 1;
  });
};

/**
 * Возвращает активные сортировки для внешнего события.
 * @returns Сортировки без внутреннего номера приоритета.
 */
const getSortItemsForEmit =
  (): ITableSortThItem<TComplectMetalloworkingTableOperationSortField>[] => {
    // Внешний контракт получает только поле и направление сортировки.
    return getActiveSortColumns()
      .sort((firstItem, secondItem) => firstItem.number - secondItem.number)
      .map(item => ({
        sortField: item.sortField,
        sortDesc: item.sortDesc
      }));
  };

/**
 * Обрабатывает изменение сортировки в заголовке таблицы.
 * @param sortType - Поле сортировки.
 */
const handleChangeSort = (
  sortType: TComplectMetalloworkingTableOperationSortField
): void => {
  const sortColumn = state.sortThColumns[sortType];

  if (isSortDescActive(sortColumn.sortDesc) && sortColumn.number === 0) {
    // Новая активная колонка получает следующий приоритет.
    sortColumn.number = getNextSortNumber();
  }

  if (!isSortDescActive(sortColumn.sortDesc)) {
    // Сброшенная колонка больше не участвует в сортировке.
    sortColumn.number = 0;
  }

  // Убираем пропуски в приоритетах после включения или сброса.
  normalizeSortNumbers();

  // Передаем наверх только активные сортировки в порядке приоритета.
  emit('unmount-sort', getSortItemsForEmit());
};

const getItemWithAction = (
  item: IComplectMetallTableOperationItemExtension
): IComplectMetallTableOperationItemExtension &
  ITableItemSelected &
  ITableItemPopover => {
  return {
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => {
          state.selectedShipmentId = item.detalId;
          state.isShowOrderModal = true;
          state.keyModal++;
        }
      },

      {
        value: 'Принадлежность',
        function: () => {
          state.selectedDetalId = item.detalId;
          state.isShowBelongingModal = true;
        }
      },

      {
        value: 'Документы',
        function: () => {
          state.selectedDocuments = item.documents;
          state.isShowDocumentModal = true;
        }
      },

      {
        value: 'Примечание',
        function: () => {
          state.selectedDescription = item.descriptions;
          state.isShowDescription = true;
        }
      }
    ]
  };
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemWithAction(item));

  state.items.forEach(item => {
    item.isSelected = oldSelectedIds.includes(item.id);
  });

  checkAndSetTotalCheckbox();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.complect-metalloworking-table {
  color: var(--text-primary);
}

th.complect-metalloworking-table__th {
  --th-horizontal-padding: 3px;
  height: 80px;
}

.complect-metalloworking-table .complect-metalloworking-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.complect-metalloworking-table__th_checkbox {
  width: 50px;
}

.complect-metalloworking-table__th_popover {
  width: 28px;
}

.complect-metalloworking-table__th_number {
  width: 45px;
}

.complect-metalloworking-table__th_create-mark {
  width: 80px;
}

.complect-metalloworking-table__th_image,
.complect-metalloworking-table__th_designation {
  width: 140px;
}

.complect-metalloworking-table__th_name {
  width: 170px;
}

.complect-metalloworking-table__th_date-urgency,
.complect-metalloworking-table__th_date-shipment,
.complect-metalloworking-table__th_complited,
.complect-metalloworking-table__th_remaining,
.complect-metalloworking-table__th_standart-time {
  width: 100px;
}

.complect-metalloworking-table__th_current-plan-ready-date,
.complect-metalloworking-table__th_start-time-delay {
  width: 150px;
}

.complect-metalloworking-table__th_count,
.complect-metalloworking-table__th_ordered-by-production {
  width: 120px;
}

.complect-metalloworking-table__th_calculated-create-time,
.complect-metalloworking-table__th_calculate-needs-time {
  width: 160px;
}

.complect-metalloworking-table__th_patametrs {
  width: 270px;
}

.complect-metalloworking-table__th_workpiece,
.complect-metalloworking-table__th_executer,
.complect-metalloworking-table__th_next-operation {
  width: 150px;
}

.complect-metalloworking-table__th_prev-operation {
  width: 115px;
}

.complect-metalloworking-table__th_status {
  width: 110px;
}

.complect-metalloworking-table__th_date-exexcution,
.complect-metalloworking-table__th_worked {
  width: 110px;
}

.complect-metalloworking-table__wrapper {
  display: flex;
  justify-content: center;
}

.complect-metalloworking-table__search {
  max-width: 580px;
}

.complect-metalloworking-table__td {
  position: relative;
  height: auto;
  min-height: 125px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

td.complect-metalloworking-table__td_name {
  overflow: hidden;
  position: relative;
}

.complect-metalloworking-table__td_next-operation,
.complect-metalloworking-table__td_prev-operation {
  text-align: center;
}

.complect-metalloworking-table__td_parametrs {
}

.complect-metalloworking-table__row
  .complect-metalloworking-table__td:nth-child(2) {
  border-left: 0.5px solid transparent;
}

.complect-metalloworking-table__image {
  --width: 85px;
  --height: 76px;
}

.complect-metalloworking-table__operation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.complect-metalloworking-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.complect-metalloworking-table__icons {
  display: flex;
}

th.complect-metalloworking-table__th_selected {
  background-color: var(--table-surface-accent);
}

button.complect-metalloworking-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;
}

.complect-metalloworking-table__icon {
  color: var(--text-brand);
}

.complect-metalloworking-table__icon_not-exist {
  position: absolute;
  right: 8px;
  bottom: 8px;

  color: var(--text-primary);
}

.complect-metalloworking-table__icon_time {
  position: absolute;
  bottom: 8px;
  left: 8px;
}

.complect-metalloworking-table__skeleton {
  min-height: 1lh;
}

.complect-metalloworking-table__td:nth-child(4)
  .complect-metalloworking-table__skeleton {
  height: 76px;
  width: 85px;
  margin: 0 auto;
}
</style>
