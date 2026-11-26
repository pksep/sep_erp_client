<template>
  <BasePage
    class="complect-kit"
    data-tour-id="ComplectKit-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Скомплектованные наборы </template>

    <template #default>
      <div class="complect-kit__area">
        <div class="order-filter-controls">
          <OrderFilter
            class="complect-kit__order-filter"
            data-testid="ComplectKit-Filters-OrderFilter"
            data-tour-id="ComplectKit-Filter-Filtr1-1"
            is-single
            :access-type-entity="[]"
            :selected-ids="state.shipmentId ? [state.shipmentId] : []"
            @unmount-select="toSetOrders"
          />

          <div
            class="complect-kit__filters"
            data-testid="ComplectKit-Block-Filter"
          >
            <FilterSelect
              data-testid="ComplectKit-Filters-FilterResponsible"
              data-tour-id="ComplectKit-Filter-Sborschik-2"
              title="Сборщик: "
              :selected-label="state.responsibleUser?.login"
              @clear="unmountUser(null)"
              @click="selectUser('filter_responsible')"
            />

            <YFilterTag
              data-testid="ComplectKit-Filters-Status"
              data-tour-id="ComplectKit-Filter-PoNaboram-3"
              title="По наборам: "
              :multiply="false"
              :options="[
                {
                  label: 'Не переданы на производство',
                  value: 'no_transfer',
                  type: 'blue'
                },
                {
                  label: 'Не отгружены полностью',
                  value: 'no_ship',
                  type: 'blue'
                }
              ]"
              :selected-values="[state.sortKitCount]"
              @change="values => (state.sortKitCount = values[0])"
            />
          </div>
        </div>

        <div
          class="complect-kit__content"
          data-testid="ComplectKit-SelectList-TableBlock"
        >
          <div
            class="center_align"
            data-testid="ComplectKit-SelectList-Shipments"
            style="gap: 10px; margin-bottom: 10px"
          >
            <Chip
              v-model="state.listType"
              class="order-filter-settings__chip"
              data-tour-id="ComplectKit-Switch-AllKits"
              name="order"
              type="radio"
              value="all"
              :disabled="isDisabledFilter"
              @click="cleanSelectedShipments"
            >
              {{ 'Все наборы' }}
            </Chip>
            <Chip
              v-model="state.listType"
              class="order-filter-settings__chip"
              data-tour-id="ComplectKit-Switch-ChangedKits"
              name="order"
              type="radio"
              value="edited"
              variant="danger"
              :disabled="!Boolean(state.disactiveCount) || isDisabledFilter"
              @click="showDesactiveKits"
            >
              Измененные наборы ({{ state.disactiveCount }})
            </Chip>
          </div>

          <div data-testid="ComplectKit-TableScroll">
            <YTable
              class="complect-table"
              data-testid="ComplectKit-Table-Main"
              :column-count="21"
              :is-error="state.isErrorFetch"
              @error-handler="unmountRefresh"
              @unmount-scroll="callPaginationAssmeble"
            >
              <template #colspan>
                <!-- checkbox -->
                <col style="width: 26px" />

                <!-- № -->
                <col style="width: 40px" />

                <!-- Изображение -->
                <col style="width: 95px" />

                <!-- Тип -->
                <col style="width: 55px" />

                <!-- Обозначение -->
                <col style="width: 140px" />

                <!-- Наименование -->
                <col style="width: 180px" />

                <!-- Заказано на складе -->
                <col style="width: 80px" />

                <!-- Начало работ -->
                <col style="width: 90px" />

                <!-- Расчётная дата изготовления -->
                <col style="width: 110px" />

                <!-- Дата плановой отгрузки -->
                <col style="width: 90px" />

                <!-- Собрано -->
                <col style="width: 80px" />

                <!-- Комментарии -->
                <col style="width: 120px" />

                <!-- Popover -->
                <col style="width: 26px" />

                <!-- Кол-во -->
                <col style="width: 70px" />

                <!-- № заказа -->
                <col style="width: 100px" />

                <!-- № комлпектации -->
                <col style="width: 100px" />

                <!-- Сотрудник -->
                <col style="width: 140px" />

                <!-- Осталось собрать -->
                <col style="width: 80px" />

                <!-- На складе -->
                <col style="width: 80px" />

                <!-- Передано на сборку -->
                <col style="width: 80px" />

                <!-- Осталось передать -->
                <col style="width: 80px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ComplectKit-Table-HeadRow"
                  style="color: var(--text-primary)"
                >
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Check"
                    data-tour-id="ComplectKit-Column-Stolbec1-1"
                    rowspan="3"
                  />
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Number"
                    data-tour-id="ComplectKit-Column-Element-2"
                    rowspan="3"
                  >
                    №
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Image"
                    data-tour-id="ComplectKit-Column-Izobrazhenie-3"
                    rowspan="3"
                  >
                    Изображение
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Type"
                    data-tour-id="ComplectKit-Column-Tip-4"
                    rowspan="3"
                  >
                    Тип
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Designation"
                    data-tour-id="ComplectKit-Column-Oboznachenie-5"
                    rowspan="3"
                  >
                    Обозначение
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Name"
                    data-tour-id="ComplectKit-Column-Naimenovanie-6"
                    rowspan="3"
                  >
                    Наименование
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Ordered"
                    data-tour-id="ComplectKit-Column-ZakazanoNaSklade-7"
                    rowspan="3"
                  >
                    Заказано на складе
                  </YTableTh>

                  <YTableTh
                    class="p-5"
                    data-testid="ComplectKit-TableHeader-StartTime"
                    data-tour-id="ComplectKit-Column-NachaloRabot-8"
                    rowspan="3"
                  >
                    Начало работ
                  </YTableTh>

                  <YTableTh
                    class="p-5"
                    data-testid="ComplectKit-TableHeader-EstimateDate"
                    data-tour-id="ComplectKit-Column-RaschetnayaDataIzgotovleniya-9"
                    rowspan="3"
                  >
                    Расчётная дата изготовления
                  </YTableTh>

                  <YTableTh
                    class="complect-kit__th complect-kit__th_warehouse-readiness-date"
                    data-testid="ComplectKit-TableHeader-PlannedShipmentDate"
                    data-tour-id="ComplectKit-Column-DataPlanovoiOtgruzki-10"
                    rowspan="3"
                  >
                    Дата плановой отгрузки
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Assembled"
                    data-tour-id="ComplectKit-Column-Sobrano-11"
                    rowspan="3"
                  >
                    Собрано
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Comment"
                    data-tour-id="ComplectKit-Column-Kommentarii-12"
                    rowspan="3"
                  >
                    Комментарии
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Popover"
                    data-tour-id="ComplectKit-Column-Stolbec13-13"
                    rowspan="3"
                  />

                  <YTableTh
                    colspan="8"
                    data-testid="ComplectKit-TableHeader-Kits"
                    data-tour-id="ComplectKit-Column-Nabory-14"
                  >
                    Наборы
                  </YTableTh>
                </YHeadTableRow>

                <YHeadTableRow
                  data-testid="ComplectKit-TableHeadRow-Kits"
                  style="color: var(--text-primary)"
                >
                  <YTableTh
                    class="border-left"
                    colspan="4"
                    data-testid="ComplectKit-TableHeader-AssemblyInfo"
                    data-tour-id="ComplectKit-Column-InformaciyaOSborkeNabora-15"
                  >
                    Информация о сборке набора
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-RemainingToAssemble"
                    data-tour-id="ComplectKit-Column-OstalosSobrat-16"
                    rowspan="2"
                  >
                    Осталось собрать
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-InStock"
                    data-tour-id="ComplectKit-Column-NaSklade-17"
                    rowspan="2"
                  >
                    На складе
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-TransferredToAssembly"
                    data-tour-id="ComplectKit-Column-PeredanoNaSborku-18"
                    rowspan="2"
                  >
                    Передано на сборку
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-TableHeader-RemainingToTransfer"
                    data-tour-id="ComplectKit-Column-OstalosPeredat-19"
                    rowspan="2"
                  >
                    Осталось передать
                  </YTableTh>
                </YHeadTableRow>

                <YHeadTableRow
                  data-testid="ComplectKit-MovementTable-FixedRow"
                  style="height: 50px; color: var(--text-brand)"
                >
                  <YTableTh
                    class="border-left"
                    data-testid="ComplectKit-MovementTable-QuantityColumn"
                    data-tour-id="ComplectKit-Column-KolVo-20"
                  >
                    Кол-во
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-MovementTable-OrderNumberColumn"
                    data-tour-id="ComplectKit-Column-Zakaza-21"
                  >
                    № заказа
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-MovementTable-KitNumberColumn"
                    data-tour-id="ComplectKit-Column-Komplektacii-22"
                  >
                    № Комплектации
                  </YTableTh>

                  <YTableTh
                    data-testid="ComplectKit-MovementTable-EmployeeColumn"
                    data-tour-id="ComplectKit-Column-Sotrudnik-23"
                  >
                    Сотрудник
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #search>
                <YSearch
                  v-model="state.searchStr"
                  class="complect-table__search"
                  data-testid="DeficitCbed-SearchInput"
                  data-tour-id="ComplectKit-Filter-PoiskPoOboznacheniyuINaimenovaniyu-4"
                  placeholder="Поиск по обозначению и наименованию"
                  show-history
                  @choosed="keySearch"
                  @enter="keySearch"
                />
              </template>

              <template #body>
                <template v-if="state.loader">
                  <YTableRow
                    v-for="l in 10"
                    :key="l"
                    class="complect-table__row"
                  >
                    <YTableTd
                      v-for="i in 21"
                      :key="i"
                      class="complect-table__td"
                    >
                      <YSkeleton class="complect-table__skeleton" />
                    </YTableTd>
                  </YTableRow>
                </template>

                <template v-else>
                  <template
                    v-for="(ass, inx) of state.getAssembles"
                    :key="ass.id"
                  >
                    <YTableRow
                      class="complect-table__row complect-table__row_entity"
                      :data-testid="`ComplectKit-TableBody-Row${ass.id}`"
                      @click="toProduction(ass)"
                    >
                      <!-- checkbox -->
                      <YTableTd
                        data-testid="ComplectKit-TableCell-Checkbox"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        <div class="center_block" @click.stop>
                          <YCheckbox
                            size="small"
                            :model-value="state.selectedAssembly?.id === ass.id"
                            @update:model-value="toProduction(ass)"
                          />
                        </div>
                      </YTableTd>

                      <!-- № -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-Number"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ returnOffsetInx(inx) }}
                      </YTableTd>

                      <!-- Изображение -->
                      <YTableTd
                        class="center complect-kit__td"
                        data-testid="ComplectKit-TableCell-Image"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        <TableImage
                          class="complect-kit__image"
                          data-testid="ResultWork-TbodyRow-Image"
                          :ava-alt="'Enitity Image'"
                          :ava-path="ass?.cbed?.ava_path"
                        />
                      </YTableTd>

                      <!-- Тип -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-Type"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        <div class="center_block">
                          <YBadges
                            type="contrast-blue"
                            :text="
                              ass.type_izd === AssemblyTypeIzdEnum.cbed
                                ? 'СБ'
                                : 'ИЗД'
                            "
                          />
                        </div>
                      </YTableTd>

                      <!-- Обозначение -->
                      <YTableTd
                        data-testid="ComplectKit-TableCell-Designation"
                        :class="{
                          color_red: !ass.shipment_id
                        }"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ ass.cbed?.designation || '-' }}
                      </YTableTd>

                      <!-- Наименование -->
                      <YTableTd
                        v-permission-disabled="
                          getCatalogEntityViewPermission(ass.type_izd)
                        "
                        class="complect-kit__name link"
                        data-testid="ComplectKit-TableCell-Name"
                        :rowspan="kitsLength(ass) + 1"
                        @click.stop="showInformIzdel(ass)"
                      >
                        <TableNameCell
                          :attention="ass.cbed?.attention"
                          :description="ass?.cbed?.description"
                          :discontinued="ass.cbed?.discontinued"
                          :is-ordered-by-stock-order="
                            ass?.isOrderedByStockOrder
                          "
                          :operations="
                            ass.cbed?.techProcesses?.operations?.length ?? 0
                          "
                          @unmount-click-operation="
                            operationPathAssembleId = ass.id
                          "
                        >
                          {{ ass.cbed?.name }}
                        </TableNameCell>
                      </YTableTd>

                      <!-- Заказано -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-Ordered"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{
                          moreMinNull(ass.kolvo_shipments - ass.kolvo_create)
                        }}
                      </YTableTd>

                      <!-- Начало работ -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-StartTime"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ getLocalDateAndTime(ass.startTime, true) || '-' }}
                      </YTableTd>

                      <!-- Расчетная дата изготовления -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-DueDate"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{
                          getLocalDateAndTime(
                            calculateEndDate(new Date(), 0),
                            true
                          )
                        }}
                      </YTableTd>

                      <!-- Дата плановой отгрузки -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-PlannedShipmentDate"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ returnFirstDate(ass, 'date_shipments') }}
                      </YTableTd>

                      <!-- Собрано -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-Assembled"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ ass?.collected }}
                      </YTableTd>

                      <!-- Комментарии -->
                      <YTableTd
                        data-testid="ComplectKit-TableCell-Comment"
                        :rowspan="kitsLength(ass) + 1"
                        @click.stop
                        @dblclick="handleSelectEntityId(ass.id)"
                      >
                        <div
                          v-html="
                            ass.comment?.content ||
                            `<p>${ass.comment?.documents?.length > 0 ? 'Вложение' : 'Оставьте комментарий'}</p>`
                          "
                          class="comment-content link"
                        />
                      </YTableTd>
                    </YTableRow>

                    <YTableRow
                      v-for="(kit, inx) of ass.assembly_kits"
                      :key="kit.id"
                      class="complect-table__row_kit"
                      style="height: 57px"
                      :class="{
                        red_back: !kit.actual_spetificatoin,
                        'td-row': true
                      }"
                      :data-testid="`ComplectKit-TableRow-Kit${kit.id}`"
                      @click="() => selectAssemblyKit(kit)"
                    >
                      <!-- popover -->
                      <YTableTd
                        class="border-left"
                        data-testid="ComplectKit-TableCell-Popover"
                        @click.stop="openPopover(kit.id)"
                      >
                        <div class="center_block">
                          <YPopover
                            tooltip="Примечание и др."
                            :is-show="state.openPopover[kit.id]"
                            :options="[
                              {
                                value: 'Примечание',
                                function: () =>
                                  openDescription(ass?.description)
                              },
                              {
                                value: 'Информация об отгрузке',
                                function: () => openListWaybillForStock(ass)
                              },
                              ...(!kit.actual_spetificatoin
                                ? [
                                    {
                                      value: 'Перенести в архив',
                                      function: () => (state.banId = kit.id),
                                      style: 'color: var(--status-errorDark)'
                                    }
                                  ]
                                : [])
                            ]"
                            @close="closePopover(kit.id)"
                          />
                        </div>
                      </YTableTd>

                      <!-- Кол-во -->
                      <YTableTd
                        class="center"
                        data-testid="ComplectKit-TableCell-Quantity"
                      >
                        {{ kit?.kolvo_collected }}
                      </YTableTd>

                      <!-- № заказа -->
                      <YTableTd data-testid="ComplectKit-TableCell-OrderNumber">
                        {{ numShipmentsKit(kit) }}
                      </YTableTd>

                      <!-- № комплектации -->
                      <YTableTd data-testid="ComplectKit-TableCell-KitNumber">
                        {{
                          kit?.number_order ||
                          new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                        }}
                      </YTableTd>

                      <!-- Сотрудники -->
                      <YTableTd
                        v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                        class="link"
                        data-testid="ComplectKit-TableCell-Employee"
                        @click="handleOpenProfile(kit?.responsible_id)"
                      >
                        {{ showUserInitial(kit?.responsible_id) }}
                      </YTableTd>

                      <!-- Осталось собрать -->
                      <YTableTd
                        v-if="inx === 0"
                        class="center"
                        data-testid="ComplectKit-TableCell-RemainingToAssemble"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ needCollect(ass) }}
                      </YTableTd>

                      <!-- На складе -->
                      <YTableTd
                        v-if="inx === 0"
                        class="center"
                        data-testid="ComplectKit-TableCell-InStock"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ collectedInSclad(ass) }}
                      </YTableTd>

                      <!-- Передано на сборку -->
                      <YTableTd
                        v-if="inx === 0"
                        class="center"
                        data-testid="ComplectKit-TableCell-TransferredToAssembly"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ ass.submitted }}
                      </YTableTd>

                      <!-- Осталось передать -->
                      <YTableTd
                        v-if="inx === 0"
                        class="center"
                        data-testid="ComplectKit-TableCell-RemainingToTransfer"
                        :rowspan="kitsLength(ass) + 1"
                      >
                        {{ leftSubmitted(ass) }}
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>

                <YTableRow
                  v-if="state.isPaginating"
                  class="complect-table__row"
                >
                  <YTableTd v-for="i in 21" :key="i" class="complect-table__td">
                    <YSkeleton class="complect-table__skeleton" />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </div>
        <div class="action-buttons">
          <YButton
            v-if="routerAssemblyId()"
            data-testid="ComplectKit-Button-ShowAllKits"
            data-tour-id="ComplectKit-Button-PokazatVseNabory-1"
          >
            <router-link to="/complect_kit/0/null/null">
              Показать все наборы</router-link
            >
          </YButton>
          <YButton
            v-permission-disabled="WAREHOUSE_COMPLETED_KITS_PERMISSIONS.archive"
            data-testid="ComplectKit-Button-Unassemble"
            data-tour-id="ComplectKit-Button-Raskomplektovat-2"
            :disabled="!state.selectedAssembly"
            @click="uncomplect"
          >
            Раскомплектовать
          </YButton>

          <YButton
            v-permission-disabled="WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update"
            data-testid="ComplectKit-Button-TransferToAssembly"
            data-tour-id="ComplectKit-Button-PeredatNaSborku-3"
            :disabled="!state.selectedAssembly"
            @click="start"
          >
            Передать на сборку
          </YButton>
        </div>
      </div>
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :id="state.idForSchipment"
        :key="state.shipmentKey"
        :acess="state.canUpdate"
        :data-testid="`ComplectKit-Modal-ShipmentsToProduct${state.idForSchipment}`"
        :type="state.typeForShipment"
      />
      <ModalDescription
        :data-testid="`ComplectKit-Modal-Description`"
        :open="state.showDescription"
        :parametrs="state.description"
        @unmount-close="state.showDescription = false"
      />
      <ModalCbed
        :id="state.parametrsCbed"
        :data-testid="`ComplectKit-Modal-Cbed${state.parametrsCbed}`"
        :open="state.isShowCbedModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalProduct
        :id="state.parametrsProduct"
        :data-testid="`ComplectKit-Modal-Product${state.parametrsProduct}`"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalOperationPath
        :assemble-id="operationPathAssembleId"
        :open="Boolean(operationPathAssembleId)"
        @unmount-close="operationPathAssembleId = null"
      />
      <ModalComplectKit
        :data-testid="`ComplectKit-Modal-ComplectKit${state.selectedAssembly?.id}`"
        :open="state.showComplectKitModal"
        :select-kit="state.selectedAssembly"
        @kit-updated="assemblyKitTable.updateKit"
        @unmount="unmountComplect"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        data-testid="ComplectKit-Modal-UsersList"
        :get-one="true"
        :open-modal="state.showModalUser"
        :users-list="[state.selectUserIndex]"
        @close="state.showModalUser = false"
        @unmount="unmountUser"
      />
      <ModalUncomplectKit
        :data-testid="`ComplectKit-Modal-UncomplectKit`"
        :open="state.showModalUncomplect"
        :select-kit="state.selectedAssembly"
        @kit-changed="assemblyKitTable.changeKit"
        @unmount="unmountUncomplect"
      />
      <ModalListWaybillForStock
        :data-testid="`ComplectKit-Modal-WaybillListForStock${state.selectedAssembly?.id}`"
        :open="state.listWaybillOpen"
        :stock-id="state.selectedAssembly?.id"
        @unmount-close="handleCloseListModal"
      />
      <ModalComments
        :entity-id="state.selectedEntityId"
        :entity-type="ActionEntityTypes.ass"
        :open="Boolean(state.selectedEntityId)"
        @unmount-change-first-comment="handleUpdateComment"
        @unmount-close="unmountCloseModal"
      />
      <ModalConfirm
        v-if="!!state.banId"
        :open="!!state.banId"
        @unmount-close="state.banId = null"
        @unmount-confirm="banComplect"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести позицию в архив?
        </template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { complectKitTour } from './complect-kit.tour';
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils/';
import {
  ActionEntityTypes,
  calculateEndDate,
  IzdType,
  ModelComment,
  ModelUser,
  moreMinusNum,
  Neo4jEntityTypes,
  openInNewTab
} from '@pksep/zod-shared';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { isClientError } from '@pksep/reqi';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { handleScroll } from '@/utils/pagination';
import useAssemble from '@/api/assemble';
import type { IAssemblyKitRow } from '@/api/interface/assemble.interface';
import type { ModelAssembleKit } from '@pksep/zod-shared';
import { useAssemblyKitTable } from './composables/use-assembly-kit-table';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUsersStore } from '@/stores/users';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import Chip from '@/UI/Chips/Chip.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import { useShipmentStore } from '@/stores/shipments';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

