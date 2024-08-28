<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" v-if="state.ass" :id="`tablebody${state.ass.id}`">
        <h3>
          Накладная на комплектацию
          {{
            state.ass?.type_izd === AssembleFilterTypeIzd.cbed
              ? 'Сборки'
              : 'Изделия'
          }}
          № от
          {{ dataReturn() }}
        </h3>

        <div class="header_waybill">
          <div>
            <h3>
              Информация по
              {{
                state.ass?.type_izd === AssembleFilterTypeIzd.cbed
                  ? 'Сборочной единице'
                  : 'Изделию'
              }}
            </h3>
            <div class="flex">
              <div>
                <table class="fix_height">
                  <tr>
                    <th class="th_black">Обозначение сборки</th>
                    <th class="th_black">Наименование сборки</th>
                    <th class="th_black">Дата отгрузки</th>
                    <th class="th_black">
                      Необходимое кол-во <br />
                      по заказу склада
                    </th>
                    <th class="th_black">Скомплектовано</th>
                  </tr>
                  <tr v-if="state.ass">
                    <td class="center" npo-copy npo-copy-content>
                      {{ state.ass?.cbed?.designation }}
                    </td>
                    <!-- Обозначение сборки -->
                    <td class="center" npo-copy npo-copy-content>
                      {{ state.ass?.cbed?.name }}
                    </td>
                    <!-- Наименование сборки -->
                    <td class="center">
                      {{
                        returnFirstDate(state.ass?.cbed?.shipments) == '-'
                          ? returnFirstDate(state.ass?.workings)
                          : returnFirstDate(state.ass?.cbed?.shipments)
                      }}
                    </td>
                    <!-- Дата отгрузки -->
                    <td class="center">
                      {{ state.allKolvoLeftToDo }}
                    </td>
                    <!-- Необходимое кол-во -->
                    <td class="center" v-if="state.kit_collection">
                      <router-link
                        :to="{ path: `/complect_kit/${state.ass.id}` }"
                        target="_blank"
                      >
                        <span class="href">{{ state.kit_collection }}</span>
                      </router-link>
                    </td>
                    <td class="center" v-else>{{ state.kit_collection }}</td>
                    <!-- Скомплектовано -->
                  </tr>
                </table>

                <table>
                  <tr class="th_black">
                    <th>Свое кол-во</th>
                    <th>Уровень комплектации</th>
                  </tr>
                  <tr>
                    <td class="counter">
                      <input
                        type="number"
                        v-model="state.me_kolvo"
                        class="center"
                        :min="1"
                      />
                    </td>
                    <td class="center">0%</td>
                  </tr>
                </table>
              </div>

              <table>
                <tr>
                  <th class="th_black">№ Заказа</th>
                  <th class="th_black">Дата</th>
                  <th class="th_black" style="width: 200px">Заказчик</th>
                  <th class="th_black">Кол-во</th>
                  <th class="th_black">
                    <unicon name="check" fill="royalblue" />
                  </th>
                </tr>
                <tr
                  v-for="item of state.shipments_arr"
                  :key="item.id"
                  class="td-row"
                >
                  <td class="center" @click="openShipments(item.id)">
                    {{ item.number_order }}
                  </td>
                  <td class="center" @click="openShipments(item.id)">
                    {{ dateToFormat(item.date_order) }}
                  </td>
                  <td class="center" @click="openShipments(item.id)">
                    {{ getBuyer(item?.buyerId) }}
                  </td>
                  <td class="center">{{ item.kolvoIzd }}</td>
                  <td class="center">
                    <div
                      v-if="hasShipments(item)"
                      class="center_block checkbox_parent"
                      style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    >
                      <p
                        class="checkbox_block checkbox_block_shipments"
                        @click="
                          e =>
                            addShipments(
                              item,
                              (e.target as Element).closest('.checkbox_block')
                            )
                        "
                      ></p>
                    </div>
                    <div v-else class="center_block checkbox_parent">
                      <p class="checkbox_block_select"></p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="center" colspan="4">Набор на склад</td>
                  <td class="center">
                    <div
                      v-if="!state.setToScladKits"
                      class="center_block checkbox_parent"
                      style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    >
                      <p
                        class="checkbox_block"
                        @click="
                          e =>
                            addShipments(
                              null,
                              (e.target as Element).closest('.checkbox_block')
                            )
                        "
                      ></p>
                    </div>
                    <div v-else class="center_block checkbox_parent">
                      <p class="checkbox_block_select"></p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <th colspan="5">Всего: {{ state.allKolvo }}</th>
                </tr>
                <tr>
                  <th colspan="5">Заказы склада</th>
                </tr>
                <tr
                  v-for="item of state.sclad_arr"
                  :key="item.id"
                  class="td-row"
                  @click="openScladShipments(item)"
                >
                  <td class="center">№{{ item?.working?.number_order }}</td>
                  <td class="center">
                    {{ dateToFormat(item?.working?.date_shipments) }}
                  </td>
                  <td class="center">{{ 'Склад' }}</td>
                  <td class="center">
                    {{ item.count_shipments - item.count_create }}
                  </td>
                </tr>
                <tr>
                  <th colspan="5">Всего: {{ state.allKolvoLeftToDo }}</th>
                </tr>
              </table>
            </div>
          </div>
          <div class="main_img_container">
            <img
              v-if="state.ava_path"
              :src="state.ava_path"
              alt="Изображение"
            />
            <img
              v-else
              src="@/assets/img/not_fount_img.jpg"
              alt="Изображение отсутствует"
            />
          </div>
        </div>

        <div v-if="!state.miniLoader">
          <h3>
            Комплектация
            {{
              state.ass?.type_izd === AssembleFilterTypeIzd.cbed
                ? 'Сборочной единицы'
                : 'Изделия'
            }}
          </h3>
          <h3>Сборки</h3>
          <div class="table-scroll">
            <table>
              <tr class="th_black">
                <th rowspan="2">№</th>
                <th rowspan="2">Изображение</th>
                <th rowspan="2">Обозначение</th>
                <th rowspan="2" style="width: 200px">Наименование</th>
                <th rowspan="2">Кол-во на ед.</th>
                <th rowspan="2" class="tooltip">
                  Потребность
                  <p class="tooltiptext">
                    Потребность для текущей комплектации
                  </p>
                </th>
                <th rowspan="2">Дефицит по комплектации</th>
                <th rowspan="2">Общая потребность на склад</th>
                <th rowspan="2">Общий дефицит</th>
                <th colspan="4">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="4">Сборка</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>В наборах</th>
                <th>Место</th>
                <th>Заказано</th>
                <th>Операции</th>
                <th>Готовность в %</th>
                <th>Заказы</th>
              </tr>
              <tr v-for="(cbed, inx) of state.cbed" :key="cbed" class="td-row">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center img_preload">
                  <img
                    class="img_preload"
                    v-if="cbed.ava_path"
                    :src="cbed.ava_path"
                    alt="Изображение"
                  />
                  <img
                    class="img_preload"
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                    alt="Изображение отсутствует"
                  />
                </td>
                <td
                  class="center"
                  @dblclick="openCbed(cbed, 'waybill')"
                  @click="openCbed(cbed)"
                  npo-copy
                  npo-copy-content
                >
                  {{ cbed.designation }}
                </td>
                <td
                  class="center"
                  @dblclick="openCbed(cbed, 'waybill')"
                  @click="openCbed(cbed)"
                  npo-copy
                  npo-copy-content
                >
                  {{ cbed.name }}
                </td>
                <td class="center">{{ cbed.kolForIzd }}</td>
                <td class="center">{{ cbed.kolForIzd * state.me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{
                    returnDeficit(
                      cbed.kolForIzd * state.me_kolvo,
                      cbed.quantity
                    )
                  }}
                </td>
                <!-- Дефицит по комплектации -->
                <td
                  class="center"
                  @click="
                    openNeedsShipmentsToSclad(cbed, AssembleFilterTypeIzd.cbed)
                  "
                >
                  <a class="href">{{ cbed.deficit_by_sclad }}</a>
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">
                  {{ cbed.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td class="center">
                  {{ moreMinusNum(cbed.quantity - cbed.in_kit) }}
                </td>
                <!-- Свободное кол-во -->
                <td class="center">{{ cbed.quantity }}</td>
                <!-- Кол-во -->
                <td class="center">{{ cbed.in_kit }}</td>
                <!-- В наборах -->
                <td class="center">-</td>
                <!-- Место -->
                <td
                  :class="
                    getStatus(
                      cbed.production_ordered,
                      cbed.deficit_by_sclad,
                      cbed.quantity
                    )
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    getStatus(
                      cbed.production_ordered,
                      cbed.deficit_by_sclad,
                      cbed.quantity
                    )
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <!-- Статус -->
                <td class="center">{{ cbed.production_ordered }}</td>
                <!-- Заказано -->
                <td class="center" id="operation">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openOperationPathAssembly(cbed)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Операции -->
                <td
                  v-if="
                    getOneWorks(cbed.assemble)?.status !== 'Проведено' &&
                    getOneWorks(cbed.assemble)?.kolvo_shipments -
                      state.me_kolvo <
                      -1
                  "
                  :class="
                    returnStatusHandle(
                      getOneWorks(cbed.assemble)?.status,
                      precentWorks(getOneWorks(cbed.assemble))
                    ) + ' tooltip center'
                  "
                >
                  <span>{{ precentWorks(getOneWorks(cbed.assemble)) }}</span>
                  <span class="tooltiptext">{{
                    getOneWorks(cbed.assemble)?.status
                  }}</span>
                </td>
                <td
                  v-else
                  :class="
                    returnStatusHandle(getOneWorks(cbed.assemble)?.status) +
                    ' tooltip center'
                  "
                >
                  <span class="tooltiptext">{{
                    getOneWorks(cbed.assemble)?.status
                  }}</span>
                  <unicon name="check" fill="black" />
                </td>
                <!-- Готовность -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="returnShipmentsDateModal(cbed)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Заказы -->
                <td class="center" id="doc">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDocuments(cbed)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Документы -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(cbed.description)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </table>

            <h3>Детали</h3>

            <table>
              <tr class="th_black">
                <th rowspan="2">№</th>
                <th rowspan="2">Изображение</th>
                <th rowspan="2">Обозначение</th>
                <th rowspan="2" style="width: 200px">Наименование</th>
                <th rowspan="2">Кол-во на ед.</th>

                <th
                  rowspan="2"
                  class="th_showZagParam"
                  @click="state.showZagParam = !state.showZagParam"
                >
                  <p v-if="state.showZagParam">Параметры Заготовки</p>
                  <p v-else class="showZagParam tooltip">
                    <span class="tooltiptext"
                      >Показать параметры Заготовки</span
                    >
                  </p>
                </th>
                <th rowspan="2">Материал</th>

                <th rowspan="2">Потребность</th>
                <th rowspan="2">Дефицит по комплектации</th>
                <th rowspan="2">Общая потребность на склад</th>
                <th rowspan="2">Общий дефицит</th>
                <th colspan="4">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. деталей)</th>
                <th colspan="4">Металлообработка</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>В наборах</th>
                <th>Место</th>
                <th>Заказано</th>
                <th>Операции</th>
                <th>Готовность в %</th>
                <th>Заказы</th>
              </tr>
              <tr v-for="(det, inx) of state.detal" :key="det" class="td-row">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center img_preload">
                  <img
                    class="img_preload"
                    v-if="det.ava_path"
                    :src="det.ava_path"
                    alt="Изображение"
                  />
                  <img
                    class="img_preload"
                    v-else
                    src="@/assets/img/not_fount_img.jpg"
                    alt="Изображение отсутствует"
                  />
                </td>
                <td
                  class="center"
                  @click="openDetal(det)"
                  npo-copy
                  npo-copy-content
                >
                  {{ det.designation }}
                </td>
                <td
                  class="center"
                  @click="openDetal(det)"
                  npo-copy
                  npo-copy-content
                >
                  {{ det.name }}
                </td>
                <td class="center">{{ det.kolForIzd }}</td>
                <!-- Кол-во на ед. -->
                <td class="center" v-if="state.showZagParam">
                  <TableZag
                    :characteristics="det?.workpiece_characterization"
                  />
                </td>
                <td v-else></td>
                <!-- Параметры Заготовки -->
                <td class="center">
                  {{ det.material || 'Нет заготовки' }}
                </td>
                <!-- Материал -->
                <td class="center">{{ det.kolForIzd * state.me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{
                    returnDeficit(det.kolForIzd * state.me_kolvo, det.quantity)
                  }}
                </td>
                <!-- Дефицит = Кол-во - потребность -->
                <td
                  class="center"
                  @click="openNeedsShipmentsToSclad(det, 'detal')"
                >
                  <a class="href">{{ det.deficit_by_sclad }}</a>
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">
                  {{ det.deficit }}
                </td>
                <!-- Дефицит = Кол-во - потребность -->
                <td class="center">
                  {{ moreMinusNum(det.quantity - det.in_kit) }}
                </td>
                <!-- Свободное кол-во -->
                <td class="center">{{ det.quantity }}</td>
                <td class="center">{{ det.in_kit }}</td>
                <!-- В наборах -->
                <td class="center">{{ '-' }}</td>
                <!-- Место -->
                <td
                  :class="
                    getStatus(
                      det.production_ordered,
                      det.deficit_by_sclad,
                      det.quantity
                    )
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    getStatus(
                      det.production_ordered,
                      det.deficit_by_sclad,
                      det.quantity
                    )
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <!-- Статус со склада -->
                <td class="center">{{ det.production_ordered }}</td>
                <!-- Заказано -->
                <td class="center" id="operation">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openOperationPathMetall(det)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Операции -->
                <td
                  v-if="
                    getOneWorks(det.metaloworking)?.status !== 'Проведено' &&
                    getOneWorks(det.metaloworking)?.kolvo_shipments -
                      state.me_kolvo <
                      -1
                  "
                  :class="
                    returnStatusHandle(
                      getOneWorks(det.metaloworking)?.status,
                      precentWorks(getOneWorks(det.metaloworking))
                    ) + ' tooltip center'
                  "
                >
                  <span>{{
                    precentWorks(getOneWorks(det.metaloworking))
                  }}</span>
                  <span class="tooltiptext">{{
                    getOneWorks(det.metaloworking)?.status
                  }}</span>
                </td>
                <td
                  v-else
                  :class="
                    returnStatusHandle(getOneWorks(det.metaloworking)?.status) +
                    ' tooltip center'
                  "
                >
                  <span class="tooltiptext">{{
                    getOneWorks(det.metaloworking)?.status
                  }}</span>
                  <unicon name="check" fill="black" />
                </td>
                <!-- Готовность -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="returnShipmentsDateModal(det, EntityTypes.detal)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Заказы -->
                <td class="center" id="doc">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDocuments(det)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Документы -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(det.description)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </table>

            <h3>Покупные детали</h3>

            <table>
              <tr class="th_black">
                <th rowspan="2">№</th>
                <th rowspan="2" style="width: 200px">Наименование</th>
                <th rowspan="2">Кол-во на ед.</th>
                <th rowspan="2">Потребность</th>
                <th rowspan="2">Дефицит по комплектации</th>
                <th rowspan="2">Общая потребность на склад</th>
                <th rowspan="2">Общий дефицит</th>
                <th colspan="2">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="3">Заказано у поставщиков</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Кол-во</th>
                <th>Место</th>
                <th>Заказано кол-во</th>
                <th>Дата планируемого прихода</th>
                <th>Заказы поставщика</th>
              </tr>
              <tr v-for="(mat, inx) of state.materialPok" :key="mat">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center" npo-copy npo-copy-content>{{ mat.name }}</td>
                <td class="center">{{ mat.kolForIzd }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ mat.kolForIzd * state.me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{
                    returnDeficit(mat.kolForIzd * state.me_kolvo, mat.quantity)
                  }}
                </td>
                <!-- Дефицит по комплектации -->
                <td class="center">{{ mat.shipments_kolvo }}</td>
                <!-- Общая  потребность на склад -->
                <td class="center">
                  {{ mat.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td class="center">{{ mat.quantity }}</td>
                <!-- Кол-во -->

                <td class="center">{{ '-' }}</td>
                <td
                  :class="
                    mat.deliveries_kolvo &&
                    morePlusNums(
                      mat.quantity - mat.kolForIzd * state.me_kolvo
                    ) > 0
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    mat.deliveries_kolvo &&
                    morePlusNums(
                      mat.quantity - mat.kolForIzd * state.me_kolvo
                    ) > 0
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <!-- Статус -->
                <td class="center">{{ mat.deliveries_kolvo }}</td>
                <!-- Заказано у поставщиков -->
                <td class="center">{{ '-' }}</td>
                <td class="center">{{ '' }}</td>
                <td class="center" id="doc">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDocuments(mat)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Документы -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(mat?.description)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </table>

            <h3>Материалы</h3>
            <table>
              <tr class="th_black">
                <th rowspan="2">№</th>
                <th rowspan="2" style="width: 200px">Наименование</th>
                <th rowspan="2">Кол-во на ед.</th>
                <th rowspan="2">Потребность</th>
                <th rowspan="2">Дефицит по комплектации</th>
                <th rowspan="2">Общая потребность на склад</th>
                <th rowspan="2">Общий дефицит</th>
                <th colspan="2">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="3">Заказано у поставщиков</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Кол-во</th>
                <th>Место</th>
                <th>Заказано кол-во</th>
                <th>Дата планируемого прихода</th>
                <th>Заказы поставщика</th>
              </tr>
              <tr v-for="(mat, inx) of state.material" :key="mat">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center" npo-copy npo-copy-content>{{ mat.name }}</td>
                <td class="center">{{ mat.kolForIzd }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ mat.kolForIzd * state.me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">
                  {{ morePlusNums(mat.quantity - mat.shipments_kolvo) }}
                </td>
                <!-- Дефицит по комплектации -->
                <td class="center">{{ mat.shipments_kolvo }}</td>
                <!-- Общая потребность на склад -->
                <td class="center">
                  {{ mat.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td class="center">{{ mat.quantity }}</td>
                <!-- Кол-во -->

                <td class="center">{{ '-' }}</td>
                <td
                  :class="
                    mat.deliveries_kolvo &&
                    morePlusNums(
                      mat.quantity - mat.kolForIzd * state.me_kolvo
                    ) > 0
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    mat.deliveries_kolvo &&
                    morePlusNums(
                      mat.quantity - mat.kolForIzd * state.me_kolvo
                    ) > 0
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <td class="center">{{ mat.deliveries_kolvo }}</td>
                <td class="center">{{ '-' }}</td>
                <td class="center">{{ '' }}</td>
                <td class="center" id="doc">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDocuments(mat)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Документы -->
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(mat?.description)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </table>
          </div>
        </div>

        <MiniLoader v-else />

        <div class="container__out-btn-control">
          <div
            id="btnelement"
            class="btn-control out-btn-control wh_70p"
            v-if="props.type_open != 'see'"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отменить
            </button>
            <button class="btn-status btn-black" @click="printInit()">
              Вывести на печать
            </button>
            <button
              v-if="state.hasAcess"
              class="btn-status btn-black"
              @click="createWaybill"
            >
              Создать приход
            </button>
            <div v-if="state.hasAcess">
              <button
                class="btn-status btn-black"
                @click="createComplectKit()"
                v-if="state.is_can_completations"
              >
                Скомплектовать в набор
              </button>
              <p
                v-else
                style="
                  color: red;
                  font-weight: bold;
                  font-size: 14px;
                  width: 350px;
                "
              >
                Вы не можете скомплектовать набор из-за недостатка комплектующих
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalOperationPathMetaloworking
      @unmount="unmount_operation_path_metal"
      :metaloworkingId="state.metal_props.id"
      v-if="state.metal_props"
      :key="state.keyOperationPathMetall"
    />

    <ModalOperationPath
      @unmount="unmount_operation_path"
      :assembleId="state.assembly_props.id"
      v-if="state.assembly_props"
      :key="state.keyOperationPathAssembly"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalDescription
      v-if="state.description"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />

    <ModalDetal
      v-if="state.parametrs_detal"
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
    />
    <ModalCbed
      v-if="state.parametrs_cbed"
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
    />
    <ModalShipments
      :key="state.key_modal_shipments"
      v-if="state.shipments_id"
      :id_shipments="state.shipments_id"
    />
    <ModalWorker
      :select_worker_id="state.select_worker_id"
      v-if="state.select_worker_id"
      :key="state.key_worker"
    />
    <ModalAddWaybill
      v-if="state.selected_assembly?.id"
      :key="state.keyAddWaybill"
      :type_open="props.type_open"
      :assemblyId="state.selected_assembly?.id"
    />
    <ModalComing
      :key="state.key_coming"
      v-if="state.key_coming"
      :parametrs="state.parametrs"
      @unmount="unmount_waybill"
      :serch_in_array_detals="state.detal"
      :serch_in_array_cbeds="state.cbed"
      :serch_in_array_materials="state.material"
    />
    <ModalNeedShipmentsToSclad
      :id="state.select_izd?.id"
      :key="state.modal_need_ship_key"
      :type="state.type_select_izd"
      v-if="state.modal_need_ship_key && state.select_izd"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Комплектация сборок на план
 * [DiscoveryConditions]:
 * Кликнул на "картинку с изделием СБ"
 */

import print from 'print-js';
import { dataFormat } from '@/utils/';
import { showMessage } from '@/utils/';
import { isArray, random } from 'lodash';
import { lessPlusNum } from '@/utils/methods';
import { moreMinusNum } from '@/utils/methods';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalWorker from '@/components/Sclad/ModalWorker';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import { returnShipmentsDate, returnStatus } from '@/utils/operation';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import { computed, onMounted, reactive, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useBuyerStore } from '@/stores/buyer';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useScladStore } from '@/stores/sclad';
import { useAssembleStore } from '@/stores/assemble';
import { useProductStore } from '@/stores/product';
import { useWorkingStore } from '@/stores/working';
import { dateToFormat } from '@/utils';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IModalAddWaybillProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { AssembleFilterTypeIzd } from '@/views/Assembly/interface/assembly';
import { EntityTypes } from '@/utils/enums/common';

const workingsStore = useWorkingStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const buyerStore = useBuyerStore();
const authStore = useAuthStore();
const scladStore = useScladStore();
const assembleStore = useAssembleStore();
const metalWorkingStore = useMetalworkingStore();

const props = withDefaults(defineProps<IModalAddWaybillProps>(), {
  type_open: 'see'
});
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  ass: null,
  izdels: null,

  sclad_arr: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,

  detal: [],
  cbed: [],
  materialPok: [],
  material: [],
  loader: true,

  metal_props: null,
  assembly_props: null,
  keyOperationPathMetall: random(1, 999),
  keyOperationPathAssembly: random(1, 999),

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  keyWhenModalGenerateFileOpen: random(1, 999),
  itemFiles: [],

  description: null,
  descriptionKey: random(1, 999),

  me_kolvo: 0,

  miniLoader: false,

  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),

  ava: null,

  key_modal_shipments: random(1, 999),
  shipments_id: null,

  select_worker_id: null,
  key_worker: random(1, 999),

  is_all_kompillet: false,
  kit_collection: 0,

  keyAddWaybill: null,
  type_open_waybill: 'open',
  selected_assembly: null,
  is_can_completations: true,

  key_coming: null,
  modal_need_ship_key: 0,
  select_izd: null,
  type_select_izd: 'detal',
  parametrs: null,
  has_shipments_ids: [],
  tr_shipments: null,
  shipments_arr: [],
  ava_path: '',
  setToScladKits: false,

  showZagParam: false,
  allBuyer: computed(() => buyerStore.allBuyer),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  )
});
const { sortedShipmentsAndWorkings, counAllKolvoIzd, returnCountIzd } =
  useShipmentsForIzd(state);

watch(
  () => state.me_kolvo,
  num => {
    if (num > state.ass.kolvo_shipments - state.kit_collection) {
      if (state.me_kolvo > 0) state.me_kolvo--;
      return showMessage(
        '',
        'Скомплектованных наборов не может быть больше заказанных',
        'w'
      );
    }
    state.is_all_kompillet = true;

    setTimeout(() => {
      state.miniLoader = true;
      watchCountsForComplit();
      setTimeout(() => (state.miniLoader = false), 1000);
    }, 1000);
  }
);

const unmount_operation_path_metal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};
const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmount_waybill = data => {
  if (!data) return;
  const { selected_works, selected_products, type_coming } = data;
  if (!selected_works || !selected_products || !type_coming) return;
  // type_coming = 'Постащики' | 'Сборка' | 'Металлообработка'
  if (type_coming == 'Сборка' || type_coming == 'Металлообработка') {
    for (const item of selected_works) {
      const { kol, designation, id } = item;
      for (const obj of [...state.cbed, ...state.detal]) {
        if (obj.designation != designation && obj.id != id) continue;

        if (type_coming == 'Сборка') {
          obj.quantity += Number(kol);
          getOneWorks(obj.assemble).kolvo_create += Number(kol);
        }
        if (type_coming == 'Металлообработка') {
          obj.quantity += Number(kol);
          getOneWorks(obj.metaloworking).kolvo_create += Number(kol);
        }

        obj.deficit = lessPlusNum(obj.deficit + Number(kol));
      }
    }
  }
};

const openNeedsShipmentsToSclad = (izd, type) => {
  state.select_izd = izd;
  if (!state.select_izd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.modal_need_ship_key = random(1, 999);
  state.type_select_izd = type;
};

const getStatus = (workings, deficit_by_sclad, kolvo) => {
  return workings + kolvo >= deficit_by_sclad;
};

const dataReturn = () => {
  return dataFormat();
};

const returnDeficit = (needs, kolvo) => {
  return -moreMinusNum(needs - kolvo);
};

const returnFirstDate = (shipments, znach_return = 1) => {
  return returnShipmentsDate(shipments, znach_return);
};

const getOneWorks = working => {
  const work = working && working.length ? working[0] : null;
  return work;
};

const falseStatus = () => {
  state.is_all_kompillet = false;
  return 'Не заказано';
};

const openOperationPathAssembly = cbed => {
  const ass = getOneWorks(cbed.assemble);
  if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
  if (ass?.cbed?.techProcesses) ass.tech_process = ass.cbed.techProcesses;

  if (!ass?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.assembly_props = ass;
  state.keyOperationPathAssembly = random(1, 999);
};

const trueStatus = () => {
  return 'Заказано';
};

const openOperationPathMetall = detal => {
  const metal = getOneWorks(detal.metaloworking);
  if (!metal) return showMessage('', 'Деталь не отправлена на сборку', 'i');

  if (metal?.detal?.techProcesses)
    metal.tech_process = metal.detal.techProcesses;

  if (!metal?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.metal_props = metal;
  state.keyOperationPathMetall = random(1, 999);
};

const morePlusNums = nums => {
  return lessPlusNum(nums);
};

const precentWorks = work => {
  if (!work) return 0 + '%';
  return work.precentCreated + '%';
};

const returnStatusHandle = (status, precent = '0') => {
  return returnStatus(status, precent);
};

const returnShipmentsDateModal = (izd, type = EntityTypes.cbed) => {
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const openDocuments = work => {
  if (!work) return showMessage('', 'Документов нет', 'w');

  if (work.documents && work.documents.length) {
    state.keyWhenModalGenerateFileOpen = random(1, 999);
    state.itemFiles = work.documents;
  } else showMessage('', 'Документов нет', 'w');
};

const openDescription = (desc = 'нет описания') => {
  state.description = desc ? desc : 'Нет описания';
  state.descriptionKey = random(1, 999);
};

const printInit = () => {
  const id_table = 'tablebody' + state.ass?.id;
  print({
    printable: id_table,
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация сборки',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement']
  } as any);
};

const createComplectKit = async () => {
  if (!state.has_shipments_ids.length && !state.setToScladKits)
    return showMessage('', 'Выберите заказ', 'w');

  state.loader = true;
  const res = await assembleStore.fetchCreateAssembleKit({
    kolvo_collected: state.me_kolvo,
    assemble_id: state.ass.id,
    shipments_ids: state.has_shipments_ids
  });
  state.loader = false;

  if (res) showMessage('', 'Собрано!', 's');
  else showMessage('', 'Произошла ошибка', 'e');

  return destroyModalF();
};

const openDetal = det => {
  if (!det?.id) return false;

  state.parametrs_detal = det.id;
  state.detalModalKey = random(1, 999);
};

/**
 *  type_open = 'information' | 'waybill'
 */
const openCbed = (cbed, type_open = 'information') => {
  if (!cbed?.id) return false;

  if (type_open == 'information') {
    state.parametrs_cbed = cbed.id;
    state.cbedModalKey = random(1, 999);
  } else if (cbed?.assemble.length) {
    state.selected_assembly = cbed.assemble[0];
    state.selected_assembly.cbed = cbed;
    state.selected_assembly.type_izd = AssembleFilterTypeIzd.cbed;

    state.keyAddWaybill = random(1, 999);
  } else return showMessage('', 'Сборка не отправлена в производство', 'w');
};

const slicePathName = str => {
  if (!str) return '';
  return PATH_TO_FILE_CDN + str;
};

const getBuyer = buyerId => {
  for (const item of state.allBuyer) {
    if (item.id === buyerId) return item?.name;
  }
};

const openShipments = _id => {
  state.key_modal_shipments = random(1, 999);
  state.shipments_id = _id;
};

const openScladShipments = work => {
  if (work?.id) return false;
  state.select_worker_id = work.id;
  state.key_worker = random(1, 999);
};

const watchCountsForComplit = () => {
  state.is_can_completations = true;

  for (const item of state.detal.concat(state.cbed)) {
    if (!item) continue;

    const { in_kit, kolForIzd } = item;
    const kolvo = item?.quantity ? item.quantity : item?.quantity || 0;
    const needs = kolForIzd * state.me_kolvo;

    if (needs > kolvo - in_kit) state.is_can_completations = false;
  }

  for (const item of state.material.concat(state.materialPok)) {
    if (!item) continue;
    // Берем кол-во на складе вычитаем в наборах и получаем кол-во которого не хватает

    const { kolForIzd, material_kolvo, in_kit } = item;
    const needs = kolForIzd * state.me_kolvo;

    // Если по потребности больше чем кол-ва = значит скомплектовать не можем.
    if (needs > material_kolvo - in_kit) state.is_can_completations = false;
  }
};

const createWaybill = () => {
  state.key_coming = random(1, 999);
};

const addShipments = (item, e) => {
  e.classList.toggle('checkbox_block_select');

  if (item === null) {
    state.setToScladKits = true;
    state.has_shipments_ids = [];
    const checkboxedHTML = document.querySelectorAll(
      '.checkbox_block_shipments'
    );
    checkboxedHTML.forEach(el => el.classList.remove('checkbox_block_select'));
    return;
  }

  state.setToScladKits = false;

  if (state.has_shipments_ids.includes(item?.id)) {
    state.has_shipments_ids = state.has_shipments_ids.filter(
      el => el != item.id
    );

    return;
  }
  state.has_shipments_ids.push(item.id);
};

const hasShipments = item => {
  const { assembly_kits } = state.ass;
  if (!assembly_kits) return false;

  for (const ak of assembly_kits) {
    const { shipments } = ak;
    if (!shipments) continue;
    for (const sh of shipments) {
      if (sh.id == item.id) return false;
    }
  }

  return true;
};

const initFetch = async () => {
  if (!props.type_open || !props.assemblyId) {
    showMessage('', 'Произошла проблема при передачи данных', 'i');
    return destroyModalF();
  }

  state.loader = true;
  const assembly = await assembleStore.fetchAssembleById(props.assemblyId);
  state.loader = false;

  if (!assembly) {
    showMessage('', 'Не удалось получить сборку', 'i');
    return destroyModalF();
  }

  state.ass = assembly;

  state.loader = true;
  const ass = await scladStore.fetchComplitAssembly({
    id: state.ass.cbed.id,
    type_izd: state.ass.type_izd
  });
  state.loader = false;
  if (!ass) {
    showMessage('', 'Сборка не запущена на производство', 'i');
    return destroyModalF();
  }
  state.loader = true;
  const { shipments } =
    state.ass.type_izd === AssembleFilterTypeIzd.cbed
      ? await cbedStore.getOneCbEdField({
          fields: 'shipments',
          id: state.ass.cbed.id
        })
      : await productStore.fetchIncludesProduct({
          includes: ['shipments'],
          id: state.ass.cbed.id
        });
  state.loader = false;

  state.ass.shipments;
  if (shipments) {
    try {
      for (const item of shipments) {
        if (state.ass.type_izd === AssembleFilterTypeIzd.cbed)
          item.kol = returnCountIzd(
            item,
            state.ass.cbed,
            AssembleFilterTypeIzd.cbed
          );

        state.shipments_arr.push(item);
      }
    } catch (err) {
      console.error(err);
    }
  }

  state.cbed = [];
  state.detal = [];
  for (const item of ass.cbed) {
    const ava = await cbedStore.fetchCbedAva(item.id);
    if (ava) item.ava_path = slicePathName(ava?.path);
    state.cbed.push(item);
  }
  for (const item of ass.detal) {
    const ava = await detalStore.fetchDetalAva(item.id);
    if (ava) item.ava_path = slicePathName(ava?.path);
    item.material = item?.metaloworking[0]?.detal?.mat_za_obj?.name || null;
    state.detal.push(item);
  }

  state.materialPok = ass.materialPok;
  state.material = ass.material;

  state.loader = true;
  await workingsStore.fetchAllWorkings();

  const ava =
    state.ass.type_izd === AssembleFilterTypeIzd.cbed
      ? await cbedStore.fetchCbedAva(state.ass.cbed.id)
      : await productStore.fetchProductAva(state.ass.cbed.id);
  state.loader = false;

  if (ava) state.ava_path = slicePathName(ava?.path);

  // Нужно получить все сборки которые только есть у объекта.
  state.loader = true;
  const wokring = await workingsStore.fetchWorkingByObject({
    id_object: state.ass.cbed_id,
    type_object: state.ass.type_izd
  });
  state.loader = false;

  const izd = { izd: state.ass.cbed, type: state.ass.type_izd };
  counAllKolvoIzd(izd);
  sortedShipmentsAndWorkings(izd, wokring);

  await buyerStore.fetchAllBuyers(true);

  state.loader = true;
  const complitKits = await assembleStore.fetchAssembleKitByAssId(state.ass.id);
  state.loader = false;

  state.me_kolvo = moreMinusNum(
    state.ass.kolvo_shipments - state.ass.kolvo_create
  );
  if (complitKits && isArray(complitKits)) {
    for (const item of complitKits) {
      if (item.ban) continue;
      state.kit_collection += item.kolvo_collected;
    }

    state.me_kolvo = moreMinusNum(state.me_kolvo - state.kit_collection);
  }

  watchCountsForComplit();
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
#btnelement {
  align-items: center;
}
.fix_height {
  height: fit-content;
}
.header_waybill {
  display: flex;
}
.header_waybill > div {
  height: fit-content;
}
.header_waybill img {
  max-width: 100%;
  max-height: 100%;
}
.header_waybill > div:last-child {
  width: 30%;
  max-height: 600px;
  display: flex;
  justify-content: center;
  margin-left: 20px;
}
.header_waybill > div:first-child {
  width: 60%;
}
.img_preload {
  width: 120px;
  height: 120px;
}
th {
  font-size: 14px;
}
.out-btn-control {
  margin-top: 100px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 90vw;
}
.left-block-modal {
  width: 10vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 90vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 10vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 10vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 90vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
