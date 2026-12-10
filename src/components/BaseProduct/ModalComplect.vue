<template>
  <ModalRight
    class="modal modal-complect right-menu-modal"
    display-close-btn
    :data-testid="props.dataTestid"
    :data-tour-id="state.openModal ? 'ModalComplect-Main' : undefined"
    :on-unmount-support="startSpecificationTour"
    :open="state.openModal"
    @unmount-close="closeModal"
  >
    <template #title> Полная спецификация </template>

    <Loader
      v-if="state.printLoader"
      :data-testid="`${props.dataTestid}-PrintLoader`"
    />

    <div :data-testid="`${props.dataTestid}-Content`">
      <div
        :id="`modal-complect-${props.id}`"
        class="modal-complect__content"
        :data-testid="`${props.dataTestid}-ModalComplect`"
      >
        <div class="head_block" :data-testid="`${props.dataTestid}-HeadBlock`">
          <BaseImage
            class="modal-complect__image"
            data-tour-id="ModalComplect-Image"
            :alt="state.deepSpetification?.name"
            :src="state.deepSpetification?.ava_path"
          />
          <div
            class="description_main_block"
            :data-testid="`${props.dataTestid}-Description-MainBlock`"
          >
            <div
              data-tour-id="ModalComplect-Name"
              :data-testid="`${props.dataTestid}-MainBlock-Name`"
            >
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-MainBlockName-Title`"
                >Наименование:
              </span>
              <h3
                :data-testid="`${props.dataTestid}-MainBlockName-DeepSpetification`"
              >
                <span
                  v-if="!state.loader"
                  :data-testid="`${props.dataTestid}-MainBlockName-DeepSpetificationName`"
                >
                  {{ state.deepSpetification?.name }}
                </span>
                <YSkeleton
                  v-else
                  class="modal-complect__text-skeleton"
                  :data-testid="`${props.dataTestid}-MainBlockName-Skeleton`"
                />
                <YTooltip
                  v-if="!state.loader"
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-Tooltip-Copy`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification?.name"
                    class="no-print"
                    :content="state.deepSpetification.name"
                    :data-testid="`${props.dataTestid}-Tooltip-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <div
              v-if="state.loader || !!state.deepSpetification?.designation"
              data-tour-id="ModalComplect-Designation"
              :data-testid="`${props.dataTestid}-Tooltip-Designation`"
            >
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-Designation-Title`"
              >
                Обозначение:
              </span>
              <h3
                :data-testid="`${props.dataTestid}-Designation-DeepSpetification`"
              >
                <span
                  v-if="!state.loader"
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Title`"
                >
                  {{ state.deepSpetification?.designation }}
                </span>
                <YSkeleton
                  v-else
                  class="modal-complect__text-skeleton"
                  :data-testid="`${props.dataTestid}-Designation-Skeleton`"
                />
                <YTooltip
                  v-if="!state.loader"
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Tooltip`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification?.designation"
                    class="no-print"
                    :content="state.deepSpetification.designation"
                    :data-testid="`${props.dataTestid}-DesignationDeepSpetification-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <div class="modal-complect__actions no-print">
              <HtmlTablePrintControl
                id="print-button"
                button-size="small"
                class="print-button"
                data-tour-id="ModalComplect-Print"
                selection-key="components/BaseProduct/ModalComplect:print"
                type="primary"
                right-modal
                :aria-busy="state.printLoader"
                :column-definitions="FullSpecificationExcelColumnDefinitions"
                :data-testid="`${props.dataTestid}-HandlePrint`"
                :disabled="state.loader || state.printLoader"
                :print-action="handlePrint"
                :print-target="`#modal-complect-${props.id}`"
              />

              <TableExcelExportControl
                button-type="outline"
                data-tour-id="ModalComplect-ExcelExport"
                disabled-reason="Сначала загрузите полную спецификацию"
                selection-key="components/BaseProduct/ModalComplect:excel"
                right-modal
                :column-definitions="FullSpecificationExcelColumnDefinitions"
                :create-request="createExcelRequest"
                :data-testid="`${props.dataTestid}-ExcelExport`"
                :disabled="state.loader || !state.deepSpetification"
                @selection-change="selectedExcelColumns = $event"
              />
            </div>
          </div>
        </div>

        <div class="modal-complect__tables">
          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-Cbed`"
            :open="isTourExpanded || expandedSections.cbeds"
            :type="AccordionTypeEnum.minor"
            @unmount-toggle="expandedSections.cbeds = $event"
          >
            <template #title>
              <h3
                data-tour-id="ModalComplect-Cbeds"
                :data-testid="`${props.dataTestid}-Accordion-Cbed-Title`"
              >
                Сборочная единица ({{ state.cbeds.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionCbed-Content`"
            >
              <YTable
                class="modal-complect-table modal-complect-table_cbed"
                :data-testid="`${props.dataTestid}-AccordionCbed-Table`"
              >
                <template #colspan>
                  <col style="width: 66px" />
                  <col style="width: 100px" />
                  <col style="width: 150px" />
                  <col style="width: 170px" />
                  <col style="width: 100px" />
                  <col style="width: 230px" />
                  <col style="width: 170px" />
                  <col style="width: 340px" />
                  <col style="width: 120px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.number"
                      data-tour-id="ModalComplect-CbedsNumber"
                      :class="{
                        'selected-th': selectedExcelColumns.has('cbeds.number')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.parentType"
                      data-tour-id="ModalComplect-CbedsParentType"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('cbeds.parentType')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-TypeParent`"
                    >
                      Тип родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.parentImage"
                      data-tour-id="ModalComplect-CbedsParentImage"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('cbeds.parentImage')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-ImageParent`"
                    >
                      Изображение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.parentDesignation"
                      data-tour-id="ModalComplect-CbedsParentDesignation"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'cbeds.parentDesignation'
                        )
                      }"
                      :data-testid="`${props.dataTestid}-Thead-DesignationParent`"
                    >
                      Обозначение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.parentQuantity"
                      data-tour-id="ModalComplect-CbedsParentQuantity"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'cbeds.parentQuantity'
                        )
                      }"
                      :data-testid="`${props.dataTestid}-Thead-CountByParent`"
                    >
                      Кол-во по родителю
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.image"
                      data-tour-id="ModalComplect-CbedsImage"
                      :class="{
                        'selected-th': selectedExcelColumns.has('cbeds.image')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Photo`"
                    >
                      Фото
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.designation"
                      data-tour-id="ModalComplect-CbedsDesignation"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('cbeds.designation')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Designation`"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.name"
                      data-tour-id="ModalComplect-CbedsName"
                      :class="{
                        'selected-th': selectedExcelColumns.has('cbeds.name')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование СБ
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="cbeds.needs"
                      data-tour-id="ModalComplect-CbedsNeeds"
                      :class="{
                        'selected-th': selectedExcelColumns.has('cbeds.needs')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Needs`"
                    >
                      Потребность
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.loader">
                    <YTableRow
                      v-for="row in MODAL_COMPLECT_SKELETON_ROWS_COUNT"
                      :key="row"
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-CbedsTbody-SkeletonRow${row}`"
                    >
                      <!-- Колонки скелетона: №, Тип родителя, Изображение родителя, Обозначение родителя, Кол-во по родителю, Фото, Обозначение, Наименование СБ, Потребность -->
                      <YTableTd
                        v-for="column in CBEDS_TABLE_COLUMNS_COUNT"
                        :key="column"
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-CbedsTbody-SkeletonRow${row}-Cell${column}`"
                      >
                        <YSkeleton class="modal-complect-table__skeleton" />
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-else>
                    <template v-for="(cbed, inx) of state.cbeds" :key="cbed.id">
                      <YTableRow
                        v-for="(parent, parentIndex) in cbed.parents"
                        :key="parent.id"
                        v-permission-disabled="
                          getCatalogEntityViewPermission(ActionEntityTypes.cbed)
                        "
                        class="table-yui-kit__tr modal-complect-table__row"
                        :data-testid="`${props.dataTestid}-CbedsTbodyRow${cbed.id}-${parentIndex}`"
                        @click="
                          showInformIzdel(cbed.id, ActionEntityTypes.cbed)
                        "
                      >
                        <!-- № -->
                        <YTableTd
                          v-if="parentIndex === 0"
                          class="table-yui-kit__td modal-complect-table__td center"
                          :data-testid="`${props.dataTestid}-CbedsTbody-Number${parentIndex}-${cbed.id}`"
                          :rowspan="cbed?.rowColumn"
                        >
                          {{ inx + 1 }}
                        </YTableTd>

                        <!-- Тип родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentType${parentIndex}-${cbed.id}`"
                        >
                          <div class="modal-complect__wrapper">
                            <YBadges
                              type="blue"
                              :text="ProductTypeEnum[parent.parent_type]"
                            />
                          </div>
                        </YTableTd>

                        <!-- Изображение родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage${parentIndex}-${cbed.id}`"
                        >
                          <div class="modal-complect__wrapper">
                            <TableImage
                              class="modal-complect__image-preload"
                              :ava-alt="parent.parent_ava"
                              :ava-path="parent.parent_ava"
                            />
                          </div>
                        </YTableTd>

                        <!-- Обозначение родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td left"
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentDesignation${parentIndex}-${cbed.id}`"
                        >
                          {{ parent?.parent_designation || 'нет' }}
                        </YTableTd>

                        <!-- Кол-во по родителю -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td center"
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentNeeds${parentIndex}-${cbed.id}`"
                        >
                          {{ parent.needsByParent }}
                        </YTableTd>

                        <template v-if="parentIndex === 0">
                          <!-- Фото -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td extra-small-padding"
                            :data-testid="`${props.dataTestid}-CbedsTbody-Image${parentIndex}-${cbed.id}`"
                            :rowspan="cbed?.rowColumn"
                          >
                            <div class="modal-complect__wrapper">
                              <TableImage
                                class="modal-complect__image-preload"
                                :ava-alt="cbed.ava_path"
                                :ava-path="cbed.ava_path"
                                :data-testid="`${props.dataTestid}-CbedsTbody-Image`"
                              />
                            </div>
                          </YTableTd>

                          <!-- Обозначение -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-CbedsTbody-Designation${parentIndex}-${cbed.id}`"
                            :rowspan="cbed?.rowColumn"
                          >
                            {{ cbed.designation }}
                          </YTableTd>

                          <!-- Наименование СБ -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-CbedsTbody${parentIndex}-Name${cbed.id}`"
                            :rowspan="cbed?.rowColumn"
                          >
                            <TableNameCell
                              :attention="cbed?.attention"
                              :data-testid="`${props.dataTestid}-CbedsTbody${parentIndex}-NameCell${cbed.id}`"
                              :description="cbed?.description"
                              :discontinued="cbed.discontinued"
                              :is-link="false"
                            >
                              {{ cbed.name }}
                            </TableNameCell>
                          </YTableTd>

                          <!-- Потребность -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center"
                            :data-testid="`ModalComplect-CbedsTableBody${parentIndex}-commonNeeds${cbed.id}`"
                            :rowspan="cbed?.rowColumn"
                          >
                            {{ cbed.commonNeeds }}
                          </YTableTd>
                        </template>

                        <template v-else>
                          <!-- № (скрытая ячейка rowspan) -->
                          <YTableTd
                            style="display: none"
                            :data-testid="`${props.dataTestid}-CbedsTbody-1Empty${parentIndex}`"
                          />
                          <!-- Фото (скрытая ячейка rowspan) -->
                          <YTableTd
                            style="display: none"
                            :data-testid="`${props.dataTestid}-CbedsTbody-2Empty${parentIndex}`"
                          />
                          <!-- Обозначение (скрытая ячейка rowspan) -->
                          <YTableTd
                            style="display: none"
                            :data-testid="`${props.dataTestid}-CbedsTbody-3Empty${parentIndex}`"
                          />
                          <!-- Наименование СБ (скрытая ячейка rowspan) -->
                          <YTableTd
                            style="display: none"
                            :data-testid="`${props.dataTestid}-CbedsTbody-4Empty${parentIndex}`"
                          />
                          <!-- Потребность (скрытая ячейка rowspan) -->
                          <YTableTd
                            style="display: none"
                            :data-testid="`${props.dataTestid}-CbedsTbody-5Empty${parentIndex}`"
                          />
                        </template>
                      </YTableRow>
                    </template>
                  </template>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-Detal`"
            :open="isTourExpanded || expandedSections.detals"
            :type="AccordionTypeEnum.minor"
            @unmount-toggle="expandedSections.detals = $event"
          >
            <template #title>
              <h3
                data-tour-id="ModalComplect-Detals"
                :data-testid="`${props.dataTestid}-Accordion-Detal-Title`"
              >
                Детали ({{ state.detals.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionDetal-Content`"
            >
              <YTable
                class="modal-complect-table modal-complect-table_detals"
                :data-testid="`${props.dataTestid}-AccordionDetalContent-Table`"
              >
                <template #colspan>
                  <col style="width: 51px" />
                  <col style="width: 85px" />
                  <col style="width: 130px" />
                  <col style="width: 110px" />
                  <col style="width: 90px" />
                  <col style="width: 130px" />
                  <col style="width: 110px" />
                  <col style="width: 327px" />
                  <col style="width: 180px" />
                  <col style="width: 130px" />
                  <col style="width: 110px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-AccordionThead-TableRow`"
                  >
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th center"
                      data-excel-column="detals.number"
                      data-tour-id="ModalComplect-DetalsNumber"
                      :class="{
                        'selected-th': selectedExcelColumns.has('detals.number')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Number`"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.parentType"
                      data-tour-id="ModalComplect-DetalsParentType"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('detals.parentType')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-TypeParent`"
                    >
                      Тип родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.parentImage"
                      data-tour-id="ModalComplect-DetalsParentImage"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('detals.parentImage')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-ImageParent`"
                    >
                      Изображение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.parentDesignation"
                      data-tour-id="ModalComplect-DetalsParentDesignation"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'detals.parentDesignation'
                        )
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-DesignationParent`"
                    >
                      Обозначение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.parentQuantity"
                      data-tour-id="ModalComplect-DetalsParentQuantity"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'detals.parentQuantity'
                        )
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-CountParent`"
                    >
                      Кол-во по родителю
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.image"
                      data-tour-id="ModalComplect-DetalsImage"
                      :class="{
                        'selected-th': selectedExcelColumns.has('detals.image')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Photo`"
                    >
                      Фото
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.designation"
                      data-tour-id="ModalComplect-DetalsDesignation"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('detals.designation')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Designation`"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.name"
                      data-tour-id="ModalComplect-DetalsName"
                      :class="{
                        'selected-th': selectedExcelColumns.has('detals.name')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-NameDetal`"
                    >
                      Наименование детали
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.workpiece"
                      data-tour-id="ModalComplect-DetalsWorkpiece"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('detals.workpiece')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Material`"
                    >
                      Материал заготовки
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored table-in-column modal-complect-table__th"
                      data-excel-column="detals.parameters"
                      data-tour-id="ModalComplect-DetalsParameters"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('detals.parameters')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Size`"
                    >
                      Размер заготовки
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="detals.needs"
                      data-tour-id="ModalComplect-DetalsNeeds"
                      :class="{
                        'selected-th': selectedExcelColumns.has('detals.needs')
                      }"
                      :data-testid="`${props.dataTestid}-AccordionThead-Need`"
                    >
                      Потребность
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.loader">
                    <YTableRow
                      v-for="row in MODAL_COMPLECT_SKELETON_ROWS_COUNT"
                      :key="row"
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-DetalsTableBody-SkeletonRow${row}`"
                    >
                      <!-- Колонки скелетона: №, Тип родителя, Изображение родителя, Обозначение родителя, Кол-во по родителю, Фото, Обозначение, Наименование детали, Материал заготовки, Размер заготовки, Потребность -->
                      <YTableTd
                        v-for="column in DETALS_TABLE_COLUMNS_COUNT"
                        :key="column"
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-SkeletonRow${row}-Cell${column}`"
                      >
                        <YSkeleton class="modal-complect-table__skeleton" />
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-else>
                    <template
                      v-for="(detal, inx) of state.detals"
                      :key="detal.id"
                    >
                      <YTableRow
                        v-for="(parent, parentIndex) in detal.parents"
                        :key="parent.id"
                        v-permission-disabled="
                          getCatalogEntityViewPermission(
                            ActionEntityTypes.detal
                          )
                        "
                        class="table-yui-kit__tr modal-complect-table__row"
                        :data-testid="`${props.dataTestid}-Tbody-DetalsTableRow${detal.id}`"
                        @click="
                          showInformIzdel(detal.id, ActionEntityTypes.detal)
                        "
                      >
                        <!-- № -->
                        <YTableTd
                          v-if="parentIndex === 0"
                          class="table-yui-kit__td modal-complect-table__td center"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Index${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          {{ inx + 1 }}
                        </YTableTd>
                        <!-- Тип родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td modal-complect-table__td_parent-type center extra-small-padding"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ParentType${detal.id}`"
                        >
                          <div class="modal-complect__wrapper">
                            <YBadges
                              type="blue"
                              :text="ProductTypeEnum[parent.parent_type]"
                            />
                          </div>
                        </YTableTd>

                        <!-- Изображение родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                        >
                          <div class="modal-complect__wrapper">
                            <TableImage
                              class="modal-complect__image-preload"
                              :ava-alt="parent.parent_ava"
                              :ava-path="parent.parent_ava"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ImageDetal${detal.id}`"
                            />
                          </div>
                        </YTableTd>
                        <!-- Обозначение родителя -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ParentDesignation${detal.id}`"
                        >
                          {{ parent?.parent_designation || 'нет' }}
                        </YTableTd>
                        <!-- Кол-во по родителю -->
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td center"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-needsByParent${detal.id}`"
                        >
                          {{ parent.needsByParent }}
                        </YTableTd>

                        <template v-if="parentIndex === 0">
                          <!-- Фото -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td extra-small-padding"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            <div class="modal-complect__wrapper">
                              <TableImage
                                class="modal-complect__image-preload"
                                :ava-alt="detal.ava_path"
                                :ava-path="detal.ava_path"
                                :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload${detal.id}`"
                              />
                            </div>
                          </YTableTd>
                          <!-- Обозначение -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-Designation${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            {{ detal.designation }}
                          </YTableTd>
                          <!-- Наименование детали -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-Name${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            <TableNameCell
                              :attention="detal?.attention"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-NameCell${detal.id}`"
                              :description="detal?.description"
                              :discontinued="detal.discontinued"
                              :is-link="false"
                            >
                              {{ detal.name }}
                            </TableNameCell>
                          </YTableTd>
                          <!-- Материал заготовки -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ZagName${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            {{ detal?.zag?.name }}
                          </YTableTd>
                          <!-- Размер заготовки -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center small-padding"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterization${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            <TableZag
                              :key="detal.id"
                              :characteristics="
                                detal?.workpiece_characterization
                              "
                              :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterizationTable${detal.id}`"
                            />
                          </YTableTd>
                          <!-- Потребность -->
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-CommonNeeds${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            {{ detal.commonNeeds || 1 }}
                          </YTableTd>
                        </template>
                        <template v-else>
                          <!-- Фото (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                          <!-- Обозначение (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                          <!-- Наименование детали (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                          <!-- Материал заготовки (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                          <!-- Размер заготовки (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                          <!-- Потребность (скрытая ячейка rowspan) -->
                          <YTableTd style="display: none" />
                        </template>
                      </YTableRow>
                    </template>
                  </template>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-BuyersMaterial`"
            :open="isTourExpanded || expandedSections.bought"
            :type="AccordionTypeEnum.minor"
            @unmount-toggle="expandedSections.bought = $event"
          >
            <template #title>
              <h3
                data-tour-id="ModalComplect-Bought"
                :data-testid="`${props.dataTestid}-Accordion-BuyersMaterial-Title`"
              >
                Покупные материалы ({{ state.materials.two.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Content`"
            >
              <YTable
                class="modal-complect-table modal-complect-table_materials"
                :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Table`"
              >
                <template #colspan>
                  <col style="width: 68px" />
                  <col style="width: 1118px" />
                  <col style="width: 260px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="bought.number"
                      data-tour-id="ModalComplect-BoughtNumber"
                      :class="{
                        'selected-th': selectedExcelColumns.has('bought.number')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="bought.name"
                      data-tour-id="ModalComplect-BoughtName"
                      :class="{
                        'selected-th': selectedExcelColumns.has('bought.name')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="bought.quantity"
                      data-tour-id="ModalComplect-BoughtQuantity"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('bought.quantity')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Count`"
                    >
                      Кол-во
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.loader">
                    <YTableRow
                      v-for="row in MODAL_COMPLECT_SKELETON_ROWS_COUNT"
                      :key="row"
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-BuyersMaterial-SkeletonRow${row}`"
                    >
                      <!-- Колонки скелетона: №, Наименование, Кол-во -->
                      <YTableTd
                        v-for="column in MATERIALS_TABLE_COLUMNS_COUNT"
                        :key="column"
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-BuyersMaterial-SkeletonRow${row}-Cell${column}`"
                      >
                        <YSkeleton class="modal-complect-table__skeleton" />
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-else>
                    <YTableRow
                      v-for="(material, inx) of state.materials.two"
                      :key="material.id"
                      v-permission-disabled="
                        getCatalogEntityViewPermission(
                          ActionEntityTypes.material
                        )
                      "
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-Tbody-TableRow${material.id}`"
                      @click="openMaterial(material.id)"
                    >
                      <!-- № -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td center"
                        :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                      >
                        {{ inx + 1 }}
                      </YTableTd>
                      <!-- Наименование -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td left"
                        :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                      >
                        {{ material?.name }}
                      </YTableTd>
                      <!-- Кол-во -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td center"
                        :data-testid="`${props.dataTestid}-Tbody-Count${material.id}`"
                      >
                        {{ material.needs }}
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-MaterialDetal`"
            :open="isTourExpanded || expandedSections.raw"
            :type="AccordionTypeEnum.minor"
            @unmount-toggle="expandedSections.raw = $event"
          >
            <template #title>
              <h3
                data-tour-id="ModalComplect-Raw"
                :data-testid="`${props.dataTestid}-Accordion-MaterialDetal-Title`"
              >
                Материалы для деталей ({{ state.materials.one.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-MaterialDetal-Content`"
            >
              <YTable
                class="modal-complect-table modal-complect-table_materials"
                :data-testid="`${props.dataTestid}-ModalComplect-MateriaDetalTable`"
              >
                <template #colspan>
                  <col style="width: 68px" />
                  <col style="width: 1176px" />
                  <col style="width: 202px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="raw.number"
                      data-tour-id="ModalComplect-RawNumber"
                      :class="{
                        'selected-th': selectedExcelColumns.has('raw.number')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="raw.name"
                      data-tour-id="ModalComplect-RawName"
                      :class="{
                        'selected-th': selectedExcelColumns.has('raw.name')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="raw.parameters"
                      data-tour-id="ModalComplect-RawParameters"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('raw.parameters')
                      }"
                      :data-testid="`${props.dataTestid}-Thead-Meters`"
                    >
                      Параметры
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.loader">
                    <YTableRow
                      v-for="row in MODAL_COMPLECT_SKELETON_ROWS_COUNT"
                      :key="row"
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-MaterialDetal-SkeletonRow${row}`"
                    >
                      <!-- Колонки скелетона: №, Наименование, Параметры -->
                      <YTableTd
                        v-for="column in MATERIALS_TABLE_COLUMNS_COUNT"
                        :key="column"
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-MaterialDetal-SkeletonRow${row}-Cell${column}`"
                      >
                        <YSkeleton class="modal-complect-table__skeleton" />
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-else>
                    <YTableRow
                      v-for="(material, inx) of state.materials.one"
                      :key="material.id"
                      v-permission-disabled="
                        getCatalogEntityViewPermission(
                          ActionEntityTypes.material
                        )
                      "
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-Tbody-MaterialsOneTableRow${material.id}`"
                      @click="openMaterial(material.id)"
                    >
                      <!-- № -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td center"
                        :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                      >
                        {{ inx + 1 }}
                      </YTableTd>
                      <!-- Наименование -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td left"
                        :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                      >
                        {{ material?.name }}
                      </YTableTd>
                      <!-- Параметры -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-Tbody-Length${material.id}`"
                      >
                        <div class="modal-complect__wrapper">
                          <TableZagMaterial
                            :key="material.id"
                            class="modal-complect__zag-material"
                            :data-testid="`${props.dataTestid}-MaterialTableBody-WorkpieceCharacterizationTable${material.id}`"
                            :len="material?.len || 0"
                            :mass="material?.mass || 0"
                            :square="material.square"
                          />
                        </div>
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-MaterialRashod`"
            :open="isTourExpanded || expandedSections.consumables"
            :type="AccordionTypeEnum.minor"
            @unmount-toggle="expandedSections.consumables = $event"
          >
            <template #title>
              <h3
                data-tour-id="ModalComplect-Consumables"
                :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Title`"
              >
                Расходные материалы ({{ state.materials.three.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Content`"
            >
              <YTable
                class="modal-complect-table modal-complect-table_materials"
                :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Table`"
              >
                <template #colspan>
                  <col style="width: 68px" />
                  <col style="width: 1118px" />
                  <col style="width: 260px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-TableRow`"
                  >
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="consumables.number"
                      data-tour-id="ModalComplect-ConsumablesNumber"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('consumables.number')
                      }"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Number`"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="consumables.name"
                      data-tour-id="ModalComplect-ConsumablesName"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('consumables.name')
                      }"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Name`"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      data-excel-column="consumables.quantity"
                      data-tour-id="ModalComplect-ConsumablesQuantity"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'consumables.quantity'
                        )
                      }"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Count`"
                    >
                      Кол-во
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.loader">
                    <YTableRow
                      v-for="row in MODAL_COMPLECT_SKELETON_ROWS_COUNT"
                      :key="row"
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-MaterialRashod-SkeletonRow${row}`"
                    >
                      <!-- Колонки скелетона: №, Наименование, Кол-во -->
                      <YTableTd
                        v-for="column in MATERIALS_TABLE_COLUMNS_COUNT"
                        :key="column"
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-MaterialRashod-SkeletonRow${row}-Cell${column}`"
                      >
                        <YSkeleton class="modal-complect-table__skeleton" />
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-else>
                    <YTableRow
                      v-for="(material, inx) of state.materials.three"
                      :key="material.id"
                      v-permission-disabled="
                        getCatalogEntityViewPermission(
                          ActionEntityTypes.material
                        )
                      "
                      class="table-yui-kit__tr modal-complect-table__row"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-TableRow${material.id}`"
                      @click="openMaterial(material.id)"
                    >
                      <!-- № -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td center"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Number${material.id}`"
                      >
                        {{ inx + 1 }}
                      </YTableTd>
                      <!-- Наименование -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td left"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Name${material.id}`"
                      >
                        {{ material?.name }}
                      </YTableTd>
                      <!-- Кол-во -->
                      <YTableTd
                        class="table-yui-kit__td modal-complect-table__td"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Count${material.id}`"
                      >
                        {{ material.needs }}
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>
              </YTable>
            </div>
          </Accordion>
        </div>
      </div>
    </div>
    <ModalDetal
      :id="state.parametrsDetal"
      :data-testid="`${props.dataTestid}-ModalDetal${state.parametrsDetal}`"
      :open="state.isShowDetalModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :data-testid="`${props.dataTestid}-ModalCbed${state.parametrsCbed}`"
      :open="state.isShowCbedModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalMaterialInformation
      :id="state.materialId"
      :data-testid="`${props.dataTestid}-ModalMaterialInformation${state.materialId}`"
      :open="Boolean(state.materialId)"
      @unmount-close="unmountCloseModal"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { useOnboardingStore } from '@/stores/onboarding';
import { modalComplectTour } from './modal-complect.tour';
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация"
 */

import { showMessage } from '@/utils';
import { random } from 'lodash';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { nextTick, ref, reactive, onMounted, watch } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import {
  ActionEntityTypes,
  IzdType,
  buildFullSpecificationTables,
  fullSpecificationIncludes,
  CreateFullSpecificationExcelExportSchema,
  ExcelExportReportType,
  FullSpecificationExcelColumnDefinitions
} from '@pksep/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import TableZagMaterial from '../Metalloworking/TableZagMaterial.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import BaseImage from '@/UI/Files/BaseImage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { ProductTypeEnum } from '@/utils/enums';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emit = defineEmits(['unmount']);
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const onboardingStore = useOnboardingStore();
const { startThisTour } = useTour('modal-complect-tour', modalComplectTour);
const isTourExpanded = ref(false);
const expandedSections = reactive({
  cbeds: true,
  detals: true,
  bought: true,
  raw: true,
  consumables: false
});

/** Открывает все разделы, чтобы тур мог найти шаги для их столбцов. */
const startSpecificationTour = async (): Promise<void> => {
  // Дожидаемся появления заголовков перед регистрацией шагов.
  isTourExpanded.value = true;
  await nextTick();

  startThisTour();
};

watch(
  () => onboardingStore.isTourRunning,
  isRunning => {
    // После завершения снова отображаем разделы по выбору пользователя.
    if (!isRunning) isTourExpanded.value = false;
  }
);

const MODAL_COMPLECT_SKELETON_ROWS_COUNT = 5;
const CBEDS_TABLE_COLUMNS_COUNT = 9;
const DETALS_TABLE_COLUMNS_COUNT = 11;
const MATERIALS_TABLE_COLUMNS_COUNT = 3;

const state = reactive({
  openModal: false,
  loader: false,
  printLoader: false,
  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsDetal: null,
  isShowDetalModal: false,
  materialKey: random(1, 999),
  materialId: null,
  deepSpetification: null,

  materials: {
    one: [],
    two: [],
    three: []
  },
  cbeds: [],
  detals: [],

  entity: null
});

/**
 * Закрывает вложенные модальные окна сущностей и материалов.
 */
const unmountCloseModal = (): void => {
  state.materialId = null;
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
};

/** Завершает состояние ожидания открытия системного окна печати. */
const stopPrintLoader = (): void => {
  state.printLoader = false;
};

/** Даёт браузеру отрисовать overlay до тяжёлого клонирования DOM в print-js. */
const waitPrintLoaderRender = async (): Promise<void> => {
  await nextTick();
  await new Promise<void>(resolve => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
};

/** Открывает прежнюю печать полной спецификации текущей модалки. */
const handlePrint = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  if (state.printLoader) return;

  const printable = `modal-complect-${props.id}`;

  if (!document.getElementById(printable)) {
    showMessage('', 'Не найден блок для печати', 'w');
    return;
  }

  state.printLoader = true;
  await waitPrintLoaderRender();

  try {
    await printTableSafely({
      columnSelection,
      printable,
      type: 'html',
      targetStyles: ['*'],
      scanStyles: true,
      documentTitle: 'Полная спецификация',
      ignoreElements: ['print-button'],
      font_size: '10pt',
      maxWidth: 9999,
      onLoadingEnd: stopPrintLoader,
      onError: () => {
        stopPrintLoader();
        showMessage('', 'Не удалось открыть окно печати', 'e');
      },
      style: `
        @media print {
          * {
            overflow: visible !important;
            height: auto !important;
          }
          body {
            zoom: 0.8;
          }
        }
      `
    });
  } catch {
    stopPrintLoader();
    showMessage('', 'Не удалось открыть окно печати', 'e');
  }
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const createExcelRequest = (columns: string[]) =>
  CreateFullSpecificationExcelExportSchema.parse({
    reportType: ExcelExportReportType.fullSpecification,
    columns,
    filters: { entityId: props.id, entityType: props.type }
  });

/**
 * Закрывает текущую модалку и уведомляет родителя о размонтировании.
 */
const closeModal = (): void => {
  // При размонтировании ModalRight может повторно сообщить о закрытии.
  if (!state.openModal) return;

  state.openModal = false;

  emit('unmount');
};

/**
 * Открывает информационную модалку для сборочной единицы или детали.
 *
 * @param id - Идентификатор выбранной сущности.
 * @param type - Тип выбранной сущности.
 */
const showInformIzdel = (id: number, type: ActionEntityTypes): void => {
  // Нулевой идентификатор не должен открывать пустую модалку.
  if (!id) return;

  // Не открываем карточку без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(type)) return;

  if (type === ActionEntityTypes.cbed) {
    state.parametrsCbed = id;
    state.isShowCbedModal = true;
  }

  if (type === ActionEntityTypes.detal) {
    state.parametrsDetal = id;
    state.isShowDetalModal = true;
  }
};

/**
 * Открывает модалку с информацией о материале.
 *
 * @param id - Идентификатор выбранного материала.
 */
const openMaterial = (id: number): void => {
  // Не открываем карточку материала без права просмотра базы материалов.
  if (!canViewCatalogEntity(ActionEntityTypes.material)) return;

  // Обновляем ключ, чтобы вложенный компонент перечитал выбранный материал.
  state.materialKey = random(1, 999);
  state.materialId = id;
};

/**
 * Загружает полную спецификацию и раскладывает данные по таблицам модалки.
 */
onMounted(async () => {
  if (!props.id || !props.type) {
    return showMessage('', 'Не правильно переданы параметры', 'w');
  }

  // Единый набор include/attributes нужен для запроса изделия и сборочной единицы.
  const incldes = fullSpecificationIncludes();

  state.openModal = true;

  // Пока запрос выполняется, таблицы показывают скелетон вместо строк.
  state.loader = true;

  state.deepSpetification =
    props.type === ActionEntityTypes.cbed
      ? await cbedStore.getAllChildrensListCbed({
          cbedId: props.id,
          ...incldes
        })
      : await productStore.getAllChildrensListProduct({
          productId: props.id,
          ...incldes
        });

  if (!state.deepSpetification) {
    state.openModal = false;
    state.loader = false;
    return showMessage('', 'Произошла ошибка', 'w');
  }

  const tables = buildFullSpecificationTables({
    ...state.deepSpetification,
    entity_type:
      props.type === ActionEntityTypes.cbed ? IzdType.cbed : IzdType.product
  });
  state.cbeds = tables.cbeds;
  state.detals = tables.detals;
  state.materials = tables.materials;

  state.loader = false;
});
</script>

<style scoped>
.modal {
  width: 1560px;
}

.modal-complect__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.modal-complect__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.head_block {
  display: flex;
  gap: 30px;
}

.modal-complect__actions {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.print-button {
  height: 40px;
}

.description_main_block {
  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;

    & > span {
      color: var(--text-brand);
    }

    & h3 {
      margin: 0;

      & svg {
        vertical-align: middle;
        margin-left: 10px;
      }
    }

    & span {
      font-size: 18px;
    }
  }

  & :deep(.button-yui-kit) {
    gap: 10px;
  }
}

.modal_complect_accordion {
  margin-top: 20px;

  &.disabled {
    pointer-events: none;
    padding-bottom: 0 !important;

    & .modal_complect_accordion__content {
      display: none;
    }
  }

  & :deep(.accordion-yui-kit__summary) {
    grid-template-columns: auto;

    & svg {
      position: absolute;
    }
  }

  h3 {
    margin: 0;
    text-align: center;
    font-size: 16px;
    font-weight: 700;
    line-height: 19.36px;
  }

  .modal_complect_accordion__content {
    width: 100%;
    padding: 0 15px;

    & table {
      width: 100%;
      overflow: hidden;

      & thead {
        position: static;

        & th {
          font-size: 14px;
          height: 66px;
        }
      }

      & tr {
        background: var(--surface-overlay);

        td {
          &.small-padding {
            padding: 8px;
          }

          &.extra-small-padding {
            padding: 3.9px;
          }

          & > div {
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }

        & > td.left {
          text-align: left;
        }

        & :deep(.table-yui-kit__th) {
          border-radius: 0;
        }

        &:hover {
          background: var(--table-surface-hover);

          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr td) {
            background-color: var(--surface-overlay);
          }
        }
      }
    }
  }
}

.modal-complect__tables {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-complect__text-skeleton {
  width: 100%;
  height: 1lh;
}

.modal-complect-table :deep(.head-table-row) {
  background: var(--surface-overlay);
}

.modal-complect-table th {
  height: 66px;
}

/* После первой строки rowspan ячейка типа родителя становится первой в строке. */
.modal-complect-table_detals .modal-complect-table__td_parent-type {
  border-left: 0.5px solid var(--border-table);
}

.modal-complect-table__skeleton {
  width: 100%;
  height: 18px;
}

@media print {
  .no-print {
    display: none !important;
  }
}

.modal-complect table td {
  height: 40px;
}

.modal-complect__image {
  width: 266px;
  height: 220px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 15px;
}

.modal-complect__image-preload {
  width: 85px;
  height: 75px;
}

.modal-complect__wrapper {
  display: flex;
  justify-content: center;
}

.modal-complect__zag-material {
  width: 120px;
}
</style>