import useFilters from '@/extensions/filters/use-filter';
import useUsers from '@/api/users';
import { usePermissionsStore } from '@/stores/permissions';
import { WAREHOUSE_COMPLETED_KITS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalComments = defineAsyncComponent(
  () => import('@/UI/ModalComments.vue')
);
const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);
const ModalListWaybillForStock = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ModalListWaybillForStock.vue')
);
const ModalComplectKit = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ComplectKit/ModalComplectKit.vue')
);
const ModalUncomplectKit = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ComplectKit/ModalUncomplectKit.vue')
);
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);
const usersStore = useUsersStore();
const assembleApi = useAssemble();
const assemblyKitTable = useAssemblyKitTable();
const shipmentsStore = useShipmentStore();
const permissionsStore = usePermissionsStore();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const route = useRoute();
const router = useRouter();
const scrollRef = ref(null);

// Храним ID пути отдельно от выбранного для передачи на сборку набора.
const operationPathAssembleId = ref<number | null>(null);

const { fetchGetUserById } = useUsers();

const { setQueries } = useFilters();

const props = withDefaults(
  defineProps<{
    q?: string;
    entityId?: string;
    entityType?: string;
    userId?: string;
    sortKitCount?: string;
    orderId?: string;
    listType?: string;
  }>(),
  {
    sortKitCount: 'all',
    listType: 'all',
    q: ''
  }
);

