<template>
  <YTable class="shipments-table">
    <template #head>
      <YHeadTableRow
        class="shipments-table__head-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          v-if="props.enableSelecting"
          class="shipments-table__th table-yui-kit__th colored"
          id="check"
          width="50"
          :data-testid="`${props.dataTestid}-Thead-Popover`"
        >
          <div class="shipments-table__wrapper">
            <YCheckbox
              v-if="!props.deleteIcon"
              size="small"
              :disabled="isDisableCheckedAll()"
              @update:model-value="checked => handleCheckAll(checked)"
              :model-value="isCheckedAll()"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="shipments-table__th table-yui-kit__th colored"
          id="check"
          width="26"
          :data-testid="`${props.dataTestid}-Thead-CheckNoSetting`"
        />

        <YTableTh
          class="shipments-table__th"
          width="64"
          :data-testid="`${props.dataTestid}-Thead-Number`"
        >
          №</YTableTh
        >

        <YTableTh
          class="shipments-table__th"
          width="116"
          :data-testid="`${props.dataTestid}-Thead-Order`"
        >
          Заказ
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="119"
          :data-testid="`${props.dataTestid}-Thead-Article`"
        >
          Артикул изделия</YTableTh
        >

        <YTableTh
          class="shipments-table__th"
          :width="props.inModal ? '190' : '251'"
          :data-testid="`${props.dataTestid}-Thead-Name`"
        >
          Наименование изделия
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="69"
          :data-testid="`${props.dataTestid}-Thead-QuanityPies`"
        >
          Кол-во, шт
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="69"
          :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
        >
          Кол-во, дней
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="84"
          :data-testid="`${props.dataTestid}-Thead-RemainDays`"
        >
          Осталось дней
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="179"
          :data-testid="`${props.dataTestid}-Thead-Main`"
        >
          Основание
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="179"
          :data-testid="`${props.dataTestid}-Thead-Buyer`"
        >
          Покупатель
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="122"
          :data-testid="`${props.dataTestid}-Thead-LevelComplectation`"
        >
          Уровень комплектации
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="101"
          :data-testid="`${props.dataTestid}-Thead-Status`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          :width="props.inModal ? '157' : '181'"
          :data-testid="`${props.dataTestid}-Thead-DateByUrgency`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="119"
          :data-testid="`${props.dataTestid}-Thead-DatePlannedLoad`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="shipments-table__th"
          width="119"
          :data-testid="`${props.dataTestid}-Thead-DateFactShipments`"
        >
          Дата фактической отгрузки
        </YTableTh>

        <YTableTh
          v-if="props.inModal"
          class="shipments-table__th"
          width="120"
          :data-testid="`${props.dataTestid}-Thead-StartRequired`"
        >
          Н/Ч требуется
        </YTableTh>

        <YTableTh
          v-if="props.inModal"
          class="shipments-table__th"
          width="120"
          :data-testid="`${props.dataTestid}-Thead-StartComplete`"
        >
          Н/Ч выполнено
        </YTableTh>

        <YTableTh
          v-if="props.inModal"
          class="shipments-table__th"
          width="120"
          :data-testid="`${props.dataTestid}-Thead-StartPutIt`"
        >
          Н/Ч осталось</YTableTh
        >
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="shipments-table__search"
        :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
        @enter="keySearch"
        v-model="state.searchString"
        show-history
        :data-testid="`${props.dataTestid}-Thead-SearchInput`"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(shipments, index) of state.getShipments"
        class="shipments-table__row"
        :class="[
          'table-yui-kit__tr',
          { active: state.activedShipment?.id === shipments.id }
        ]"
        :key="shipments"
        :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
        @click="() => handleActiveShipment(shipments)"
        @dblclick="() => openShipmentModal(shipments)"
      >
        <YTableTd
          v-if="props.enableSelecting"
          class="shipments-table__td"
          width="50"
          @click.stop="checkShipments(shipments)"
        >
          <div class="shipments-table__wrapper">
            <YIcon v-if="props.deleteIcon" name="delete-small" class="red5" />

            <YCheckbox
              v-else
              type="checkbox"
              :model-value="isChecked(shipments.id)"
              @update:model-value="checkShipments(shipments)"
              @click.stop
              size="small"
              :disabled="isDisabledStatus(shipments.status)"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="26"
          :data-testid="`${props.dataTestid}-Tbody-Popover${shipments.id}`"
          @click="openPopover(shipments.id)"
          @click.stop
        >
          <div class="shipments-table__wrapper">
            <YPopover
              :is-show="state.openPopover[shipments.id]"
              @close="() => (state.openPopover[shipments.id] = false)"
              :data-testid="`${props.dataTestid}-Popover${shipments.id}`"
              :options="[
                {
                  value: 'Комплектация',
                  function: () => {
                    state.selectedShipment = shipments;
                    state.showShipmentComplectModal = true;
                  }
                },
                {
                  value: 'Примечание',
                  function: () => openDescription(shipments.description)
                },
                {
                  value: 'Накладной на комплектацию',
                  function: () => openWaybillModal(shipments)
                }
              ]"
              tooltip="Комплектация, примечание и др."
            />
          </div>
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="64"
          :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
        >
          {{ index + 1 }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="116"
          :data-testid="`${props.dataTestid}-Tbody-NumberOrder${shipments.id}`"
        >
          {{ shipments.number_order }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="119"
          :data-testid="`${props.dataTestid}-Tbody-Article${shipments.id}`"
        >
          {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td link"
          :width="props.inModal ? '190' : '251'"
          :data-testid="`${props.dataTestid}-Tbody-Name${shipments.id}`"
          @click.stop="state.selectedProductId = shipments.product?.id"
          @dblclick.stop="state.selectedProductId = shipments.product?.id"
        >
          <div
            class="table-yui-kit__wrapper"
            :data-testid="`${props.dataTestid}-Product-Wrapper`"
          >
            {{ shipments.product ? shipments.product.name : 'Нет Изделия'
            }}<span
              class="warning-block"
              v-if="shipments.bron"
              :data-testid="`${props.dataTestid}-Product-WarningBlock`"
            >
              <YIcon
                name="alert-triangle"
                width="20"
                height="20"
                class="warning-block"
              />
            </span>
            <DiscontinuedIcon v-if="shipments.product?.discontinued" />
          </div>
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="69"
          :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
        >
          {{ shipments.kol }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="69"
          :data-testid="`${props.dataTestid}-Product-DateOrder${shipments.id}`"
        >
          {{
            dateDifferenceHandle(shipments.date_order, shipments.date_shipments)
          }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="84"
          :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
        >
          {{ daysToGo(shipments.date_shipments) }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          :class="{
            'table-yui-kit__td left': true,
            link: !!shipments.base
          }"
          :data-testid="`${props.dataTestid}-Tbody-ShipmentsBase${shipments.id}`"
          width="179"
          @click="openDocuments(shipments)"
          @dblclick="
            e => {
              if (shipments.base) {
                e.stopPropagation();
              }
            }
          "
        >
          {{ shipments.base ? shortText(shipments.base) : '-' }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          :class="{
            'table-yui-kit__td left': true,
            link: !!shipments.company
          }"
          :data-testid="`${props.dataTestid}-Tbody-Buyers${shipments.id}`"
          width="179"
          @click.stop="openBuyerModal(shipments.company_id)"
          @dblclick.stop="openBuyerModal(shipments.company_id)"
        >
          {{ shipments.company ? shipments.company?.name : 'нет' }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="122"
          :data-testid="`${props.dataTestid}-Tbody-CircleProgress${shipments.id}`"
        >
          <div
            class="td-flex"
            :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
          >
            <YCircularProgress
              :percent="shipments?.lvl_complectation || 0"
              :data-testid="`${props.dataTestid}-CircleProgress`"
            />
            {{ (shipments?.lvl_complectation || 0) + '%' }}
          </div>
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="100"
          :data-testid="`${props.dataTestid}-Tbody-Status${shipments.id}`"
        >
          <YBadges
            class="badge"
            v-if="!!shipments.status"
            :data-testid="`${props.dataTestid}-Status-Badge`"
            :text="shipments.status"
            :type="
              {
                Удалено: 'pink',
                Отгружено: 'green',
                Заказано: 'orange',
                Просрочено: 'red'
              }[shipments.status]
            "
            readonly
            disabled
          />
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          :width="props.inModal ? '157' : '181'"
          :data-testid="`${props.dataTestid}-Tbody-DateByUrgency${shipments.id}`"
        >
          <span v-if="props.inModal">{{
            dateToFormat(shipments.date_by_urgency)
          }}</span>
          <UrgencyCalendar
            v-else
            :date="shipments.date_by_urgency"
            :shipment-id="shipments.id"
            :data-testid="`${props.dataTestid}-UrgencyCalendar`"
          />
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="119"
          :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
        >
          {{ dateToFormat(shipments.date_shipments) }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="119"
          :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
        >
          {{
            shipments.sh_complits?.[0]?.date_shipments_fakt &&
            shipments.status === 'Отгружено'
              ? dateToFormat(shipments.sh_complits[0].date_shipments_fakt)
              : '-'
          }}
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          width="120"
          :data-testid="`${props.dataTestid}-Tbody-StartRequired${shipments.id}`"
        >
          -
        </YTableTd>

        <YTableTd
          v-if="props.inModal"
          class="shipments-table__td"
          width="120"
          :data-testid="`${props.dataTestid}-Tbody-StartComplete${shipments.id}`"
        >
          -
        </YTableTd>

        <YTableTd
          class="shipments-table__td"
          v-if="props.inModal"
          width="120"
          :data-testid="`${props.dataTestid}-Tbody-StartPutIt${shipments.id}`"
        >
          -
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <div class="shipments-content" :data-testid="props.dataTestid">
    <div
      :class="{
        'table-yui-kit__border': true,
        'table-yui-kit-with-scroll': true,
        'in-modal': props.inModal
      }"
      :data-testid="`${props.dataTestid}-Table-Wrapper`"
      @scroll="e => nextTick(() => !props.inModal && callPagination(e))"
    >
      <table
        class="table-yui-kit"
        id="tableshipments"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="table-yui-kit__thead table-file-head"
          :data-testid="`${props.dataTestid}-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              v-if="props.enableSelecting"
              class="table-yui-kit__th colored"
              id="check"
              width="50"
              :data-testid="`${props.dataTestid}-Thead-Popover`"
            >
              <YCheckbox
                v-if="!props.deleteIcon"
                size="small"
                :disabled="isDisableCheckedAll()"
                @update:model-value="checked => handleCheckAll(checked)"
                :model-value="isCheckedAll()"
              />
            </th>
            <th
              class="table-yui-kit__th colored"
              id="check"
              width="26"
              :data-testid="`${props.dataTestid}-Thead-CheckNoSetting`"
            >
              {{ ' ' }}
            </th>
            <th
              class="table-yui-kit__th colored"
              width="64"
              :data-testid="`${props.dataTestid}-Thead-Number`"
            >
              №
            </th>
            <th
              class="table-yui-kit__th colored"
              width="116"
              :data-testid="`${props.dataTestid}-Thead-Order`"
            >
              Заказ
            </th>
            <th
              class="table-yui-kit__th colored"
              width="119"
              :data-testid="`${props.dataTestid}-Thead-Article`"
            >
              Артикул изделия
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="props.inModal ? '190' : '251'"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование изделия
            </th>
            <th
              class="table-yui-kit__th colored"
              width="69"
              :data-testid="`${props.dataTestid}-Thead-QuanityPies`"
            >
              Кол-во, шт
            </th>
            <th
              class="table-yui-kit__th colored"
              width="69"
              :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
            >
              Кол-во, дней
            </th>
            <th
              class="table-yui-kit__th colored"
              width="84"
              :data-testid="`${props.dataTestid}-Thead-RemainDays`"
            >
              Осталось дней
            </th>
            <th
              class="table-yui-kit__th colored"
              width="179"
              :data-testid="`${props.dataTestid}-Thead-Main`"
            >
              Основание
            </th>
            <th
              class="table-yui-kit__th colored"
              width="179"
              :data-testid="`${props.dataTestid}-Thead-Buyer`"
            >
              Покупатель
            </th>
            <th
              class="table-yui-kit__th colored"
              width="122"
              :data-testid="`${props.dataTestid}-Thead-LevelComplectation`"
            >
              Уровень комплектации
            </th>
            <th
              class="table-yui-kit__th colored"
              width="101"
              :data-testid="`${props.dataTestid}-Thead-Status`"
            >
              Статус
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="props.inModal ? '157' : '181'"
              :data-testid="`${props.dataTestid}-Thead-DateByUrgency`"
            >
              Дата по срочности
            </th>
            <th
              class="table-yui-kit__th colored"
              width="119"
              :data-testid="`${props.dataTestid}-Thead-DatePlannedLoad`"
            >
              Дата плановой отгрузки
            </th>
            <th
              class="table-yui-kit__th colored"
              width="119"
              :data-testid="`${props.dataTestid}-Thead-DateFactShipments`"
            >
              Дата фактической отгрузки
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
              :data-testid="`${props.dataTestid}-Thead-StartRequired`"
            >
              Н/Ч требуется
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
              :data-testid="`${props.dataTestid}-Thead-StartComplete`"
            >
              Н/Ч выполнено
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
              :data-testid="`${props.dataTestid}-Thead-StartPutIt`"
            >
              Н/Ч осталось
            </th>
          </tr>
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRowSearch`"
          >
            <th
              class="table-yui-kit__th"
              colspan="100"
              :data-testid="`${props.dataTestid}-Thead-Search`"
            >
              <div
                class="search"
                :data-testid="`${props.dataTestid}-SearchWrapper`"
              >
                <YSearch
                  :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
                  @enter="keySearch"
                  v-model="state.searchString"
                  show-history
                  :data-testid="`${props.dataTestid}-Thead-SearchInput`"
                />
              </div>
            </th>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          :data-testid="`${props.dataTestid}-Tbody`"
        >
          <tr
            v-for="(shipments, index) of state.getShipments"
            :key="shipments"
            @click="() => handleActiveShipment(shipments)"
            @dblclick="() => openShipmentModal(shipments)"
            :class="[
              'table-yui-kit__tr',
              { active: state.activedShipment?.id === shipments.id }
            ]"
            :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
          >
            <td
              class="table-yui-kit__td"
              width="50"
              @click.stop="checkShipments(shipments)"
              v-if="props.enableSelecting"
            >
              <YIcon v-if="props.deleteIcon" name="delete-small" class="red5" />
              <YCheckbox
                v-else
                type="checkbox"
                :model-value="isChecked(shipments.id)"
                @update:model-value="checkShipments(shipments)"
                @click.stop
                :disabled="isDisabledStatus(shipments.status)"
              />
            </td>
            <td
              class="table-yui-kit__td"
              width="26"
              @click="openPopover(shipments.id)"
              @click.stop
              :data-testid="`${props.dataTestid}-Tbody-Popover${shipments.id}`"
            >
              <YPopover
                :is-show="state.openPopover[shipments.id]"
                @close="() => (state.openPopover[shipments.id] = false)"
                :data-testid="`${props.dataTestid}-Popover${shipments.id}`"
                :options="[
                  {
                    value: 'Комплектация',
                    function: () => {
                      state.selectedShipment = shipments;
                      state.showShipmentComplectModal = true;
                    }
                  },
                  {
                    value: 'Примечание',
                    function: () => openDescription(shipments.description)
                  },
                  {
                    value: 'Накладной на комплектацию',
                    function: () => openWaybillModal(shipments)
                  }
                ]"
                tooltip="Комплектация, примечание и др."
              />
            </td>

            <td
              class="table-yui-kit__td"
              width="64"
              :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
            >
              {{ index + 1 }}
            </td>

            <td
              class="table-yui-kit__td left"
              width="116"
              :data-testid="`${props.dataTestid}-Tbody-NumberOrder${shipments.id}`"
            >
              {{ shipments.number_order }}
            </td>

            <td
              class="table-yui-kit__td left"
              width="119"
              :data-testid="`${props.dataTestid}-Tbody-Article${shipments.id}`"
            >
              {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
            </td>

            <td
              class="table-yui-kit__td left link"
              :width="props.inModal ? '190' : '251'"
              @click.stop="state.selectedProductId = shipments.product?.id"
              @dblclick.stop="state.selectedProductId = shipments.product?.id"
              :data-testid="`${props.dataTestid}-Tbody-Name${shipments.id}`"
            >
              <div
                class="table-yui-kit__wrapper"
                :data-testid="`${props.dataTestid}-Product-Wrapper`"
              >
                {{ shipments.product ? shipments.product.name : 'Нет Изделия'
                }}<span
                  class="warning-block"
                  v-if="shipments.bron"
                  :data-testid="`${props.dataTestid}-Product-WarningBlock`"
                >
                  <YIcon
                    name="alert-triangle"
                    width="20"
                    height="20"
                    class="warning-block"
                  />
                </span>
                <DiscontinuedIcon v-if="shipments.product?.discontinued" />
              </div>
            </td>
            <td
              class="table-yui-kit__td"
              width="69"
              :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
            >
              {{ shipments.kol }}
            </td>
            <td
              class="table-yui-kit__td"
              width="69"
              :data-testid="`${props.dataTestid}-Product-DateOrder${shipments.id}`"
            >
              {{
                dateDifferenceHandle(
                  shipments.date_order,
                  shipments.date_shipments
                )
              }}
            </td>
            <td
              class="table-yui-kit__td"
              width="84"
              :data-testid="`${props.dataTestid}-Product-DateShipments${shipments.id}`"
            >
              {{ daysToGo(shipments.date_shipments) }}
            </td>
            <td
              :class="{
                'table-yui-kit__td left': true,
                link: !!shipments.base
              }"
              :data-testid="`${props.dataTestid}-Tbody-ShipmentsBase${shipments.id}`"
              width="179"
              @click="openDocuments(shipments)"
              @dblclick="
                e => {
                  if (shipments.base) {
                    e.stopPropagation();
                  }
                }
              "
            >
              {{ shipments.base ? shortText(shipments.base) : '-' }}
            </td>
            <td
              :class="{
                'table-yui-kit__td left': true,
                link: !!shipments.company
              }"
              :data-testid="`${props.dataTestid}-Tbody-Buyers${shipments.id}`"
              width="179"
              @click.stop="openBuyerModal(shipments.company_id)"
              @dblclick.stop="openBuyerModal(shipments.company_id)"
            >
              {{ shipments.company ? shipments.company?.name : 'нет' }}
            </td>
            <td
              class="table-yui-kit__td"
              width="122"
              :data-testid="`${props.dataTestid}-Tbody-CircleProgress${shipments.id}`"
            >
              <div
                class="td-flex"
                :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
              >
                <YCircularProgress
                  :percent="shipments?.lvl_complectation || 0"
                  :data-testid="`${props.dataTestid}-CircleProgress`"
                />
                {{ (shipments?.lvl_complectation || 0) + '%' }}
              </div>
            </td>
            <td
              class="table-yui-kit__td left"
              width="100"
              :data-testid="`${props.dataTestid}-Tbody-Status${shipments.id}`"
            >
              <YBadges
                class="badge"
                v-if="!!shipments.status"
                :data-testid="`${props.dataTestid}-Status-Badge`"
                :text="shipments.status"
                :type="
                  {
                    Удалено: 'pink',
                    Отгружено: 'green',
                    Заказано: 'orange',
                    Просрочено: 'red'
                  }[shipments.status]
                "
                readonly
                disabled
              />
            </td>
            <td
              class="table-yui-kit__td left"
              :width="props.inModal ? '157' : '181'"
              :data-testid="`${props.dataTestid}-Tbody-DateByUrgency${shipments.id}`"
            >
              <span v-if="props.inModal">{{
                dateToFormat(shipments.date_by_urgency)
              }}</span>
              <UrgencyCalendar
                v-else
                :date="shipments.date_by_urgency"
                :shipment-id="shipments.id"
                :data-testid="`${props.dataTestid}-UrgencyCalendar`"
              />
            </td>
            <td
              class="table-yui-kit__td left"
              width="119"
              :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
            >
              {{ dateToFormat(shipments.date_shipments) }}
            </td>
            <td
              class="table-yui-kit__td left"
              width="119"
              :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
            >
              {{
                shipments.sh_complits?.[0]?.date_shipments_fakt &&
                shipments.status === 'Отгружено'
                  ? dateToFormat(shipments.sh_complits[0].date_shipments_fakt)
                  : '-'
              }}
            </td>
            <td
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-StartRequired${shipments.id}`"
            >
              -
            </td>
            <td
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-StartComplete${shipments.id}`"
            >
              -
            </td>
            <td
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-StartPutIt${shipments.id}`"
            >
              -
            </td>
          </tr>
        </tbody>
      </table>

      <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
      <ModalDescription
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @close="state.showDescriptionModal = false"
        :data-testid="`${props.dataTestid}-ModalDescription`"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.itemFiles !== null"
        :key="state.keyWhenModalGenerateFileOpen"
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
      />
      <ModalShipmentComplect
        v-if="state.showShipmentComplectModal"
        :shipment="state.selectedShipment"
        @close="state.showShipmentComplectModal = false"
        :data-testid="`${props.dataTestid}-ModalShipmentComplect`"
      />
      <ModalShipments
        v-if="state.selectedShipment?.id"
        :open="state.showModalShipments"
        :idShipments="state.selectedShipment.id"
        :shipmentSclad="props.isSclad"
        @unmount_shpment="unmount_shpment"
        @unmount-close="unmountCloseShipmentModal"
        :data-testid="`${props.dataTestid}-ModalShipment`"
      />
      <ModalAddWaybill
        v-if="state.keyAddWaybill && state.selectedAss?.id"
        :key="state.keyAddWaybill"
        :type_open="'open'"
        :assemblyId="state.selectedAss?.id"
        :data-testid="`${props.dataTestid}-ModalAddWaybill`"
      />
      <ModalProduct
        v-if="!!state.selectedProductId"
        :id="state.selectedProductId"
        @unmount="state.selectedProductId = null"
        :data-testid="`${props.dataTestid}-ModalProduct`"
      />
      <ModalCompany
        v-if="state.showModalBuyer"
        :id="state.modalBuyerId"
        @close="state.showModalBuyer = false"
        :data-testid="`${props.dataTestid}-ModalCompany`"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  dateToFormat,
  IzdType,
  ModelShipments
} from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalDescription from '@/UI/ModalDescription';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import { reactive, computed, watch, onMounted, nextTick } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { IShipmentsTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalShipmentComplect from '@/components/IssueShipment/ModalShipmentComplect.vue';
import UrgencyCalendar from '@/components/IssueShipment/UrgencyCalendar.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import Loader from '@/UI/Loader.vue';
import { useAssembleStore } from '@/stores/assemble';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'select', 'delete']);
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false
});

const state = reactive({
  selectedShipment: null,
  activedShipment: null,
  tr: null,
  openPopover: {},
  select_tr: null,
  description_show: false,
  disabledStatuses: ['Отгружено', 'Удалено'],

  arrShipmentsState: [],

  showDescriptionModal: false,
  description: '',

  itemFiles: null,
  range: {
    start: null,
    end: null
  },
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  keyModalShipments: random(1, 999),
  showModalShipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  sortStatusFromProps: [statusShipment.order, statusShipment.overbue],
  currentPage: 0,
  buyerIdFromProps: 0,
  searchString: '',
  searchEnteredString: '',
  keyAddWaybill: null,
  selectedAss: null,
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getShipments: computed(
    () =>
      props.shipments?.filter(
        sh =>
          sh.product?.name
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.product?.articl
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.number_order
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase())
      ) || shipmentsStore.getShipments
  ),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: []
});

const isDisabledStatus = (status: string) =>
  state.disabledStatuses.includes(status);

watch([() => props.range?.start, () => props.range?.end], async () => {
  state.range = props.range;
  state.loader = true;
  shipmentsStore.clearShipments();
  state.currentPage = 0;
  state.searchString = '';
  await updateData();
  state.loader = false;
});

watch(
  () => props.is_print,
  val => {
    if (!val) return false;
    state.description_show = true;

    setTimeout(() => {
      print({
        printable: 'tableshipments',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Задачи на отгрузку',
        ignoreElements: ['complect', 'check'],
        font_size: '10pt'
      });
      state.description_show = false;
    });
  }
);

watch(
  () => props.shipmentStatus,
  async (newValue, oldValue) => {
    if (newValue !== oldValue || newValue.length === 2) {
      state.loader = true;
      shipmentsStore.clearShipments();
      state.currentPage = 0;
      state.searchString = '';
      state.sortStatusFromProps = newValue;
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => props.buyer_id,
  async newValue => {
    state.loader = true;
    shipmentsStore.clearShipments();
    state.currentPage = 0;
    state.searchString = '';
    state.buyerIdFromProps = newValue;
    await updateData();
    state.loader = false;
  }
);

watch(
  () => props.shipments,
  () => (state.selectedShipments = [])
);

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const updateClearPagination = async () => {
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const keySearch = async (str: string): Promise<void> => {
  if (!props.enableSelecting) {
    shipmentsStore.clearShipments();
    state.currentPage = 0;
    state.searchString = str;
    await updateData();
  } else {
    state.searchEnteredString = str;
  }
};

const handleActiveShipment = (shipment: ModelShipments): void => {
  if (props.deleteIcon) return;
  if (props.enableSelecting) {
    checkShipments(shipment);
  } else {
    if (state.activedShipment === shipment) {
      state.activedShipment = null;
      emit('unmount', null);
    } else {
      state.activedShipment = shipment;
      emit('unmount', shipment);
    }
  }
};

const openShipmentModal = (shipment: ModelShipments): void => {
  if (!props.inModal) {
    state.selectedShipment = shipment;
    state.arrShipmentsState = state.getShipments;
    state.keyModalShipments = random(1, 999);
    state.showModalShipments = true;
  }
};

const unmountCloseShipmentModal = (): void => {
  state.showModalShipments = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1: string, date2: string) => {
  const diffInMillis =
    new Date(new Date(date2).setHours(0, 0, 0, 0)).getTime() -
    new Date(new Date(date1).setHours(0, 0, 0, 0)).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const daysToGo = (isoDateString: string) => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openDocuments = async (shipments: ModelShipments) => {
  if (!shipments.base) return;

  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
        state.itemFiles = doc;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const openBuyerModal = async (buyerId: number) => {
  state.showModalBuyer = true;
  state.modalBuyerId = buyerId;
};

const clearAllFilters = async () => {
  shipmentsStore.clearFilters();
  shipmentsStore.clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  if (state.currentPage === 0) {
    state.activedShipment = null;
    emit('unmount', null);
  }
  await shipmentsStore.fetchShipmentsPagination({
    offset: state.currentPage,
    status: props.shipmentStatus,
    date_range: state.range,
    company_id: state.buyerIdFromProps,
    search_str: state.searchString
  });
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.getShipments.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getShipmentsCount,
    allFilesLength: state.getShipments.length,
    state: state,
    scrollElement: '.table-yui-kit-with-scroll'
  });
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
};

const openWaybillModal = async shipments => {
  state.loader = true;
  const { productId } = shipments;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: productId,
    type_izd: IzdType.product
  });
  state.loader = false;
  if (!assembly)
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  state.keyAddWaybill = random(1, 999);
  state.selectedAss = assembly;
};

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('delete', shipment);
    return;
  }

  if (isDisabledStatus(shipment.status)) {
    return;
  }

  if (!isChecked(shipment.id)) {
    state.selectedShipments = [...state.selectedShipments, shipment];
  } else {
    state.selectedShipments = [
      ...state.selectedShipments.filter(p => p.id !== shipment.id)
    ];
  }

  emit('select', state.selectedShipments);
};

