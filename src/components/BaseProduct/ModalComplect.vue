<template>
  <YModal
    :open="state.openModal"
    class="modal right-menu-modal"
    @close="closeModal"
    :data-testid="props.dataTestid"
  >
    <ModalLoader
      v-if="state.loader"
      :data-testid="`${props.dataTestid}-Loader`"
    />
    <div v-else :data-testid="`${props.dataTestid}-Content`">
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
          <img
            class="img_main"
            v-if="state.deepSpetification?.ava_path"
            :src="PATH_TO_FILE_CDN + state.deepSpetification?.ava_path"
            :data-testid="`${props.dataTestid}-HeadBlock-Image`"
          />
          <img
            class="img_main"
            v-else
            src="@/assets/img/no-content.png"
            :data-testid="`${props.dataTestid}-Image-NoContent`"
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
                  :data-testid="`${props.dataTestid}-MainBlockName-DeepSpetificationName`"
                  >{{ state.deepSpetification.name }}</span
                >
                <YTooltip
                  size="small"
                  type="black"
                  position="top-right"
                  hint="Копировать"
                  :data-testid="`${props.dataTestid}-Tooltip-Copy`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.name"
                    :content="state.deepSpetification.name"
                    class="no-print"
                    :data-testid="`${props.dataTestid}-Tooltip-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <div
              v-if="!!state.deepSpetification.designation"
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
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Title`"
                >
                  {{ state.deepSpetification.designation }}</span
                >
                <YTooltip
                  size="small"
                  type="black"
                  position="top-right"
                  hint="Копировать"
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Tooltip`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.designation"
                    :content="state.deepSpetification.designation"
                    class="no-print"
                    :data-testid="`${props.dataTestid}-DesignationDeepSpetification-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <YButton
              @click="handlePrint"
              type="primary"
              class="no-print print-button"
              id="print-button"
              :data-testid="`${props.dataTestid}-HandlePrint`"
            >
              <template #left-icon>
                <YIcon width="16" height="16" name="printer" />
              </template>
              Печать
            </YButton>
          </div>
        </div>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.cbeds.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-Cbed`"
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
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionCbed-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-TableCbed-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-Thead-TypeParent`"
                    >
                      Тип родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-Thead-ImageParent`"
                    >
                      Изображение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="140px"
                      :data-testid="`${props.dataTestid}-Thead-DesignationParent`"
                    >
                      Обозначение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-Thead-CountByParent`"
                    >
                      Кол-во по родителю
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="325px"
                      :data-testid="`${props.dataTestid}-Thead-Photo`"
                    >
                      Фото
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="240px"
                      :data-testid="`${props.dataTestid}-Thead-Designation`"
                    >
                      Обозначение
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="475px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование СБ
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      :data-testid="`${props.dataTestid}-Thead-Needs`"
                    >
                      Потребность
                    </th>
                  </tr>
                </thead>
                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-CbedsTbody-Needs`"
                >
                  <template v-for="(cbed, inx) of state.cbeds" :key="cbed.id">
                    <tr
                      v-for="(parent, parentIndex) in cbed.parents"
                      :key="parent.id"
                      class="table-yui-kit__tr"
                      @click="showInformIzdel(cbed.id, ActionEntityTypes.cbed)"
                      :data-testid="`${props.dataTestid}-CbedsTbodyRow${cbed.id}-${parentIndex}`"
                    >
                      <td
                        v-if="parentIndex === 0"
                        :rowspan="cbed?.rowColumn"
                        class="table-yui-kit__td"
                        :data-testid="`${props.dataTestid}-CbedsTbody-Number${parentIndex}-${cbed.id}`"
                      >
                        {{ inx + 1 }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentType${parentIndex}-${cbed.id}`"
                      >
                        {{ $tt(`entityNames.${parent.parent_type}`) }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage${parentIndex}-${cbed.id}`"
                      >
                        <div
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage-Wrapper`"
                        >
                          <img
                            class="img_preload"
                            v-if="isImage(parent?.parent_ava)"
                            :src="PATH_TO_FILE_CDN + parent.parent_ava"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage-Image`"
                          />
                          <img
                            class="img_preload"
                            v-else
                            src="@/assets/img/no-content-middle.png"
                            :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage-ImageNotFound`"
                          />
                        </div>
                      </td>

                      <td
                        class="table-yui-kit__td left"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentDesignation${parentIndex}-${cbed.id}`"
                      >
                        {{ parent?.parent_designation || 'нет' }}
                      </td>

                      <td
                        class="table-yui-kit__td center"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentNeeds${parentIndex}-${cbed.id}`"
                      >
                        {{ parent.needsByParent }}
                      </td>

                      <template v-if="parentIndex === 0">
                        <td
                          class="table-yui-kit__td extra-small-padding"
                          :rowspan="cbed?.rowColumn"
                          :data-testid="`${props.dataTestid}-CbedsTbody-Image${parentIndex}-${cbed.id}`"
                        >
                          <div
                            :data-testid="`${props.dataTestid}-CbedsTbody-Image-Wrapper`"
                          >
                            <img
                              class="img_preload"
                              v-if="isImage(cbed?.ava_path)"
                              :src="PATH_TO_FILE_CDN + cbed.ava_path"
                              :data-testid="`${props.dataTestid}-CbedsTbody-Image`"
                            />
                            <img
                              class="img_preload"
                              :data-testid="`${props.dataTestid}-CbedsTbody-ImageNotFound`"
                              v-else
                              src="@/assets/img/not_fount_img.jpg"
                            />
                          </div>
                        </td>

                        <td
                          class="table-yui-kit__td left"
                          :rowspan="cbed?.rowColumn"
                          :data-testid="`${props.dataTestid}-CbedsTbody-Designation${parentIndex}-${cbed.id}`"
                        >
                          {{ cbed.designation }}
                        </td>

                        <td
                          class="table-yui-kit__td left"
                          :rowspan="cbed?.rowColumn"
                          :data-testid="`${props.dataTestid}-CbedsTbody${parentIndex}-Name${cbed.id}`"
                        >
                          {{ cbed.name }}
                          <AlertTriangle
                            v-if="cbed?.attention"
                            :text="cbed?.description"
                          />
                          <DiscontinuedIcon v-if="cbed.discontinued" />
                        </td>

                        <td
                          class="table-yui-kit__td center"
                          :rowspan="cbed?.rowColumn"
                          :data-testid="`ModalComplect-CbedsTableBody${parentIndex}-commonNeeds${cbed.id}`"
                        >
                          {{ cbed.commonNeeds }}
                        </td>
                      </template>

                      <template v-else>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-1Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-2Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-3Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-4Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-5Empty${parentIndex}`"
                        ></td>
                      </template>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.detals.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-Detal`"
        >
          <template v-slot:summary>
            <h3 :data-testid="`${props.dataTestid}-AccordionDetal-Title`">
              Детали ({{ state.detals.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-AccordionDetal-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionDetalContent-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-AccordionDetalTable-Thead`"
                >
                  <tr
                    :data-testid="`${props.dataTestid}-AccordionThead-TableRow`"
                  >
                    <th
                      :data-testid="`${props.dataTestid}-AccordionThead-Number`"
                      class="table-yui-kit__th colored"
                      width="66px"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-AccordionThead-TypeParent`"
                    >
                      Тип родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-AccordionThead-ImageParent`"
                    >
                      Изображение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="140px"
                      :data-testid="`${props.dataTestid}-AccordionThead-DesignationParent`"
                    >
                      Обозначение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-AccordionThead-CountParent`"
                    >
                      Кол-во по родителю
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Photo`"
                    >
                      Фото
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="120px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Designation`"
                    >
                      Обозначение
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="205px"
                      :data-testid="`${props.dataTestid}-AccordionThead-NameDetal`"
                    >
                      Наименование детали
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="220px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Material`"
                    >
                      Материал заготовки
                    </th>
                    <th
                      class="table-yui-kit__th colored table-in-column"
                      :data-testid="`${props.dataTestid}-AccordionThead-Size`"
                    >
                      Размер заготовки
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="105px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Need`"
                    >
                      Потребность
                    </th>
                  </tr>
                </thead>

                <tbody class="table-yui-kit__tbody">
                  <template
                    v-for="(detal, inx) of state.detals"
                    :key="detal.id"
                  >
                    <tr
                      v-for="(parent, parentIndex) in detal.parents"
                      :key="parent.id"
                      class="table-yui-kit__tr"
                      @click="
                        showInformIzdel(detal.id, ActionEntityTypes.detal)
                      "
                      :data-testid="`${props.dataTestid}-Tbody-DetalsTableRow${detal.id}`"
                    >
                      <td
                        v-if="parentIndex === 0"
                        :rowspan="detal.rowColumn"
                        class="table-yui-kit__td"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-Index${detal.id}`"
                      >
                        {{ inx + 1 }}
                      </td>
                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-ParentType${detal.id}`"
                      >
                        {{ $tt(`entityNames.${parent.parent_type}`) }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                      >
                        <div
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ImageWrapper${detal.id}`"
                        >
                          <img
                            class="img_preload"
                            v-if="isImage(parent?.parent_ava)"
                            :src="PATH_TO_FILE_CDN + parent.parent_ava"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ImageDetal${detal.id}`"
                          />
                          <img
                            class="img_preload"
                            v-else
                            src="@/assets/img/no-content-middle.png"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ImageNotFound${detal.id}`"
                          />
                        </div>
                      </td>
                      <td
                        class="table-yui-kit__td left"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-ParentDesignation${detal.id}`"
                      >
                        {{ parent?.parent_designation || 'нет' }}
                      </td>
                      <td
                        class="table-yui-kit__td center"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-needsByParent${detal.id}`"
                      >
                        {{ parent.needsByParent }}
                      </td>

                      <template v-if="parentIndex === 0">
                        <td
                          class="table-yui-kit__td extra-small-padding"
                          :rowspan="detal.rowColumn"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                        >
                          <div
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload-Wrapper${detal.id}`"
                          >
                            <img
                              class="img_preload"
                              v-if="isImage(detal?.ava_path)"
                              :src="PATH_TO_FILE_CDN + detal.ava_path"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload${detal.id}`"
                            />
                            <img
                              class="img_preload"
                              v-else
                              src="@/assets/img/not_fount_img.jpg"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreloadNotFound${detal.id}`"
                            />
                          </div>
                        </td>
                        <td
                          :rowspan="detal.rowColumn"
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Designation${detal.id}`"
                        >
                          {{ detal.designation }}
                        </td>
                        <td
                          :rowspan="detal.rowColumn"
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Name${detal.id}`"
                        >
                          {{ detal.name }}
                          <AlertTriangle
                            v-if="detal?.attention"
                            :text="detal?.description"
                          />
                          <DiscontinuedIcon v-if="detal.discontinued" />
                        </td>
                        <td
                          :rowspan="detal.rowColumn"
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ZagName${detal.id}`"
                        >
                          {{ detal?.zag?.name }}
                        </td>
                        <td
                          :rowspan="detal.rowColumn"
                          class="table-yui-kit__td center small-padding"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterization${detal.id}`"
                        >
                          <TableZag
                            :characteristics="detal?.workpiece_characterization"
                            :key="detal.id"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterizationTable${detal.id}`"
                          />
                        </td>
                        <td
                          :rowspan="detal.rowColumn"
                          class="table-yui-kit__td center"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-CommonNeeds${detal.id}`"
                        >
                          {{ detal.commonNeeds || 1 }}
                        </td>
                      </template>
                      <template v-else>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                      </template>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.two.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-BuyersMaterial`"
        >
          <template v-slot:summary>
            <h3
              :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Title`"
            >
              Покупные материалы ({{ state.materials.two.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-Accordion-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="260px"
                      :data-testid="`${props.dataTestid}-Thead-Count`"
                    >
                      Кол-во
                    </th>
                  </tr>
                </thead>

                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-Tbody`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    v-for="(material, inx) of state.materials.two"
                    :key="material.id"
                    @click="openMaterial(material.id)"
                    :data-testid="`${props.dataTestid}-Tbody-TableRow${material.id}`"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Count${material.id}`"
                    >
                      {{ material.count_to_obj }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.one.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-MaterialDetal`"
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
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-ModalComplect-MateriaDetalTable`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-ModalComplect-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="130px"
                      :data-testid="`${props.dataTestid}-Thead-Kg`"
                    >
                      м2
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="130px"
                      :data-testid="`${props.dataTestid}-Thead-Kg`"
                    >
                      кг
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="130px"
                      :data-testid="`${props.dataTestid}-Thead-Meters`"
                    >
                      м
                    </th>
                  </tr>
                </thead>

                <tbody class="table-yui-kit__tbody">
                  <tr
                    class="table-yui-kit__tr"
                    v-for="(material, inx) of state.materials.one"
                    :key="material.id"
                    @click="openMaterial(material.id)"
                    :data-testid="`${props.dataTestid}-Tbody-MaterialsOneTableRow${material.id}`"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Square${material.id}`"
                    >
                      {{ material?.square || 0 }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Mass${material.id}`"
                    >
                      {{ material?.mass || 0 }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Length${material.id}`"
                      @click="
                        showInformIzdel(material.id, ActionEntityTypes.cbed)
                      "
                    >
                      {{ material?.len || 0 }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.three.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-MaterialRashod`"
        >
          <template v-slot:summary>
            <h3
              :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Title`"
            >
              Расходные материалы ({{ state.materials.three.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Name`"
                    >
                      Наименование
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="260px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Count`"
                    >
                      Кол-во
                    </th>
                  </tr>
                </thead>

                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    v-for="(material, inx) of state.materials.three"
                    :key="material.id"
                    @click="openMaterial(material.id)"
                    :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-TableRow${material.id}`"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Count${material.id}`"
                    >
                      {{ material.count_to_obj }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :is="ModalDetal"
      :data-testid="`${props.dataTestid}-ModalDetal${state.parametrsDetal}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
      :is="ModalCbed"
      :data-testid="`${props.dataTestid}-ModalCbed${state.parametrsCbed}`"
    />
    <ModalMaterialInformation
      :open="Boolean(state.materialId)"
      :id="state.materialId"
      :data-testid="`${props.dataTestid}-ModalMaterialInformation${state.materialId}`"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" />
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
import { PATH_TO_FILE_CDN } from '@/utils/path';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { reactive, onMounted } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import {
  isImage,
  ActionEntityTypes,
  IzdType,
  copyObject
} from '@sep-erp-server/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalLoader from '@/UI/ModalLoader.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import print from 'print-js';
import { $tt } from '@/utils/translate';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emit = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const state = reactive({
  openModal: false,
  loader: false,
  parametrsCbed: null,
  cbedModalKey: random(1, 999),
  parametrsDetal: null,
  detalModalKey: random(1, 999),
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

const unmountCloseModal = (): void => {
  state.materialId = null;
};

const handlePrint = (): void => {
  print({
    printable: `modal-complect-${props.id}`,
    type: 'html',
    targetStyles: ['*'],
    scanStyles: true,
    documentTitle: 'Полная спецификация',
    ignoreElements: ['print-button'],
    font_size: '10pt',
    maxWidth: '100%',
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

const closeModal = (): void => {
  state.openModal = false;

  emit('unmount');
};

const showInformIzdel = (id: number, type: ActionEntityTypes): void => {
  if (!id) return;
  if (type === ActionEntityTypes.cbed) {
    state.parametrsCbed = id;
    state.cbedModalKey = random(1, 999);
  }

  if (type === ActionEntityTypes.detal) {
    state.parametrsDetal = id;
    state.detalModalKey = random(1, 999);
  }
};

const openMaterial = (id: number): void => {
  state.materialKey = random(1, 999);
  state.materialId = id;
};

const appendNeeds = (targetArray: any[]): any[] => {
  const resultArray = [];
  const alreadyInIdsArray = new Set<number[]>();

  for (const item of targetArray) {
    if (alreadyInIdsArray.has(item.id)) continue;
    const updatedItem = Object.assign({}, item);
    alreadyInIdsArray.add(updatedItem.id);

    const duplicateItems = targetArray.filter(
      targetArrayItem => targetArrayItem.id === updatedItem.id
    );

    const relativesIds = new Set();
    const filteredItems = [];

    for (const duplicateItem of duplicateItems) {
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

const filterMaterials = (
  deepSpetification: any,
  instanceType: number
): any[] => {
  const resultMaterials = [];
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
      const { workpiece_characterization } = detal;
      copyMaterial.mass += workpiece_characterization.mass;

      copyMaterial.square += Number(
        ((workpiece_characterization?.length || 0) *
          (workpiece_characterization?.width || 0)) /
          1000000
      );

      copyMaterial.len += Number(
        ((workpiece_characterization?.length || 0) / 1000).toFixed(3)
      );
    }

    copyMaterial.square = Number(copyMaterial.square.toFixed(3));
    copyMaterial.mass = Number(copyMaterial.mass.toFixed(3));
    copyMaterial.len = Number(copyMaterial.len.toFixed(3));

    if (materialIndex === -1) {
      resultMaterials.push(copyMaterial);
    } else {
      resultMaterials[materialIndex].needs += copyMaterial.needs;
    }
  }

  return resultMaterials.map(material => {
    return {
      ...material,
      square: Number((material.square * material.needs).toFixed(3)),
      mass: Number((material.mass * material.needs).toFixed(3)),
      len: Number((material.len * material.needs).toFixed(3))
    };
  });
};

onMounted(async () => {
  if (!props.id || !props.type) {
    return showMessage('', 'Не правильно переданы параметры', 'w');
  }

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
      'workpiece_characterization',
      'discontinued',
      'attention',
      'description'
    ],
    attributesMaterials: ['id', 'name', 'instance_type'],
    isAppendedParentAttr: true
  };

  state.openModal = true;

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
  state.detals = state.deepSpetification.detalsGraph.map(detal => {
    const findMaterial = state.deepSpetification.materialGraph.find(
      material => material.id === detal.mat_zag
    );
    if (findMaterial) {
      detal.zag = findMaterial;
      const { workpiece_characterization } = detal;
      findMaterial.mass = workpiece_characterization.mass;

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

  state.detals = appendNeeds(state.detals);
  state.cbeds = appendNeeds(state.cbeds);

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
  width: 100%;
  padding: 30px;
}

.modal-complect__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.head_block {
  margin-top: 20px;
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
      color: var(--text-blue);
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
  background-color: #f8f9fd !important;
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
    background-color: #f8f9fd;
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
        background: var(--white);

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
          background: var(--blue21);

          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr td) {
            background-color: var(--white);
          }
        }
      }
    }
  }
}

.img_main {
  width: 266px;
  height: 220px;
  border-radius: 15px;
  object-fit: contain;
}

.img_preload {
  max-width: 100px;
  max-height: 100px;
  border-radius: 2px;
}

.table-in-column {
  max-width: auto;
  min-width: 250px;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