const state = reactive({
  currentPage: 0,
  cbedsIds: [],
  shipmentId: props?.orderId ? Number(props.orderId) : null,
  productIds: [],
  isShowDeactivate: props?.listType === 'edited' || false,
  disactiveCount: 0,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  loader: false,
  isErrorFetch: false,
  isPaginating: false,
  showModalUser: false,

  description: '',

  showDescription: false,
  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsProduct: null,
  isShowProductModal: false,
  showComplectKitModal: false,
  selectUserIndex: 0,
  type_open_user: 'set_for_kits', // filter_responsible
  selectedAssembly: null,
  selectedAssemblyKit: null,
  banId: null,

  val_status: 'Собрано',
  searchStr: props.q,
  val_change_offset: 0,

  sortKitCount: props.sortKitCount,

  responsibleUser: null,
  showModalUncomplect: false,

  listWaybillOpen: false,
  getAssembles: computed(() => assemblyKitTable.rows.value),
  getUsers: computed(() => usersStore.getUsers),
  getAssemblesCount: computed(() => assemblyKitTable.count.value),
  canUpdate: computed(() =>
    permissionsStore.canRequirement(WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update)
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  listType: props.listType,
  openPopover: {},
  selectedEntityId: null
});

const isDisabledFilter = computed(() => state.loader || state.isPaginating);

const shipmentListRef = ref(null);

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrsCbed = null;
  state.parametrsProduct = null;
  state.selectedEntityId = null;
};

