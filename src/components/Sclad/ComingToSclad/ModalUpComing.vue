<template>
  <div class="right-menu-modal" data-testid="ModalUpComing-Container">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalUpComing-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalUpComing-RightContent">
      <div :style="hiddens" data-testid="ModalUpComing-HiddenContent">
        <h3 data-testid="ModalUpComing-Title">
          Накладная
          <span npo-copy data-testid="ModalUpComing-WaybillName">
            {{ state.waybill?.name }}
          </span>
        </h3>
        <div class="block header_block">
          <div>
            <span data-testid="ModalUpComing-ProviderLabel">Поставщик:</span>
            <p
              v-if="!state.sclad"
              data-testid="ModalUpComing-ProviderInputContainer"
            >
              <input
                type="text"
                :value="
                  state.waybill?.provider ? state.waybill.provider.name : ''
                "
                data-testid="ModalUpComing-ProviderInput"
              />
            </p>
            <p
              v-else
              style="font-weight: bold"
              data-testid="ModalUpComing-TypeComing"
            >
              {{ state.typeComing }}
            </p>
          </div>
        </div>

        <!-- Выбранные позиции -->
        <div>
          <h3 data-testid="ModalUpComing-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <div class="table-scroll">
            <table
              v-if="state.typeComing === 'Постащики'"
              data-testid="ModalUpComing-SelectedProductsTable"
            >
              <thead data-testid="ModalUpComing-SelectedProductsTableHeader">
                <tr data-testid="ModalUpComing-SelectedProductsTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Article"
                  >
                    Артикул
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Type"
                  >
                    Тип
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-UnitPrice"
                  >
                    Стоимость за ед., руб
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-TotalPrice"
                  >
                    Сумма, руб
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalUpComing-SelectedProductsTableBody">
                <tr
                  v-for="prod of state.selected_products"
                  :key="prod"
                  class="td-row"
                  data-testid="ModalUpComing-SelectedProductsTableRow"
                >
                  <td
                    data-testid="ModalUpComing-SelectedProductsTableRow-Article"
                  >
                    {{ prod.art }}
                  </td>
                  <td data-testid="ModalUpComing-SelectedProductsTableRow-Type">
                    {{ returnTypePositions(prod.type) }}
                  </td>
                  <td data-testid="ModalUpComing-SelectedProductsTableRow-Name">
                    {{ prod.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUpComing-SelectedProductsTableRow-EI"
                  >
                    <span
                      :value="prod.ez"
                      v-text="returnEzNames(prod.ez)"
                      data-testid="ModalUpComing-SelectedProductsTableRow-EISpan"
                    ></span>
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUpComing-SelectedProductsTableRow-Quantity"
                  >
                    {{ prod.kol }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUpComing-SelectedProductsTableRow-UnitPrice"
                  >
                    {{ prod.sum }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUpComing-SelectedProductsTableRow-TotalPrice"
                  >
                    {{ prod.kol * prod.sum }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table v-else data-testid="ModalUpComing-SelectedProductsTable">
              <thead data-testid="ModalUpComing-SelectedProductsTableHeader">
                <tr data-testid="ModalUpComing-SelectedProductsTableHeaderRow">
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Designation"
                  >
                    Обознчачение
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-EI"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-Quantity"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalUpComing-SelectedProductsTableHeader-PlannedDate"
                  >
                    План
                  </th>
                </tr>
              </thead>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