const isDisableCheckedAll = () => {
  return (
    state.getShipments.filter(sh => !isDisabledStatus(sh.status)).length === 0
  );
};

const isCheckedAll = () => {
  const filteredShipmentIds = state.getShipments
    .filter(sh => !isDisabledStatus(sh.status))
    .map(sh => sh.id)
    .sort();

  const selectedShipmentIds = state.selectedShipments.map(sh => sh.id).sort();

  return (
    filteredShipmentIds.length > 0 &&
    JSON.stringify(filteredShipmentIds) === JSON.stringify(selectedShipmentIds)
  );
};

const handleCheckAll = (checked: boolean) => {
  if (checked) {
    state.selectedShipments = state.getShipments.filter(
      sh => !isDisabledStatus(sh.status)
    );
  } else {
    state.selectedShipments = [];
  }

  emit('select', state.selectedShipments);
};

onMounted(async () => {
  if (!props.shipments) {
    shipmentsStore.clearShipments();
    await updateData();
  }
});

defineExpose({
  clearAllFilters,
  updateClearPagination
});
</script>

<style scoped>
div.shipments-content {
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
}

div.table-yui-kit__border {
  --height: calc(100vh - 300px);
  overflow: scroll;
  height: var(--height);
  max-height: var(--height);

  &.in-modal {
    height: inherit;
  }

  & table.table-yui-kit {
    width: max-content;
    min-width: 100%;
    border: none;

    & thead.table-yui-kit__thead {
      z-index: 1;

      & *:hover {
        --background: inherit;
      }

      & tr.table-yui-kit__tr {
        & th.table-yui-kit__th {
          padding: 5px;

          & .search {
            width: 566px;

            & > div {
              height: 40px;
            }
          }
        }
      }
    }

    & tbody.table-yui-kit__tbody.table-file-body {
      & tr.table-yui-kit__tr {
        &:nth-of-type(2n) {
          --background: var(--blue15);
          &:hover,
          &.active {
            --background: var(--blue11);
          }
        }

        &:last-child {
          td {
            border-bottom: 0.5px solid #e0e0e0;
          }
        }

        & td.table-yui-kit__td {
          word-break: break-word;
          overflow: visible;
          &.left {
            text-align: left;

            & > div {
              margin: 0;
            }

            &.link {
              margin: 0;
              text-decoration: underline;
              position: relative;
            }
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
            color: var(--color, var(--red5));
          }
        }
      }
    }
  }
}

table.table-yui-kit th.table-yui-kit__th {
  padding: 12px 4px;
  font-size: 14px;
}

:deep(.badge .badges-text) {
  padding: 2px 4px 4px 5px;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 32px;
}

:deep(.td-row-all) {
  background: transparent;
}

.popover-yui-kit {
  & :deep(.icon-yui-kit) {
    color: var(--grey4);
  }
}

.table-yui-kit__td input[type='checkbox'] {
  cursor: pointer;
  width: 16px;
  height: 16px;
}

.table-yui-kit__th input[type='checkbox'] {
  cursor: pointer;
  width: 16px;
  height: 16px;
}
</style>

<style>
div.date-picker-yui-kit {
  & div.vc-header {
    margin-top: 10px !important;
  }
  & .vc-popover-content {
    margin-top: var(--popover-vertical-content-offset) !important;
  }
}
span.vc-popover-caret {
  display: none;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
}
</style>