const handleUpdateComment = (comment: ModelComment): void => {
  assemblyKitTable.updateComment(comment, state.selectedEntityId);
};

watch(
  () => state.sortKitCount,
  async function (newValue, oldValue) {
    if (!state.sortKitCount) {
      state.sortKitCount = 'all';
    }
    if (newValue !== oldValue) {
      state.loader = true;
      assemblyKitTable.clear();
      state.searchStr = '';
      state.currentPage = 0;
      state.cbedsIds = [];
      state.shipmentId = null;
      state.productIds = [];
      setPath();
      await updateData();
    }
  }
);

watch(
  () => state.listType,
  () => {
    setPath();
  }
);

watch(
  () => route.params.assembly_id,
  async function () {
    state.loader = true;
    assemblyKitTable.clear();
    state.responsibleUser = null;
    state.sortKitCount = 'all';
    state.searchStr = '';
    state.currentPage = 0;
    state.cbedsIds = [];
    state.shipmentId = null;
    state.productIds = [];
    setPath();
    await updateData();
  }
);

const selectAssemblyKit = (kit): void => {
  state.selectedAssemblyKit = kit.actual_spetificatoin ? null : kit;
};

const handleOpenProfile = (id: number): void => {
  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};

const clearAssembleFilters = async () => {
  assemblyKitTable.clear();
  state.responsibleUser = null;
  state.sortKitCount = 'all';
  state.searchStr = '';
  state.shipmentId = null;
  state.currentPage = 0;
  state.isShowDeactivate = false;
  state.cbedsIds = [];
  state.productIds = [];
};

