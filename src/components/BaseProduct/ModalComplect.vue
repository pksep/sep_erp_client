<template>
  <YModal
    class="modal right-menu-modal"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <div :data-testid="`${props.dataTestid}-Content`">
      <div
        :id="`modal-complect-${props.id}`"
        class="modal-complect"
        :data-testid="`${props.dataTestid}-ModalComplect`"
      >
        <h3
          class="modal-complect__title"
          :data-testid="`${props.dataTestid}-${props.dataTestid}-Title`"
        >
          Полная спецификация
        </h3>

        <div class="head_block" :data-testid="`${props.dataTestid}-HeadBlock`">
          <BaseImage
            class="img_main"
            :alt="state.deepSpetification?.name"
            :src="state.deepSpetification?.ava_path"
          />
          <div
            class="description_main_block"
            :data-testid="`${props.dataTestid}-Description-MainBlock`"
          >
            <div :data-testid="`${props.dataTestid}-MainBlock-Name`">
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

            <YButton
              id="print-button"
              class="no-print print-button"
              type="primary"
              :data-testid="`${props.dataTestid}-HandlePrint`"
              :disabled="state.loader"
              @click="handlePrint"
            >
              <template #left-icon>
                <YIcon height="16" name="printer" width="16" />
              </template>
              Печать
            </YButton>
          </div>
        </div>

        <div class="modal-complect__tables">
          <Accordion
            open
            :data-testid="`${props.dataTestid}-Accordion-Cbed`"
            :title="`Сборочная единица (${state.cbeds.length})`"
            :type="AccordionTypeEnum.minor"
          >
            <template v-slot:summary>
              <h3 :data-testid="`${props.dataTestid}-AccordionCbed-Title`">
                Сборочная единица ({{ state.cbeds.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionCbed-Content`"
            >
              <div class="table-yui-kit__border">
                <YTable
                  class="modal-complect-table modal-complect-table_cbed"
                  :data-testid="`${props.dataTestid}-AccordionCbed-Table`"
                >
                  <template #colspan>
                    <col style="width: 66px" />
                    <col style="width: 85px" />
                    <col style="width: 170px" />
                    <col style="width: 140px" />
                    <col style="width: 85px" />
                    <col style="width: 325px" />
                    <col style="width: 240px" />
                    <col style="width: 475px" />
                    <col style="width: 105px" />
                  </template>

                  <template #head>
                    <YHeadTableRow
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-Thead-TableRow`"
                    >
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Number`"
                      >
                        №
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-TypeParent`"
                      >
                        Тип родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-ImageParent`"
                      >
                        Изображение родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-DesignationParent`"
                      >
                        Обозначение родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-CountByParent`"
                      >
                        Кол-во по родителю
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Photo`"
                      >
                        Фото
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Designation`"
                      >
                        Обозначение
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Name`"
                      >
                        Наименование СБ
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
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
                      <template
                        v-for="(cbed, inx) of state.cbeds"
                        :key="cbed.id"
                      >
                        <YTableRow
                          v-for="(parent, parentIndex) in cbed.parents"
                          :key="parent.id"
                          class="table-yui-kit__tr modal-complect-table__row"
                          :data-testid="`${props.dataTestid}-CbedsTbodyRow${cbed.id}-${parentIndex}`"
                          @click="
                            showInformIzdel(cbed.id, ActionEntityTypes.cbed)
                          "
                        >
                          <YTableTd
                            v-if="parentIndex === 0"
                            class="table-yui-kit__td modal-complect-table__td"
                            :data-testid="`${props.dataTestid}-CbedsTbody-Number${parentIndex}-${cbed.id}`"
                            :rowspan="cbed?.rowColumn"
                          >
                            {{ inx + 1 }}
                          </YTableTd>

                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentType${parentIndex}-${cbed.id}`"
                          >
                            {{ $tt(`entityNames.${parent.parent_type}`) }}
                          </YTableTd>

                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage${parentIndex}-${cbed.id}`"
                          >
                            <div
                              :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage-Wrapper`"
                            >
                              <BaseImage
                                class="img_preload"
                                :alt="parent.parent_ava"
                                :src="parent.parent_ava"
                              />
                            </div>
                          </YTableTd>

                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentDesignation${parentIndex}-${cbed.id}`"
                          >
                            {{ parent?.parent_designation || 'нет' }}
                          </YTableTd>

                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentNeeds${parentIndex}-${cbed.id}`"
                          >
                            {{ parent.needsByParent }}
                          </YTableTd>

                          <template v-if="parentIndex === 0">
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td extra-small-padding"
                              :data-testid="`${props.dataTestid}-CbedsTbody-Image${parentIndex}-${cbed.id}`"
                              :rowspan="cbed?.rowColumn"
                            >
                              <div
                                :data-testid="`${props.dataTestid}-CbedsTbody-Image-Wrapper`"
                              >
                                <BaseImage
                                  class="img_preload"
                                  :alt="cbed.ava_path"
                                  :data-testid="`${props.dataTestid}-CbedsTbody-Image`"
                                  :src="cbed.ava_path"
                                />
                              </div>
                            </YTableTd>

                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td left"
                              :data-testid="`${props.dataTestid}-CbedsTbody-Designation${parentIndex}-${cbed.id}`"
                              :rowspan="cbed?.rowColumn"
                            >
                              {{ cbed.designation }}
                            </YTableTd>

                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td left"
                              :data-testid="`${props.dataTestid}-CbedsTbody${parentIndex}-Name${cbed.id}`"
                              :rowspan="cbed?.rowColumn"
                            >
                              {{ cbed.name }}
                              <AlertTriangle
                                v-if="cbed?.attention"
                                :text="cbed?.description"
                              />
                              <DiscontinuedIcon v-if="cbed.discontinued" />
                            </YTableTd>

                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td center"
                              :data-testid="`ModalComplect-CbedsTableBody${parentIndex}-commonNeeds${cbed.id}`"
                              :rowspan="cbed?.rowColumn"
                            >
                              {{ cbed.commonNeeds }}
                            </YTableTd>
                          </template>

                          <template v-else>
                            <YTableTd
                              style="display: none"
                              :data-testid="`${props.dataTestid}-CbedsTbody-1Empty${parentIndex}`"
                            />
                            <YTableTd
                              style="display: none"
                              :data-testid="`${props.dataTestid}-CbedsTbody-2Empty${parentIndex}`"
                            />
                            <YTableTd
                              style="display: none"
                              :data-testid="`${props.dataTestid}-CbedsTbody-3Empty${parentIndex}`"
                            />
                            <YTableTd
                              style="display: none"
                              :data-testid="`${props.dataTestid}-CbedsTbody-4Empty${parentIndex}`"
                            />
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
            </div>
          </Accordion>

          <Accordion
            open
            :data-testid="`${props.dataTestid}-Accordion-Detal`"
            :title="`Детали (${state.detals.length})`"
            :type="AccordionTypeEnum.minor"
          >
            <template v-slot:summary>
              <h3
                :data-testid="`${props.dataTestid}-AccordionDetal-Title`"
              ></h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionDetal-Content`"
            >
              <div class="table-yui-kit__border">
                <YTable
                  class="modal-complect-table modal-complect-table_detals"
                  :data-testid="`${props.dataTestid}-AccordionDetalContent-Table`"
                >
                  <template #colspan>
                    <col style="width: 66px" />
                    <col style="width: 85px" />
                    <col style="width: 170px" />
                    <col style="width: 140px" />
                    <col style="width: 85px" />
                    <col style="width: 170px" />
                    <col style="width: 120px" />
                    <col style="width: 205px" />
                    <col style="width: 220px" />
                    <col style="width: 250px" />
                    <col style="width: 105px" />
                  </template>

                  <template #head>
                    <YHeadTableRow
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-AccordionThead-TableRow`"
                    >
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-Number`"
                      >
                        №
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-TypeParent`"
                      >
                        Тип родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-ImageParent`"
                      >
                        Изображение родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-DesignationParent`"
                      >
                        Обозначение родителя
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-CountParent`"
                      >
                        Кол-во по родителю
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-Photo`"
                      >
                        Фото
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-Designation`"
                      >
                        Обозначение
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-NameDetal`"
                      >
                        Наименование детали
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-Material`"
                      >
                        Материал заготовки
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored table-in-column modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-AccordionThead-Size`"
                      >
                        Размер заготовки
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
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
                          class="table-yui-kit__tr modal-complect-table__row"
                          :data-testid="`${props.dataTestid}-Tbody-DetalsTableRow${detal.id}`"
                          @click="
                            showInformIzdel(detal.id, ActionEntityTypes.detal)
                          "
                        >
                          <YTableTd
                            v-if="parentIndex === 0"
                            class="table-yui-kit__td modal-complect-table__td"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-Index${detal.id}`"
                            :rowspan="detal.rowColumn"
                          >
                            {{ inx + 1 }}
                          </YTableTd>
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ParentType${detal.id}`"
                          >
                            {{ $tt(`entityNames.${parent.parent_type}`) }}
                          </YTableTd>

                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                          >
                            <div
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ImageWrapper${detal.id}`"
                            >
                              <BaseImage
                                class="img_preload"
                                :alt="parent.parent_ava"
                                :data-testid="`${props.dataTestid}-DetalsTableBody-ImageDetal${detal.id}`"
                                :src="parent.parent_ava"
                              />
                            </div>
                          </YTableTd>
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td left"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ParentDesignation${detal.id}`"
                          >
                            {{ parent?.parent_designation || 'нет' }}
                          </YTableTd>
                          <YTableTd
                            class="table-yui-kit__td modal-complect-table__td center"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-needsByParent${detal.id}`"
                          >
                            {{ parent.needsByParent }}
                          </YTableTd>

                          <template v-if="parentIndex === 0">
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td extra-small-padding"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                              :rowspan="detal.rowColumn"
                            >
                              <div
                                :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload-Wrapper${detal.id}`"
                              >
                                <BaseImage
                                  class="img_preload"
                                  :alt="detal.ava_path"
                                  :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload${detal.id}`"
                                  :src="detal.ava_path"
                                />
                              </div>
                            </YTableTd>
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td left"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-Designation${detal.id}`"
                              :rowspan="detal.rowColumn"
                            >
                              {{ detal.designation }}
                            </YTableTd>
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td left"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-Name${detal.id}`"
                              :rowspan="detal.rowColumn"
                            >
                              {{ detal.name }}
                              <AlertTriangle
                                v-if="detal?.attention"
                                :text="detal?.description"
                              />
                              <DiscontinuedIcon v-if="detal.discontinued" />
                            </YTableTd>
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td left"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ZagName${detal.id}`"
                              :rowspan="detal.rowColumn"
                            >
                              {{ detal?.zag?.name }}
                            </YTableTd>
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
                            <YTableTd
                              class="table-yui-kit__td modal-complect-table__td center"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-CommonNeeds${detal.id}`"
                              :rowspan="detal.rowColumn"
                            >
                              {{ detal.commonNeeds || 1 }}
                            </YTableTd>
                          </template>
                          <template v-else>
                            <YTableTd style="display: none" />
                            <YTableTd style="display: none" />
                            <YTableTd style="display: none" />
                            <YTableTd style="display: none" />
                            <YTableTd style="display: none" />
                            <YTableTd style="display: none" />
                          </template>
                        </YTableRow>
                      </template>
                    </template>
                  </template>
                </YTable>
              </div>
            </div>
          </Accordion>

          <Accordion
            open
            :data-testid="`${props.dataTestid}-Accordion-BuyersMaterial`"
            :title="`Покупные материалы (${state.materials.two.length})`"
            :type="AccordionTypeEnum.minor"
          >
            <template v-slot:summary>
              <h3
                :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Title`"
              ></h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Content`"
            >
              <div class="table-yui-kit__border">
                <YTable
                  class="modal-complect-table modal-complect-table_materials"
                  :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Table`"
                >
                  <template #colspan>
                    <col style="width: 66px" />
                    <col />
                    <col style="width: 180px" />
                  </template>

                  <template #head>
                    <YHeadTableRow
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-Thead-TableRow`"
                    >
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Number`"
                      >
                        №
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Name`"
                      >
                        Наименование
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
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
                        class="table-yui-kit__tr modal-complect-table__row"
                        :data-testid="`${props.dataTestid}-Tbody-TableRow${material.id}`"
                        @click="openMaterial(material.id)"
                      >
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                        >
                          {{ inx + 1 }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td left"
                          :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                        >
                          {{ material?.name }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Tbody-Count${material.id}`"
                        >
                          {{ material.count_to_obj }}
                        </YTableTd>
                      </YTableRow>
                    </template>
                  </template>
                </YTable>
              </div>
            </div>
          </Accordion>

          <Accordion
            open
            :data-testid="`${props.dataTestid}-Accordion-MaterialDetal`"
            :title="`Материалы для деталей (${state.materials.one.length})`"
            :type="AccordionTypeEnum.minor"
          >
            <template v-slot:summary>
              <h3 :data-testid="`${props.dataTestid}-MaterialDetal-Title`">
                Материалы для деталей ({{ state.materials.one.length }})
              </h3>
            </template>

            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-MaterialDetal-Content`"
            >
              <div class="table-yui-kit__border">
                <YTable
                  class="modal-complect-table modal-complect-table_materials"
                  :data-testid="`${props.dataTestid}-ModalComplect-MateriaDetalTable`"
                >
                  <template #colspan>
                    <col style="width: 66px" />
                    <col />
                    <col style="width: 220px" />
                  </template>

                  <template #head>
                    <YHeadTableRow
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-Thead-TableRow`"
                    >
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Number`"
                      >
                        №
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Thead-Name`"
                      >
                        Наименование
                      </YTableTh>

                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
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
                        class="table-yui-kit__tr modal-complect-table__row"
                        :data-testid="`${props.dataTestid}-Tbody-MaterialsOneTableRow${material.id}`"
                        @click="openMaterial(material.id)"
                      >
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                        >
                          {{ inx + 1 }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td left"
                          :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                        >
                          {{ material?.name }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Tbody-Length${material.id}`"
                        >
                          <TableZagMaterial
                            :key="material.id"
                            :data-testid="`${props.dataTestid}-MaterialTableBody-WorkpieceCharacterizationTable${material.id}`"
                            :len="material?.len || 0"
                            :mass="material?.mass || 0"
                            :square="material.square"
                          />
                        </YTableTd>
                      </YTableRow>
                    </template>
                  </template>
                </YTable>
              </div>
            </div>
          </Accordion>

          <Accordion
            :data-testid="`${props.dataTestid}-Accordion-MaterialRashod`"
            :title="`Расходные материалы (${state.materials.three.length})`"
            :type="AccordionTypeEnum.minor"
          >
            <div
              class="modal_complect_accordion__content"
              :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Content`"
            >
              <div class="table-yui-kit__border">
                <YTable
                  class="modal-complect-table modal-complect-table_materials"
                  :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Table`"
                >
                  <template #colspan>
                    <col style="width: 66px" />
                    <col />
                    <col style="width: 180px" />
                  </template>

                  <template #head>
                    <YHeadTableRow
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-TableRow`"
                    >
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Number`"
                      >
                        №
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Name`"
                      >
                        Наименование
                      </YTableTh>
                      <YTableTh
                        class="table-yui-kit__th colored modal-complect-table__th"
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
                        class="table-yui-kit__tr modal-complect-table__row"
                        :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-TableRow${material.id}`"
                        @click="openMaterial(material.id)"
                      >
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Number${material.id}`"
                        >
                          {{ inx + 1 }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td left"
                          :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Name${material.id}`"
                        >
                          {{ material?.name }}
                        </YTableTd>
                        <YTableTd
                          class="table-yui-kit__td modal-complect-table__td"
                          :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Count${material.id}`"
                        >
                          {{ material.count_to_obj }}
                        </YTableTd>
                      </YTableRow>
                    </template>
                  </template>
                </YTable>
              </div>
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
  </YModal>
</template>
<script setup lang="ts">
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
import { reactive, onMounted } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import { ActionEntityTypes, IzdType, copyObject } from '@pksep/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import print from 'print-js';
import { $tt } from '@/utils/translate';
import TableZagMaterial from '../Metalloworking/TableZagMaterial.vue';
import BaseImage from '@/UI/Files/BaseImage.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emit = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const MODAL_COMPLECT_SKELETON_ROWS_COUNT = 5;
const CBEDS_TABLE_COLUMNS_COUNT = 9;
const DETALS_TABLE_COLUMNS_COUNT = 11;
const MATERIALS_TABLE_COLUMNS_COUNT = 3;

const state = reactive({
  openModal: false,
  loader: false,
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

/**
 * Открывает печать полной спецификации текущей модалки.
 */
const handlePrint = (): void => {
  // Передаем id контейнера, чтобы print-js забрал только содержимое спецификации.
  print({
    printable: `modal-complect-${props.id}`,
    type: 'html',
    targetStyles: ['*'],
    scanStyles: true,
    documentTitle: 'Полная спецификация',
    ignoreElements: ['print-button'],
    font_size: '10pt',
    maxWidth: 9999,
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
};

/**
 * Закрывает текущую модалку и уведомляет родителя о размонтировании.
 */
const closeModal = (): void => {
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
  // Обновляем ключ, чтобы вложенный компонент перечитал выбранный материал.
  state.materialKey = random(1, 999);
  state.materialId = id;
};

/**
 * Объединяет повторяющиеся позиции и считает потребность по родителям.
 *
 * @param targetArray - Список деталей или сборочных единиц из графа спецификации.
 * @returns Список уникальных позиций с родителями и суммарной потребностью.
 */
const appendNeeds = (targetArray: any[]): any[] => {
  const resultArray = [];
  const alreadyInIdsArray = new Set<number>();

  for (const item of targetArray) {
    // Повторно встреченные сущности уже будут учтены через duplicateItems.
    if (alreadyInIdsArray.has(item.id)) continue;
    const updatedItem = Object.assign({}, item);
    alreadyInIdsArray.add(updatedItem.id);

    const duplicateItems = targetArray.filter(
      targetArrayItem => targetArrayItem.id === updatedItem.id
    );

    const relativesIds = new Set();
    const filteredItems = [];

    for (const duplicateItem of duplicateItems) {
      // Родитель определяется парой id + type, так как id может пересекаться между типами сущностей.
      const compositeKey = `${duplicateItem.parent_id}_${duplicateItem.parent_type}`;

      if (relativesIds.has(compositeKey)) {
        const addedDuplicateItemIndex = filteredItems.findIndex(
          filteredItemsItem =>
            filteredItemsItem.parent_id === duplicateItem.parent_id &&
            filteredItemsItem.parent_type === duplicateItem.parent_type
        );

        filteredItems.splice(addedDuplicateItemIndex, 1, {
          ...filteredItems[addedDuplicateItemIndex],
          needs:
            filteredItems[addedDuplicateItemIndex].needs + duplicateItem.needs
        });
      } else {
        // Первый проход по родителю сохраняет строку, последующие проходы суммируются выше.
        relativesIds.add(compositeKey);
        filteredItems.push(duplicateItem);
      }
    }

    updatedItem.rowColumn = filteredItems.length;
    updatedItem.commonNeeds = filteredItems.reduce((prev, current) => {
      return prev + current.needs;
    }, 0);
    updatedItem.parents = filteredItems.map(currentItem => ({
      parent_ava: currentItem.parent_ava,
      needsByParent: currentItem.needs,
      parent_designation: currentItem.parent_designation,
      parent_name: currentItem.parent_name,
      parent_type: currentItem.parent_type,
      parent_id: currentItem.parent_id
    }));
    resultArray.push(updatedItem);
  }
  return resultArray;
};

/**
 * Фильтрует материалы по типу и суммирует параметры заготовок для деталей.
 *
 * @param deepSpetification - Полная спецификация изделия или сборочной единицы.
 * @param instanceType - Тип материала из materialGraph.
 * @returns Список материалов с рассчитанными массой, длиной и площадью.
 */
const filterMaterials = (
  deepSpetification: any,
  instanceType: number
): any[] => {
  const resultMaterials = [];
  // Берем только материалы нужной категории: для деталей, покупные или расходные.
  const filteredMaterial = deepSpetification.materialGraph.filter(
    material => material.instance_type == instanceType
  );

  for (const material of filteredMaterial) {
    const materialIndex = resultMaterials.findIndex(
      item => item.id === material.id
    );
    const detalsWithCurrentMaterial = state.detals.filter(
      detal => detal.mat_zag === material.id
    );

    const copyMaterial = copyObject(material);
    copyMaterial.mass = 0;
    copyMaterial.len = 0;
    copyMaterial.square = 0;
    for (const detal of detalsWithCurrentMaterial) {
      // Характеристики детали хранят числовые параметры как строки, поэтому приводим их к Number.
      const { workpiece_characterization, characteristic } = detal;
      copyMaterial.mass += Number(characteristic[0]?.znach) || 0;

      copyMaterial.square += Number(
        ((workpiece_characterization?.length || 0) *
          (workpiece_characterization?.width || 0)) /
          1000000
      );

      copyMaterial.workpieceCharacterization = workpiece_characterization;

      copyMaterial.len += Number(
        ((workpiece_characterization?.length || 0) / 1000).toFixed(3)
      );
    }

    // Округляем агрегаты до трех знаков, чтобы таблица не показывала длинные дроби.
    copyMaterial.square = Number(copyMaterial.square.toFixed(3));
    copyMaterial.mass = Number(copyMaterial.mass.toFixed(3));
    copyMaterial.len = Number(copyMaterial.len.toFixed(3));

    if (materialIndex === -1) {
      resultMaterials.push(copyMaterial);
    } else {
      resultMaterials[materialIndex].needs += copyMaterial.needs;
    }
  }

  return resultMaterials;
};

/**
 * Загружает полную спецификацию и раскладывает данные по таблицам модалки.
 */
onMounted(async () => {
  if (!props.id || !props.type) {
    return showMessage('', 'Не правильно переданы параметры', 'w');
  }

  // Единый набор include/attributes нужен для запроса изделия и сборочной единицы.
  const incldes = {
    isAppendedMaterials: true,
    includesDetals: ['materials'],
    attributes: [
      'id',
      'name',
      'designation',
      'ava_path',
      'discontinued',
      'attention',
      'description'
    ],
    attributesCbeds: [
      'id',
      'name',
      'designation',
      'ava_path',
      'discontinued',
      'attention',
      'description'
    ],
    attributesDetals: [
      'id',
      'name',
      'designation',
      'ava_path',
      'mat_zag',
      'characteristic',
      'workpiece_characterization',
      'discontinued',
      'attention',
      'description'
    ],
    attributesMaterials: ['id', 'name', 'instance_type'],
    isAppendedParentAttr: true
  };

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

  // Для строк СБ подтягиваем изображение родителя из корневой спецификации или cbedGraph.
  state.cbeds = state.deepSpetification.cbedGraph.map(cbed => {
    if (cbed.parent_type === IzdType.product)
      cbed.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === cbed.parent_id
      );
      if (findParent) cbed.parent_ava = findParent.ava_path;
    }

    return cbed;
  });
  // Для деталей дополнительно связываем материал заготовки и изображение родителя.
  state.detals = state.deepSpetification.detalsGraph.map(detal => {
    const findMaterial = state.deepSpetification.materialGraph.find(
      material => material.id === detal.mat_zag
    );
    if (findMaterial) {
      detal.zag = findMaterial;
      const { workpiece_characterization, characteristic } = detal;
      findMaterial.mass = Number(characteristic[0]?.znach) || 0;

      findMaterial.len = Number(
        ((workpiece_characterization?.length || 0) / 1000).toFixed(3)
      );
    }

    if (detal.parent_type === IzdType.product)
      detal.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === detal.parent_id
      );
      if (findParent) detal.parent_ava = findParent.ava_path;
    }

    return detal;
  });

  // После привязки родителей агрегируем потребности для строк с rowspan.
  state.detals = appendNeeds(state.detals);
  state.cbeds = appendNeeds(state.cbeds);

  // Материалы раскладываются по трем отдельным таблицам.
  state.materials.one = filterMaterials(state.deepSpetification, 1);
  state.materials.two = filterMaterials(state.deepSpetification, 2);
  state.materials.three = filterMaterials(state.deepSpetification, 3);

  state.loader = false;
});
</script>

<style scoped>
.modal {
  width: 100%;
  height: 100%;
  max-width: 80%;
}

.modal-complect {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  padding: 30px;
}

.modal-complect__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.head_block {
  display: flex;
  gap: 30px;

  & .print-button {
    height: 40px;
  }
}

.description_main_block {
  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;

    & > span {
      color: var(--primary-color);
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
  background-color: var(--background-light-color) !important;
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

  & :deep(.accordion-yui-kit__summary, .modal_complect_accordion__content) {
    background-color: var(--background-light-color);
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
  }
}

.img_main {
  width: 266px;
  height: 220px;
  border-radius: 15px;
  object-fit: contain;
}

.img_preload {
  width: 100px;
  height: 100px;
  border-radius: 2px;
}

.table-in-column {
  max-width: auto;
  min-width: 250px;
}

.modal-complect__tables {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
  max-width: 100%;
}

.modal_complect_accordion__content {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  padding: 0 15px;
}

.table-yui-kit__border {
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.modal-complect__text-skeleton {
  width: 260px;
  height: 22px;
}

.modal-complect-table {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  --scroll-border-radius: 0;
}

.modal-complect-table :deep(.table__table) {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  overflow: hidden;
}

.modal-complect-table_cbed :deep(.table__table) {
  min-width: 1691px;
}

.modal-complect-table_detals :deep(.table__table) {
  min-width: 1516px;
}

.modal-complect-table_materials :deep(.table__table) {
  min-width: 720px;
}

.modal-complect-table :deep(.scroll-wrapper),
.modal-complect-table :deep(.scroll-wrapper__vertical-wrapper),
.modal-complect-table :deep(.scroll-wrapper__horizont-wrapper),
.modal-complect-table :deep(.scroll-wrapper__slot) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.modal-complect-table :deep(.table__head) {
  position: static;
}

.modal-complect-table :deep(.head-table-row) {
  background: var(--white);
}

.modal-complect-table :deep(.table-th) {
  height: 66px;
  border-radius: 0;
  font-size: 14px;
  text-align: center;
}

.modal-complect-table :deep(.table-row) {
  background: var(--white);
  cursor: pointer;
}

.modal-complect-table :deep(.table-row:hover .table-td) {
  background: var(--primary-hover-light-color);
}

.modal-complect-table :deep(.table-td) {
  text-align: center;
  vertical-align: middle;
  word-break: break-word;
  background: var(--white);
}

.modal-complect-table :deep(.table-td.left) {
  text-align: left;
}

.modal-complect-table :deep(.table-td.small-padding) {
  padding: 8px;
}

.modal-complect-table :deep(.table-td.extra-small-padding) {
  padding: 3.9px;
}

.modal-complect-table :deep(.table-td > div) {
  display: flex;
  align-items: center;
  justify-content: center;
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
</style>
