<template>
  <YTable
    ref="table"
    class="executive-table"
    :column-count="dynamicCountColumn"
  >
    <template #colspan>
      <!-- <col class="executive-table__col executive-table__col_draggable" /> -->
      <!-- popover -->
      <col class="executive-table__col executive-table__col_popover" />

      <!-- № -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.number)"
        class="executive-table__col executive-table__col_number"
      />

      <!-- № ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
        class="executive-table__col executive-table__col_numbe-pt"
      />

      <!-- Оборудование -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.responsibleEquipment)"
        class="executive-table__col executive-table__col_by-abstract"
      />

      <!-- Дата выполнения -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
        class="executive-table__col executive-table__col_execute-date"
      />

      <!-- Описание -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.description)"
        class="executive-table__col executive-table__col_description"
      />

      <!-- Создать отметку -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
        class="executive-table__col executive-table__col_create-mark no-print"
      />

      <!-- Тип -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
        class="executive-table__col executive-table__col_type"
      />

      <!-- Изображение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.image)"
        class="executive-table__col executive-table__col_image"
      />

      <!-- Обозначение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.designation)"
        class="executive-table__col executive-table__col_designation"
      />

      <!-- Наименование -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.name)"
        class="executive-table__col executive-table__col_name"
      />

      <col
        v-if="false"
        class="executive-table__col executive-table__col_time-work-deficit"
      />

      <!-- Начало работ по операции -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
        class="executive-table__col executive-table__col_start-time"
      />

      <!-- Дата требуемой гтовности на операцию -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
        class="executive-table__col executive-table__col_required-time"
      />

      <!-- Дата планируемой готовности на операцию -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
        class="executive-table__col executive-table__col_calculated-time"
      />

      <!-- Дельта по времени-->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
        class="executive-table__col executive-table__col_delta-time"
      />

      <!-- Расчетное вермя выполнения ч/мин -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
        class="executive-table__col executive-table__col_calculated-time-execute"
      />

      <!-- Кол-во заказанное по ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
        class="executive-table__col executive-table__col_quantity-by-pt"
      />

      <!-- Осталось сделать -->
      <col
        v-if="
          visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
        "
        class="executive-table__col executive-table__col_remaining"
      />

      <!-- Время на изготовлние ч/мин -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
        class="executive-table__col executive-table__col_time-produce"
      />

      <!-- Операции (кол-во) -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
        class="executive-table__col executive-table__col_operation"
      />

      <!-- Предыдущая перация -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
        class="executive-table__col executive-table__col_previous-operation"
      />

      <!-- Текущая операция -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
        class="executive-table__col executive-table__col_current-operation"
      />

      <!-- Следующая операция -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
        class="executive-table__col executive-table__col_next-operation"
      />

      <!-- Дата выполнения -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
        class="executive-table__col executive-table__col_date-finished"
      />

      <!-- Время ч/мин -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
        class="executive-table__col executive-table__col_time"
      />

      <!-- Кол-во, собрано -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
        class="executive-table__col executive-table__col_count-finished"
      />
    </template>

    <template #head>
      <YHeadTableRow class="executive-table__head-row">
        <!-- <YTableTh class="executive-table__th" rowspan="2" /> -->

        <YTableTh
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Popup"
          rowspan="2"
        />

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Number"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.number)
          }"
        >
          №
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-NumberPT"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.productionTaskId
            )
          }"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.responsibleEquipment)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Equipment"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.responsibleEquipment
            )
          }"
        >
          {{ executerThLabel }}
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-DateExecute"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.productionTaskDueDate
            )
          }"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.description)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Description"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.description)
          }"
        >
          Описание
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
          class="executive-table__th no-print"
          data-tour-id="ExecutiveTable-Th-Mark"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.createMarkLabel)
          }"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Type"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.entityType)
          }"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Image"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.image)
          }"
        >
          Изображение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Designation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.designation)
          }"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Name"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.name)
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh v-if="false" class="executive-table__th" rowspan="2">
          Время изг. дефицитных Д и СБ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-StartTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
          }"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-RequiredTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculatedCreateTime
            )
          }"
        >
          Дата требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-CalculatedDate"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateNeedsTime
            )
          }"
        >
          Дата планируемой готовности на операцию
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-DeltaTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.deltaTime)
          }"
        >
          Дельта по времени
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-DateShipment"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateAssembleTime
            )
          }"
        >
          Расчётное время выполнения ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-CountByProductionTask"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.orderedByProduction
            )
          }"
        >
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
          "
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Remaining"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.remainingByProductionTask
            )
          }"
        >
          Осталось сделать
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-TimeToPrepare"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.timeToProduction
            )
          }"
        >
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Operation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.operationsLength
            )
          }"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-PrevOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.prevOperation)
          }"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-CurrentOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.currentOperation
            )
          }"
        >
          Текущая операция
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-NextOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.nextOperation)
          }"
        >
          Следующая операция
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.totalTimePerItem) ||
            visibleColumns.includes(tablesEnumConfig.totalTime) ||
            visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
          "
          class="executive-table__th"
          colspan="3"
          rowspan="1"
          :class="{
            'selected-th':
              selectedColumns.has(tablesEnumConfig.totalTimePerItem) ||
              selectedColumns.has(tablesEnumConfig.totalTime) ||
              selectedColumns.has(tablesEnumConfig.totalRemainingTime)
          }"
        >
          Отметки о выполнении
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="executive-table__head-row">
        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-DateExecuteMark"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalTimePerItem
            )
          }"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-TimeExecuteMark"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.totalTime)
          }"
        >
          Время ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-CountComplitedMark"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalRemainingTime
            )
          }"
        >
          Кол-во, собрано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="executive-table__search"
        data-tour-id="ExecutiveTable-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(position, pIdx) in state.positons"
        :key="`${position.id}-${position.entityId}`"
        class="executive-table__row"
        is-observed
        :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
      >
        <template #default>
          <!-- Popopover -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${position.id}-Popover`"
            @click.stop="togglePopover(position.operationPosId, $event)"
          >
            <div
              class="executive-table__wrapper"
              :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
            >
              <YPopover
                class="executive-table__popover"
                :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                :is-show="statePopover.popoverOpen[position.operationPosId]"
                :options="[
                  {
                    value: 'Список заказов',
                    function: () => {
                      openShipmentsModal(position);
                    }
                  },

                  {
                    value: 'ПЗ по родителям',
                    function: () => {
                      openModalPTByParents(position);
                    }
                  }
                ]"
                @click.stop="togglePopover(position.operationPosId, $event)"
                @close="closePopover"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            class="executive-table__td center"
          >
            {{ pIdx + 1 }}
          </YTableTd>

          <!-- № ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
            class="executive-table__td center"
          >
            {{ position.id }}
          </YTableTd>

          <!-- Сущность (Оборудование / пользователь) -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.responsibleEquipment)
            "
            class="executive-table__td"
          >
            <YBaseFilter
              class="executive-table__equipment-filter"
              is-search
              is-use-anchor
              :options="props.executerOptions || stateEquipment.options"
              @change="
                (id: string) =>
                  handleChangeExecuter(position.operationPosId, id)
              "
              @unmount-pagination="paginate"
            >
              <template #body="slotBodyProps">
                <div
                  v-if="position.executerEntity"
                  class="executive-table__executer-wrapper"
                >
                  <div
                    class="executive-table__executer link"
                    @click="handleClickOnExecuter(position)"
                  >
                    {{ position?.executerEntity?.label }}
                  </div>

                  <YButton
                    class="executive-table__executer-button"
                    size="little"
                    type="secondary"
                    @click="
                      () => {
                        handleResetExecuter(position.operationPosId);
                        slotBodyProps.closeOpenList();
                      }
                    "
                  >
                    <YIcon
                      class="executive-table__executer-icon"
                      height="16"
                      name="reset"
                      width="16"
                    />
                  </YButton>
                </div>

                <div v-else class="executive-table__executer-empty">
                  <YButton
                    class="executive-table__executer-button"
                    size="little"
                    type="secondary"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>
          </YTableTd>

          <!-- Дата выполнения -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            class="executive-table__td center"
          >
            {{ position.dateExecution }}
          </YTableTd>

          <!-- Описание -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.description)"
            class="executive-table__td"
          >
            {{ position.positionDescription }}
          </YTableTd>

          <!-- Создать отметку -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
            class="executive-table__td no-print"
          >
            <div class="executive-table__wrapper">
              <YButton
                class="executive-table__button"
                type="ghost"
                @click="handleClickCreateMark(position)"
              >
                <YIcon
                  class="executive-table__icon"
                  height="16"
                  name="open-document"
                  width="16"
                />
              </YButton>
            </div>
          </YTableTd>

          <!-- Тип -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
            class="executive-table__td"
          >
            <div class="executive-table__wrapper">
              <YBadges
                class="executive-table__badges"
                type="contrast-blue"
                disabled
                :text="position.typeLabel"
              />
            </div>
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="executive-table__td"
          >
            <TableImage
              class="executive-table__image"
              :ava-alt="position.imageName"
              :ava-path="position.imageUrl"
              :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            class="executive-table__td"
          >
            {{ position.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="executive-table__td link"
            @click="handleClickOnName(position)"
          >
            <TableNameCell
              :attention="position.attention"
              :description="position.description"
              :discontinued="position.discontinued"
            >
              {{ position.nameEntity }}
            </TableNameCell>
          </YTableTd>

          <!-- Время изг. дефицитных Д и СБ -->
          <YTableTd v-if="false" class="executive-table__td center">
            {{ position.timeToPrepareDeficit }}
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
            class="executive-table__td center"
            :class="[
              getStartTimeClass(position.startTime, position.firstPlanReadyDate)
            ]"
          >
            {{ position.startTime }}

            <TableTimeAttentionIcon
              v-if="
                getStartTimeClass(
                  position.startTime,
                  position.firstPlanReadyDate
                )
              "
              class="executive-table__icon_time"
              :tooltip="
                getDateTooltip([
                  [
                    getCheckOverlayStartTime(
                      position.startTime,
                      position.firstPlanReadyDate
                    ),
                    DateAlertMessage.earlyStartTimeOperation
                  ],
                  [
                    getCheckLateStartTime(position.startTime),
                    DateAlertMessage.earlyStartTime
                  ]
                ])
              "
            />
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            class="executive-table__td center"
          >
            {{
              position.planReadyTime
                ? getLocalDateAndTime(position.planReadyTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="executive-table__td center"
            :class="[
              {
                'executive-table__td_danger': getAlertDateClass(
                  position.calculatedCreateTime,
                  position.planReadyTime
                ),

                color_red: getAlertIsNotExistMainTime(position.operationsArr)
              }
            ]"
          >
            {{ getLocalDateAndTime(position.calculatedCreateTime, true) }}

            <TableTimeAttentionIcon
              v-if="
                getAlertDateClass(
                  position.calculatedCreateTime,
                  position.planReadyTime
                )
              "
              class="executive-table__icon_time"
              :tooltip="
                getDateTooltip([
                  [
                    getAlertDateClass(
                      position.calculatedCreateTime,
                      position.planReadyTime
                    ),
                    DateAlertMessage.latePlaned
                  ]
                ])
              "
            />

            <TableIsNotExistTimeIcon
              v-if="getAlertIsNotExistMainTime(position.operationsArr)"
              class="executive-table__icon executive-table__icon_not-exist"
            />
          </YTableTd>

          <!-- Дельта по времени -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
            class="executive-table__td center"
            :class="{
              color_red: +position.deltaTime < 0
            }"
          >
            {{ position.deltaTime }}
          </YTableTd>

          <!-- Расчётное время выполнения ч/мин -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)
            "
            class="executive-table__td center"
          >
            {{ position.calculatedTimeToPrepare }}
          </YTableTd>

          <!-- Кол-во заказанное по ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="executive-table__td center"
          >
            {{ position.quantityByPt }}
          </YTableTd>

          <!-- Осталось сделать -->
          <YTableTd
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.remainingByProductionTask
              )
            "
            class="executive-table__td center"
          >
            {{ position.remaining }}
          </YTableTd>

          <!-- Время на изготовление ч/мин -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
            class="executive-table__td center"
          >
            {{ position.timeToPrepare }}
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="executive-table__td center link"
            @click="handleClickOnOperation(position)"
          >
            {{ position.operations }}
          </YTableTd>

          <!-- Предыдущая операция -->
          <TableTdOperationExtension
            v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
            :id="position?.prevOperation?.id"
            class="executive-table__td"
            :count="position?.prevOperation?.total"
            :date-execute="position?.prevOperation?.dateExecute"
            :execution-time="position?.prevOperation?.executionTime"
            :finished-count="position?.prevOperation?.complited"
            :is-correct-date="position?.prevOperation?.isCorrectDate"
            :is-has-material="position?.prevOperation?.isHasMaterial"
            :is-show-material-info="
              position.type === IzdType.detal &&
              position?.prevOperation?.id === position?.operationsArr[0]?.id
            "
            :main-time="position?.prevOperation?.mainTime"
            @unmount-click="
              operationId =>
                handleClickOnOperationCell(
                  operationId,
                  position.id,
                  position.assembleId || position.metalloworkinId,
                  position.assembleId
                    ? StockOrderType.ass
                    : StockOrderType.metall,
                  position.quantityByPt
                )
            "
          >
            {{ position?.prevOperation?.name }}
          </TableTdOperationExtension>

          <!-- Текущая операция -->
          <TableTdOperationExtension
            v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
            :id="position?.currentOperation?.id"
            class="executive-table__td"
            :count="position?.currentOperation?.total"
            :date-execute="position?.currentOperation?.dateExecute"
            :execution-time="position?.currentOperation?.executionTime"
            :finished-count="position?.currentOperation?.complited"
            :is-correct-date="position?.currentOperation?.isCorrectDate"
            :is-has-material="position?.currentOperation?.isHasMaterial"
            :is-show-material-info="
              position.type === IzdType.detal &&
              position?.currentOperation?.id === position?.operationsArr[0]?.id
            "
            :main-time="position?.currentOperation?.mainTime"
            @unmount-click="
              operationId =>
                handleClickOnOperationCell(
                  operationId,
                  position.id,
                  position.assembleId || position.metalloworkinId,
                  position.assembleId
                    ? StockOrderType.ass
                    : StockOrderType.metall,
                  position.quantityByPt
                )
            "
          >
            {{ position?.currentOperation?.name }}
          </TableTdOperationExtension>

          <!-- Следующая операция -->
          <TableTdOperationExtension
            v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
            :id="position?.nextOperation?.id"
            class="executive-table__td"
            :count="position?.nextOperation?.total"
            :date-execute="position?.nextOperation?.dateExecute"
            :execution-time="position?.nextOperation?.executionTime"
            :finished-count="position?.nextOperation?.complited"
            :is-correct-date="position?.nextOperation?.isCorrectDate"
            :is-has-material="position?.nextOperation?.isHasMaterial"
            :main-time="position?.nextOperation?.mainTime"
            @unmount-click="
              operationId =>
                handleClickOnOperationCell(
                  operationId,
                  position.id,
                  position.assembleId || position.metalloworkinId,
                  position.assembleId
                    ? StockOrderType.ass
                    : StockOrderType.metall,
                  position.quantityByPt
                )
            "
          >
            {{ position?.nextOperation?.name }}
          </TableTdOperationExtension>

          <!-- Дата исполнения -->
          <YTableTd
            v-if="markCountColumn"
            class="executive-table__td executive-table__td_mark center"
            :colspan="markCountColumn"
          >
            <div v-if="position.marks.length" class="executive-table__marks">
              <div
                v-for="(mark, idx) in position.marks"
                :key="idx"
                class="executive-table__mark"
              >
                <div
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.totalTimePerItem)
                  "
                  class="executive-table__cell executive-table__cell_date-finished"
                >
                  {{ mark.dateExecution }}
                </div>

                <div
                  v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                  class="executive-table__cell executive-table__cell_time"
                >
                  {{ mark.timeExecution }}
                </div>

                <div
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
                  "
                  class="executive-table__cell executive-table__cell_count-finished"
                >
                  {{ mark.countComplited }}
                </div>
              </div>
            </div>

            <div v-else class="executive-table__mark">
              <div
                v-if="
                  visibleColumns.includes(tablesEnumConfig.totalTimePerItem)
                "
                class="executive-table__cell executive-table__cell_date-finished"
              >
                -
              </div>

              <div
                v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                class="executive-table__cell executive-table__cell_time"
              >
                -
              </div>

              <div
                v-if="
                  visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
                "
                class="executive-table__cell executive-table__cell_count-finished"
              >
                -
              </div>
            </div>
          </YTableTd>
        </template>

        <template #skeleton>
          <!-- popover -->
          <YTableTd class="executive-table__td no-print">
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- № -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- № ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Оборудование -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.responsibleEquipment)
            "
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Дата выполнения -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Описание -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.description)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Создать отметку -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Тип -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="executive-table__td no-print"
          >
            <YSkeleton
              class="executive-table__skeleton executive-table__skeleton_image"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Дельта по времени -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Расчётное время выполениня ч/мин -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)
            "
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Кол-во заказанное по ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Осталось сделать -->
          <YTableTd
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.remainingByProductionTask
              )
            "
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Время на изготовление ч/мин -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Предыдущая операция -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
            class="executive-table__td executive-table__td_operation no-print"
          >
            <YSkeleton
              class="executive-table__skeleton executive-table__skeleton_operation"
            />
          </YTableTd>

          <!-- Текущая операция -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
            class="executive-table__td executive-table__td_operation no-print"
          >
            <YSkeleton
              class="executive-table__skeleton executive-table__skeleton_operation"
            />
          </YTableTd>

          <!-- Следующая операция -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
            class="executive-table__td executive-table__td_operation no-print"
          >
            <YSkeleton
              class="executive-table__skeleton executive-table__skeleton_operation"
            />
          </YTableTd>

          <!-- Дата исполнения -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Время ч/мин -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <!-- Кол-во, собрано -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="executive-table__td no-print"
          >
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>
        </template>
      </YTableRow>

      <YTableRow
        v-if="items.length"
        class="executive-table__row executive-table__row_result no-print"
      >
        <YTableTd
          class="executive-table__td executive-table__td_bold"
          :colspan="mainCountColumn"
        >
          Итого:
        </YTableTd>

        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
          class="executive-table__td center"
        >
          {{ getTimeFromMinute(totalInfo?.deficitTime || 0) }}
        </YTableTd>

        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          class="executive-table__td center"
        >
          {{ totalInfo?.remainingForPt || 0 }}
        </YTableTd>

        <YTableTd
          v-if="
            visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
          "
          class="executive-table__td center"
        >
          {{ totalInfo?.remaining || 0 }}
        </YTableTd>

        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          class="executive-table__td center"
        >
          {{ getTimeFromMinute(totalInfo?.timeToPrepare || 0) }}
        </YTableTd>

        <YTableTd
          v-if="isExistCountColumns"
          class="executive-table__td center"
          :colspan="afterCalcCountColumns"
        />
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :open="state.isShowOperationPathModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :metaloworking-id="state.selectedId"
          :open="state.isShowOperationMetalloworkingModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="
            state.selectedMarkItem?.metalloworkinId ||
            state?.selectedMarkItem?.assembleId
          "
          :open="state.isShowMarkModal"
          :operation-id="state.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state.selectedMarkItem?.id"
          :t-operation-id="
            state.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="assigneTypeItem[props.productType]"
          @close="unmountCloseModal"
        />

        <ModalOperationByPt
          :entity-id="state.selectedEntityId"
          :entity-type="state.selecteEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedId"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
        />

        <ModalProductionTaskByParents
          :id="state.selectedEntityId"
          :open="state.isShowPTByParentModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableEmit,
  IExecutiveTableItemNew,
  IExecutiveTableNewProps
} from '@/components/ProductionTask/interface';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { getTimeFromMinute } from '@/utils/time';
import { showMessage } from '@/utils';
import {
  IzdType,
  ProductionOperationType,
  productionTaskByOperationTableConfig,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { Table } from '@pksep/yui';

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableNewProps>(), {
  dataTestid: 'ExecutiveTable',
  searchValue: ''
});
const emit = defineEmits<IExecutiveTableEmit>();

const route = useRoute();

const assigneTypeItem = {
  [StockOrderType.ass]: ProductionOperationType.assembly,
  [StockOrderType.metall]: ProductionOperationType.metalworking
};

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const { closePopover, togglePopover, state: statePopover } = usePopover();

// получаем текущий тип операции
const typeOperationId = route.query?.tOperationId;

// Инициализируем данные для фильтра по оборудованию
const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter(+typeOperationId);

const state = reactive<{
  positons: IExecutiveTableItemNew[];
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowOperationMetalloworkingModal: boolean;
  isShowEquipmentModal: boolean;
  isShowPTByParentModal: boolean;
  isShowUserModal: boolean;
  isShowOrdersModal: boolean;
  isShowOperationByPtModal: boolean;
  selectedId: null | number;
  selectedType: IzdType | null;
  selecteEntityType: StockOrderType | null;
  selectedEntityId: null | number;
  selectProductionTaskId: null | number;

  selectedMarkItem: IExecutiveTableItemNew | null;
  isShowMarkModal: boolean;
  searchString: string;
}>({
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowOperationPathModal: false,
  isShowOperationMetalloworkingModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowOperationByPtModal: false,
  isShowUserModal: false,
  isShowPTByParentModal: false,
  selectedId: null,
  selectedType: null,
  positons: JSON.parse(JSON.stringify(props.items)),
  isShowMarkModal: false,
  selectedMarkItem: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  searchString: props.searchValue
});

const markColumns = [
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

const beforeCalcTimeColumns = [
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.responsibleEquipment,
  tablesEnumConfig.productionTaskDueDate,
  tablesEnumConfig.description,
  tablesEnumConfig.createMarkLabel,
  tablesEnumConfig.entityType,
  tablesEnumConfig.image,
  tablesEnumConfig.designation,
  tablesEnumConfig.name,
  tablesEnumConfig.startTime,
  tablesEnumConfig.calculatedCreateTime,
  tablesEnumConfig.calculateNeedsTime,
  tablesEnumConfig.deltaTime
];

const afterCalcTimeColumns = [
  tablesEnumConfig.operationsLength,
  tablesEnumConfig.prevOperation,
  tablesEnumConfig.currentOperation,
  tablesEnumConfig.nextOperation,
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

const markCountColumn = computed(() => {
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const isExistCountColumns = computed(
  () =>
    visibleColumns.value.includes(tablesEnumConfig.calculateAssembleTime) ||
    visibleColumns.value.includes(tablesEnumConfig.remainingByProductionTask) ||
    visibleColumns.value.includes(tablesEnumConfig.orderedByProduction) ||
    visibleColumns.value.includes(tablesEnumConfig.timeToProduction)
);

const dynamicCountColumn = computed<number>(() => {
  let count = visibleColumns.value.length;

  count += 1;

  return count;
});

const mainCountColumn = computed(() => {
  let count = dynamicCountColumn.value;

  if (isExistCountColumns.value) {
    count = 1;

    visibleColumns.value.forEach(item => {
      if (beforeCalcTimeColumns.includes(item)) count++;
    });
  }

  return count;
});
const afterCalcCountColumns = computed(() => {
  let count = 0;
  visibleColumns.value.forEach(item => {
    if (afterCalcTimeColumns.includes(item)) count++;
  });
  return count;
});

const executerThLabel = computed(() =>
  props.type === ExecutiveTypeEnum.user ? 'Исполнитель' : 'Оборудование'
);

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowOperationMetalloworkingModal = false;
  state.isShowOperationPathModal = false;
  state.isShowEquipmentModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowPTByParentModal = false;
  state.isShowUserModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.selectedId = null;
  state.selectedType = null;
};

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.production_task_by_operation
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || productionTaskByOperationTableConfig
);

const isParentFilterOptionsExist = computed(
  () => props.executerOptions !== undefined && props.executerOptions !== null
);

watch(
  () => props.items,
  () => {
    refreshPositions();
  },
  {
    deep: true
  }
);

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окноп элемента
 * @param position
 */
const handleClickOnName = (position: IExecutiveTableItemNew): void => {
  state.selectedId = position.entityId;

  switch (position.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает клик по операциям
 *
 * Открывает модальное окно операций
 * @param position
 */
const handleClickOnOperation = (position: IExecutiveTableItemNew): void => {
  if (position.type === IzdType.detal) {
    state.selectedId = position.metalloworkinId;
    state.isShowOperationMetalloworkingModal = true;
  } else {
    state.selectedId = position.assembleId;
    state.isShowOperationPathModal = true;
  }
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (position: IExecutiveTableItemNew): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.user) {
    state.isShowUserModal = true;
  }

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItemNew) => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

/**
 * Обрабатывает событие клика на кнопку "Выбрать"
 *
 * Отправляет событие родителю на изменение исполнителя
 * @param idTask
 */
const handleChangeExecuter = (
  operationPosId: number,
  executerId: string
): void => {
  let executer: {
    name: string;
  };

  if (!isParentFilterOptionsExist.value) {
    executer = getEquipmentById(executerId);
  } else {
    const option = props.executerOptions.find(
      item => +item.key === +executerId
    );

    executer = { name: option.value };
  }

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPosId, +executerId, executer.name);
};

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

const handleClickOnOperationCell = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }

  if (!entityId) {
    showMessage('', 'Ошибка открытия модального окна', 'w');
    return;
  }

  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

/**
 * Сбрасывает очердь позиций
 */
const refreshPositions = (): void => {
  state.positons = JSON.parse(JSON.stringify(props.items));
};

const openModalPTByParents = (item: IExecutiveTableItemNew): void => {
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveTableItemNew): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

onMounted(() => {
  // Подгружаем данные по фильтру оборудованию
  if (!isParentFilterOptionsExist.value) loadEquipmentForFilter();
});

defineExpose({ refreshPositions });
</script>

<style scoped>
.executive-table__col_draggable {
  width: 32px;
}

.executive-table__col_popover {
  width: 28px;
}

.executive-table__col_number {
  width: 68px;
}

.executive-table__col_numbe-pt {
  width: 90px;
}

.executive-table__col_execute-date,
.executive-table__col_date-finished,
.executive-table__cell:first-child,
.executive-table__col_required-time {
  width: 110px;
}

.executive-table__col_description {
  width: 150px;
}

.executive-table__col_create-mark {
  width: 80px;
}

.executive-table__col_type {
  width: 60px;
}

.executive-table__col_image,
.executive-table__col_designation,
.executive-table__col_time-produce,
.executive-table__col_by-abstract {
  width: 140px;
}

.executive-table__col_name {
  width: 200px;
}

.executive-table__col_time-work-deficit,
.executive-table__col_calculated-time-execute {
  width: 150px;
}

.executive-table__col_start-time,
.executive-table__col_remaining,
.executive-table__col_operation,
.executive-table__col_count-finished,
.executive-table__col_delta-time,
.executive-table__cell:last-child {
  width: 100px;
}

.executive-table__col_quantity-by-pt,
.executive-table__col_calculated-time {
  width: 120px;
}

.executive-table__col_previous-operation,
.executive-table__col_current-operation,
.executive-table__col_next-operation {
  width: 180px;
}

.executive-table__col_time,
.executive-table__cell:nth-child(2) {
  width: 130px;
}

.executive-table__cell_count-finished:last-child {
  width: 99px;
}

th.executive-table__th {
  line-height: 100%;
  --th-horizontal-padding: 8px;
  height: 30px;
}

.executive-table__head-row:first-child .executive-table__th:not(:last-child) {
  border-bottom: 0.5px solid var(--border-grey);
}

.executive-table__equipment-filter {
  width: 100%;
}

.executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--blue1);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__td {
  position: relative;
  --td-min-height: 136px;
  /* Размеры изображения в строке */
  --width: 85px;
  --height: 76px;

  height: var(--td-min-height);
}

.executive-table__td:is(.executive-table__td_drag, .executive-table__td_mark) {
  --td-horizontal-padding: 0px;
  --td-vertical-padding: 0px;
}

.executive-table__td.executive-table__td_drag {
  cursor: move;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.executive-table:has(.executive-table__row_result)
  .executive-table__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__row_result .executive-table__td {
  --td-min-height: auto;
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__marks {
  display: flex;
  flex-direction: column;
  min-height: var(--td-min-height, 136px);
}
.executive-table__mark {
  display: flex;
  flex-grow: 1;
  height: 100%;
}

.executive-table__mark:not(:first-child) {
  border-top: 0.5px solid var(--border-grey);
}

.executive-table__cell {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 30px;

  flex-grow: 0;
  flex-shrink: 0;
}

.executive-table__cell:nth-child(1),
.executive-table__cell:nth-child(2) {
  border-right: 0.5px solid var(--border-grey);
}

.executive-table__cell:last-child {
  border-right: 0.5px solid transparent;
}

.executive-table__executer-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}

.executive-table__executer {
  flex-grow: 1;
  text-align: center;
}

.executive-table__executer-button {
}

.executive-table__executer-icon {
}

.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;
  background-color: var(--background-light-color);
  color: var(--primary-color);
}

.executive-table__executer-empty {
  display: flex;
  justify-content: center;
}

.executive-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.executive-table__search {
  position: sticky !important;
  left: 10px;
  max-width: 580px;
}

.executive-table__td_operation {
  position: relative;
}

.executive-table__skeleton {
  min-height: 1lh;
}

.executive-table__skeleton_image {
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.executive-table__skeleton_operation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