/**
 * Подготавливает идентификаторы изделий выбранной отгрузки для запроса таблицы.
 */
const setIdsForRequest = async (): Promise<void> => {
  if (state.shipmentId) {
    // Загружаем состав выбранной отгрузки для фильтрации комплектов.
    const shipment = await shipmentsStore.fetchAllIzdToShipments(
      state.shipmentId
    );

    // Сохраняем идентификаторы отгрузки, сборочных единиц и изделия.
    state.shipmentId = shipment.id;
    state.cbedsIds = shipment.cbeds.map(c => c.id);
    state.productIds = [shipment.productId];
  } else {
    // Очищаем связанные фильтры, если отгрузка не выбрана.
    state.shipmentId = null;
    state.cbedsIds = [];
    state.productIds = [];
  }
};

/**
 * Применяет выбранную в OrderFilter отгрузку и обновляет таблицу комплектов.
 * @param ids Идентификаторы выбранных отгрузок.
 */
const toSetOrders = async (ids: number[]): Promise<void> => {
  // Показываем loader и сбрасываем прошлую ошибку перед обновлением фильтра.
  state.loader = true;
  state.isErrorFetch = false;

  // Сохраняем единственную выбранную отгрузку.
  state.shipmentId = ids[0];

  try {
    // Подготавливаем связанные идентификаторы выбранной отгрузки.
    await setIdsForRequest();

    // Сохраняем выбранный фильтр в адресной строке.
    setPath();

    // Очищаем предыдущие строки и загружаем первую страницу.
    assemblyKitTable.clear();
    state.currentPage = 0;
    await updateData();
  } catch (error) {
    // Показываем состояние ошибки таблицы при сбое запроса OrderFilter.
    state.isErrorFetch = true;

    // Показываем серверное сообщение для известных клиентских ошибок.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    // Гарантированно снимаем loader после обработки выбранной отгрузки.
    state.loader = false;
  }
};

