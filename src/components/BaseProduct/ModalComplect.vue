<template>
  <ModalRight
    class="modal modal-complect right-menu-modal"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
    data-tour-id="ModalComplect-Main"
    @unmount-support="startThisTour"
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
              size="small"
              type="primary"
              :aria-busy="state.printLoader"
              :data-testid="`${props.dataTestid}-HandlePrint`"
              :disabled="state.loader || state.printLoader"
              @click="handlePrint"
              data-tour-id="ModalComplect-Button-Pechat-1"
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
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                      data-tour-id="ModalComplect-Column-Element-1"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-TypeParent`"
                      data-tour-id="ModalComplect-Column-TipRoditelya-2"
                    >
                      Тип родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-ImageParent`"
                      data-tour-id="ModalComplect-Column-IzobrazhenieRoditelya-3"
                    >
                      Изображение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-DesignationParent`"
                      data-tour-id="ModalComplect-Column-OboznachenieRoditelya-4"
                    >
                      Обозначение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-CountByParent`"
                      data-tour-id="ModalComplect-Column-KolVoPoRoditelyu-5"
                    >
                      Кол-во по родителю
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Photo`"
                      data-tour-id="ModalComplect-Column-Foto-6"
                    >
                      Фото
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Designation`"
                      data-tour-id="ModalComplect-Column-Oboznachenie-7"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                      data-tour-id="ModalComplect-Column-NaimenovanieSb-8"
                    >
                      Наименование СБ
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Needs`"
                      data-tour-id="ModalComplect-Column-Potrebnost-9"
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
                      :data-testid="`${props.dataTestid}-AccordionThead-Number`"
                      data-tour-id="ModalComplect-Column-Element-10"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-TypeParent`"
                      data-tour-id="ModalComplect-Column-TipRoditelya-11"
                    >
                      Тип родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-ImageParent`"
                      data-tour-id="ModalComplect-Column-IzobrazhenieRoditelya-12"
                    >
                      Изображение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-DesignationParent`"
                      data-tour-id="ModalComplect-Column-OboznachenieRoditelya-13"
                    >
                      Обозначение родителя
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-CountParent`"
                      data-tour-id="ModalComplect-Column-KolVoPoRoditelyu-14"
                    >
                      Кол-во по родителю
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-Photo`"
                      data-tour-id="ModalComplect-Column-Foto-15"
                    >
                      Фото
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-Designation`"
                      data-tour-id="ModalComplect-Column-Oboznachenie-16"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-NameDetal`"
                      data-tour-id="ModalComplect-Column-NaimenovanieDetali-17"
                    >
                      Наименование детали
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-Material`"
                      data-tour-id="ModalComplect-Column-MaterialZagotovki-18"
                    >
                      Материал заготовки
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored table-in-column modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-Size`"
                      data-tour-id="ModalComplect-Column-RazmerZagotovki-19"
                    >
                      Размер заготовки
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-AccordionThead-Need`"
                      data-tour-id="ModalComplect-Column-Potrebnost-20"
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
                          class="table-yui-kit__td modal-complect-table__td center extra-small-padding"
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
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                      data-tour-id="ModalComplect-Column-Element-21"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                      data-tour-id="ModalComplect-Column-Naimenovanie-22"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Count`"
                      data-tour-id="ModalComplect-Column-KolVo-23"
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
                        {{ material.count_to_obj }}
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>
              </YTable>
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
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                      data-tour-id="ModalComplect-Column-Element-24"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                      data-tour-id="ModalComplect-Column-Naimenovanie-25"
                    >
                      Наименование
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Thead-Meters`"
                      data-tour-id="ModalComplect-Column-Parametry-26"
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
            :title="`Расходные материалы (${state.materials.three.length})`"
            :type="AccordionTypeEnum.minor"
          >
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
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Number`"
                      data-tour-id="ModalComplect-Column-Element-27"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Name`"
                      data-tour-id="ModalComplect-Column-Naimenovanie-28"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th colored modal-complect-table__th"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Count`"
                      data-tour-id="ModalComplect-Column-KolVo-29"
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
                        {{ material.count_to_obj }}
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
import { useTour } from '@/extensions/use-tour';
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
import { nextTick, reactive, onMounted } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import { ActionEntityTypes, IzdType, copyObject } from '@pksep/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import print from 'print-js';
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

/**
 * Завершает состояние ожидания открытия системного окна печати.
 */
const stopPrintLoader = (): void => {
  state.printLoader = false;
};

/**
 * Дает браузеру отрисовать overlay до тяжелого клонирования DOM в print-js.
 */
const waitPrintLoaderRender = async (): Promise<void> => {
  await nextTick();
  await new Promise<void>(resolve => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
};

/**
 * Открывает печать полной спецификации текущей модалки.
 */
const handlePrint = async (): Promise<void> => {
  if (state.printLoader) return;

  const printable = `modal-complect-${props.id}`;

  if (!document.getElementById(printable)) {
    showMessage('', 'Не найден блок для печати', 'w');
    return;
  }

  state.printLoader = true;
  await waitPrintLoaderRender();

  try {
    // Передаем id контейнера, чтобы print-js забрал только содержимое спецификации.
    print({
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
  } catch (error) {
    stopPrintLoader();
    showMessage('', 'Не удалось открыть окно печати', 'e');
  }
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

const { startThisTour } = useTour('modal-complect-tour', modalComplectTour);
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