const unmountUncomplect = async (haveChange: boolean): Promise<void> => {
  state.selectedAssembly = null;
  state.showModalUncomplect = false;

  if (haveChange) {
    await clearAllKomplect();
    state.loader = true;
    await updateData();
  }
};

const unmountComplect = async (haveChange: boolean): Promise<void> => {
  state.selectedAssembly = null;
  state.showComplectKitModal = false;

  if (haveChange) {
    await clearAllKomplect();
    state.loader = true;
    await updateData();
  }
};

const handleCloseListModal = (): void => {
  state.listWaybillOpen = false;
};

const returnOffsetInx = (inx: number): number => {
  return inx + state.val_change_offset * 25 + 1;
};

const moreMinNull = (num: number): number => {
  return moreMinusNum(num);
};

const unmountUser = async (user: ModelUser): Promise<void> => {
  if (state.type_open_user === 'set_for_kits') {
    const kit = await assembleApi.updateAssembleKitResponsible(
      state.getAssembles[state.selectUserIndex]?.kit?.id,
      user?.id
    );

    // Применяем подтверждённое изменение только к наборам текущей таблицы.
    if (kit) assemblyKitTable.updateKit(kit);
  }

  if (state.type_open_user === 'filter_responsible') {
    state.loader = true;
    assemblyKitTable.clear();
    state.currentPage = 0;
    state.responsibleUser = user;
    setPath();
    await updateData();
    state.loader = false;
  }
  state.showModalUser = false;
};

/** Переключает выбранную сборку в локальной таблице комплектов. */
const toProduction = (ass: IAssemblyKitRow): void => {
  // Повторный выбор снимает прежнее выделение строки.
  if (state.selectedAssembly?.id === ass.id) {
    state.selectedAssembly = null;
  } else {
    state.selectedAssembly = {
      ...ass,
      assembly_kits: ass.assembly_kits.filter(
        assembleKit => assembleKit.actual_spetificatoin
      )
    };
  }
};

const showUserInitial = user_id => {
  if (!user_id) return 'Не выбран';
  for (const item of state.getUsers) {
    if (item.id == user_id) return item.login;
  }

  return 'Не выбран';
};

const start = () => {
  if (!state.selectedAssembly) return showMessage('', 'Выберите набор', 'i');

  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.showComplectKitModal = true;
  else showMessage('', 'Невозможно отправить на сборку выбрнанный набор', 'w');
};

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (type_open = 'set_for_kits', inx = null) => {
  if (type_open === 'set_for_kits') state.selectUserIndex = inx;

  state.type_open_user = type_open;
  state.showModalUser = true;
};

const returnFirstDate = (ass, key: string): string => {
  return getLocalDate(ass?.shipment?.[key], '-');
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const showInformIzdel = ass => {
  const { cbed, type_izd } = ass;

  // Не открываем карточку без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(type_izd)) return;

  if (!cbed || !cbed.id)
    return showMessage('', 'Ошибка при открытии подробной информации', 'w');

  if (type_izd === IzdType.cbed) {
    state.parametrsCbed = cbed.id;
    state.isShowCbedModal = true;
  } else if (type_izd === IzdType.product) {
    state.parametrsProduct = cbed.id;
    state.isShowProductModal = true;
  }
};

const keySearch = async str => {
  state.loader = true;
  state.searchStr = str;
  state.currentPage = 0;
  state.sortKitCount = 'all';
  state.shipmentId = null;
  state.cbedsIds = [];
  state.productIds = [];
  state.responsibleUser = null;
  assemblyKitTable.clear();
  state.currentPage = 0;
  setPath();
  await updateData();
  state.loader = false;
};

const uncomplect = async () => {
  if (!state.selectedAssembly)
    return showMessage('', 'Выберите скомплектованный набор', 'w');
  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.showModalUncomplect = true;
  else showMessage('', 'Невозможно раскомплектовать выбрнанный набор', 'w');
};

const banComplect = async () => {
  if (!state.banId)
    return showMessage('', 'Выберите неактивный скомплектованный набор', 'w');

  state.loader = true;
  await assembleApi.banAssembleKit(state.banId);
  await keySearch('');
  state.disactiveCount = await assembleApi.fetchCountDisactiveKits('all');
  state.loader = false;
};

const routerAssemblyId = () => {
  return Number(route.params.assemblyId);
};

const getRouteParamValue = (value: unknown): string | null => {
  if (Array.isArray(value)) return value[0] ? String(value[0]) : null;
  if (!value) return null;

  return String(value);
};

/**
 * Загружает скомплектованные наборы с текущими фильтрами страницы.
 */
const updateData = async (): Promise<void> => {
  // Сбрасываем выбранную строку и прошлую ошибку перед новым запросом.
  state.selectedAssembly = null;
  state.isErrorFetch = false;
  const entityId = Number(props.entityId);
  const isCbedEntityFilter = props.entityType === Neo4jEntityTypes.cbed;
  const isProductEntityFilter = props.entityType === Neo4jEntityTypes.product;
  const childId = Number(getRouteParamValue(route.params?.childId));

  try {
    // Запрашиваем строки таблицы с текущей пагинацией и фильтрами.
    await assemblyKitTable.loadPage({
      currentPage: state.currentPage,
      offset: 0,
      status: state.val_status,
      childId: childId ? childId : null,
      childType: getRouteParamValue(route.params?.childType),
      searchStr: state.searchStr,
      shipmentId: state.shipmentId,
      sortKitCount: state.sortKitCount,
      responsibleId: state.responsibleUser?.id,
      assemblyId: routerAssemblyId(),
      cbedsIds: entityId && isCbedEntityFilter ? [entityId] : state.cbedsIds,
      productIds:
        entityId && isProductEntityFilter ? [entityId] : state.productIds,
      isShowDeactivate: state.isShowDeactivate
    });
  } catch (error) {
    // Переключаем таблицу в состояние ошибки с возможностью обновления.
    state.isErrorFetch = true;

    // Показываем текст серверной клиентской ошибки, если он доступен.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    // Снимаем основной loader после любого результата запроса.
    state.loader = false;
  }
};

/**
 * Повторно загружает таблицу с текущими фильтрами после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем loader на время повторного запроса.
  state.loader = true;
  state.isErrorFetch = false;

  try {
    // Повторно загружаем состав выбранной в OrderFilter отгрузки.
    await setIdsForRequest();

    // Сохраняем актуальные параметры фильтра в адресной строке.
    setPath();

    // Повторяем запрос таблицы без сброса выбранных фильтров.
    assemblyKitTable.clear();
    state.currentPage = 0;
    await updateData();
  } catch (error) {
    // Возвращаем таблицу в состояние ошибки при неудачном повторном запросе.
    state.isErrorFetch = true;

    // Показываем серверное сообщение для известных клиентских ошибок.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    // Гарантированно снимаем loader после повторной загрузки.
    state.loader = false;
  }
};

const needCollect = ({ collected, kolvo_shipments, kolvo_create }): number =>
  moreMinusNum(kolvo_shipments - kolvo_create - collected);

const collectedInSclad = ({ collected, submitted }): number =>
  moreMinusNum(collected - submitted);

const leftSubmitted = ({ submitted, collected }): number =>
  moreMinusNum(collected - submitted);

const kitsLength = ass => ass.assembly_kits?.length || 0;

/** Возвращает прежнее представление номеров заказов набора. */
const numShipmentsKit = ({ shipments }: ModelAssembleKit): string => {
  // Для набора без заказов сохраняем прочерк в таблице.
  if (!shipments?.length) return '-';
  return shipments.map(el => el.number_order).join(', ');
};

/** Открывает накладные для активных наборов выбранной сборки. */
const openListWaybillForStock = (assembly: IAssemblyKitRow): void => {
  // Сохраняем прежнюю фильтрацию наборов по актуальности спецификации.
  state.selectedAssembly = {
    ...assembly,
    assembly_kits: assembly.assembly_kits.filter(
      assembleKit => assembleKit.actual_spetificatoin
    )
  };
  state.listWaybillOpen = true;
};

const paginationAssembleFetch = async () => {
  if (state.getAssembles?.length) {
    try {
      state.isPaginating = true;
      state.currentPage++;
      const res = await updateData();
      return res;
    } finally {
      state.isPaginating = false;
    }
  }
};

const callPaginationAssmeble = (event: Event) => {
  handleScroll({
    event,
    fetchFunction: paginationAssembleFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const clearAllKomplect = async () => {
  state.searchStr = '';
  assemblyKitTable.clear();
  state.currentPage = 0;
  state.isShowDeactivate = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllKomplect();
  await clearAssembleFilters();
  state.loader = true;

  await updateData();
};

const showDesactiveKits = async (): Promise<void> => {
  state.loader = true;
  state.searchStr = '';
  assemblyKitTable.clear();
  state.currentPage = 0;
  state.isShowDeactivate = true;

  await updateData();
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const handleSelectEntityId = (id: number): void => {
  state.selectedEntityId = id;
};

const setPath = (): void => {
  const query = {
    q: state.searchStr,
    userId: state.responsibleUser?.id
      ? String(state.responsibleUser.id)
      : undefined,
    sortKitCount: state.sortKitCount || undefined,
    entityId: props.entityId || undefined,
    entityType: props.entityType || undefined,
    orderId: state.shipmentId ? String(state.shipmentId) : undefined,
    listType: state.listType || undefined
  };
  setQueries(query);
};

const initUser = async (): Promise<void> => {
  if (!props.userId) return;
  state.type_open_user = 'filter_responsible';
  const user = await fetchGetUserById({
    id: +props.userId,
    attributes: ['tabel', 'login', 'id'],
    includes: []
  });

  state.responsibleUser = user;
};

onMounted(async () => {
  // Показываем loader и сбрасываем прошлую ошибку перед инициализацией страницы.
  state.loader = true;
  state.isErrorFetch = false;

  try {
    // Восстанавливаем пользователя и идентификаторы из параметров страницы.
    await initUser();
    await setIdsForRequest();

    // Загружаем счетчик измененных наборов для фильтра страницы.
    state.disactiveCount = await assembleApi.fetchCountDisactiveKits('all');

    // Очищаем прошлые строки перед первичной загрузкой таблицы.
    assemblyKitTable.clear();
    state.currentPage = 0;
    await updateData();

    // Загружаем пользователей для отображения ответственных в строках.
    await usersStore.getAllUsers({
      light: true,
      checkedCache: false,
      includeRole: false
    });

    // Сохраняем элемент, используемый логикой прокрутки таблицы.
    scrollRef.value = document.querySelector('.table-scroll__listener');
  } catch (error) {
    // Показываем состояние ошибки, если упал подготовительный запрос страницы.
    state.isErrorFetch = true;

    // Показываем текст серверной клиентской ошибки, если он доступен.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    // Гарантированно снимаем loader после инициализации страницы.
    state.loader = false;
  }
});

onUnmounted(() => {
  clearAllKomplect();
  clearAssembleFilters();
});

const { startThisTour } = useTour('complect-kit-tour', complectKitTour);
</script>
<style scoped>
.red_back {
  background-color: var(--table-surface-ban);
}

.red_back:hover {
  background-color: var(--table-surface-banActive);
}

#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

.complect-kit__area {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
}

.complect-kit__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  grid-area: filter;
}

.filter-resp-body span {
  padding-left: 20px;
}

.filter-resp > img {
  margin-left: 5px;
}

.complect-kit__content {
  overflow: auto;
  background-color: var(--surface-overlay);
  padding: 10px;
  border-radius: 10px;
  grid-area: table;
}

.complect-kit__order-filter {
  overflow: hidden;
  padding-block: 9px;
  --order-filter-table-height: calc(100vh - 290px);

  grid-area: order;
}

.complect-table {
  height: calc(100vh - 345px);

  & th {
    height: 30px;
    hyphens: auto;
    overflow-wrap: anywhere;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  & .icon-yui-kit.red5 {
    color: var(--color, var(--status-error));
  }
}

.complect-table .complect-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.complect-table__search {
  max-width: 590px;
  height: 40px !important;
}

.action-buttons {
  display: flex;
  height: 40px;
  justify-content: end;
  gap: 10px;

  grid-area: footer;

  & button {
    min-height: 40px;
  }
}

th.complect-kit__th_warehouse-readiness-date {
  hyphens: none;
}

.border-left {
  border-left: 0.5px solid var(--border-table) !important;
}

:deep(.filter-yui-kit__select-wrapper) {
  width: 237px !important;
}

.complect-kit__name {
  position: relative;
}

.complect-kit__image {
  --width: 86px;
  --height: 86px;
}

.comment-content {
  max-height: 85px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.complect-table__skeleton {
  min-height: 1lh;
}

.complect-table__row_entity:first-child + .complect-table__row_kit td {
  border-top: 0.5px solid transparent;
}

.complect-table__row:nth-last-child(2) td {
  border-bottom: 0.5px solid var(--border-table);
}

.complect-table__td:nth-child(3) .complect-table__skeleton {
  min-height: 76px;
  width: 85px;
  margin: 0 auto;
}
</style>
