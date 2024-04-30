<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" v-if="ass" :id="`tablebody${ass.id}`">
        <h3>
          Накладная на комплектацию
          {{ ass?.type_izd === 'cbed' ? 'Сборки' : 'Изделия' }} № от
          {{ dataReturn() }}
        </h3>

        <div class="header_waybill">
          <div>
            <h3>
              Информация по
              {{ ass?.type_izd === 'cbed' ? 'Сборочной единице' : 'Изделию' }}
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
                  <tr v-if="ass">
                    <td class="center" npo-copy npo-copy-content>
                      {{ ass?.cbed?.articl }}
                    </td>
                    <!-- Обозначение сборки -->
                    <td class="center" npo-copy npo-copy-content>
                      {{ ass?.cbed?.name }}
                    </td>
                    <!-- Наименование сборки -->
                    <td class="center">
                      {{
                        returnFirstDate(ass?.cbed?.shipments) == '-'
                          ? returnFirstDate(ass?.workings)
                          : returnFirstDate(ass?.cbed?.shipments)
                      }}
                    </td>
                    <!-- Дата отгрузки -->
                    <td class="center">
                      {{ allKolvoLeftToDo }}
                    </td>
                    <!-- Необходимое кол-во -->
                    <td class="center" v-if="kit_collection">
                      <router-link
                        :to="{ path: `/complect_kit/${ass.id}` }"
                        target="_blank"
                      >
                        <span class="href">{{ kit_collection }}</span>
                      </router-link>
                    </td>
                    <td class="center" v-else>{{ kit_collection }}</td>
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
                        v-model="me_kolvo"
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
                <tr v-for="item of shipments_arr" :key="item.id" class="td-row">
                  <td class="center" @click="openShipments(item.id)">
                    {{ item.number_order }}
                  </td>
                  <td class="center" @click="openShipments(item.id)">
                    {{ item.date_order }}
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
                              e.target.closest('.checkbox_block')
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
                      v-if="!setToScladKits"
                      class="center_block checkbox_parent"
                      style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    >
                      <p
                        class="checkbox_block"
                        @click="
                          e =>
                            addShipments(
                              null,
                              e.target.closest('.checkbox_block')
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
                  <th colspan="5">Всего: {{ allKolvo }}</th>
                </tr>
                <tr>
                  <th colspan="5">Заказы склада</th>
                </tr>
                <tr
                  v-for="item of sclad_arr"
                  :key="item.id"
                  class="td-row"
                  @click="openScladShipments(item)"
                >
                  <td class="center">№{{ item?.working?.number_order }}</td>
                  <td class="center">{{ item?.working?.date_shipments }}</td>
                  <td class="center">{{ 'Склад' }}</td>
                  <td class="center">
                    {{ item.count_shipments - item.count_create }}
                  </td>
                </tr>
                <tr>
                  <th colspan="5">Всего: {{ this.allKolvoLeftToDo }}</th>
                </tr>
              </table>
            </div>
          </div>
          <div class="main_img_container">
            <img v-if="this.ava_path" :src="this.ava_path" alt="Изображение" />
            <img
              v-else
              src="@/assets/img/not_fount_img.jpg"
              alt="Изображение отсутствует"
            />
          </div>
        </div>

        <div v-if="!miniLoader">
          <h3>
            Комплектация
            {{ ass?.type_izd === 'cbed' ? 'Сборочной единицы' : 'Изделия' }}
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
                <th rowspan="2">Общая потребность на склад</th>
                <th colspan="5">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="4">Сборка</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>Дефицит</th>
                <th>В наборах</th>
                <th>Место</th>
                <th>Заказано</th>
                <th>Операции</th>
                <th>Готовность в %</th>
                <th>Заказы</th>
              </tr>
              <tr v-for="(cbed, inx) of cbed" :key="cbed" class="td-row">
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
                  {{ cbed.articl }}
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
                <td class="center">{{ cbed.kolForIzd * me_kolvo }}</td>
                <!-- Потребность -->
                <td
                  class="center"
                  @click="openNeedsShipmentsToSclad(cbed, 'cbed')"
                >
                  <a class="href">{{ cbed.deficit_by_sclad }}</a>
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">
                  {{ moreMinusNum(cbed.cbed_kolvo - cbed.in_kit) }}
                </td>
                <!-- Свободное кол-во -->
                <td class="center">{{ cbed.cbed_kolvo }}</td>
                <!-- Кол-во -->
                <td class="center">
                  {{
                    returnDeficit(cbed.kolForIzd * me_kolvo, cbed.cbed_kolvo)
                  }}
                </td>
                <!-- Дефицит -->
                <td class="center">{{ cbed.in_kit }}</td>
                <!-- В наборах -->
                <td class="center">-</td>
                <!-- Место -->
                <td
                  :class="
                    getStatus(
                      cbed.assemble_kolvo,
                      cbed.deficit_by_sclad,
                      cbed.cbed_kolvo
                    )
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    getStatus(
                      cbed.assemble_kolvo,
                      cbed.deficit_by_sclad,
                      cbed.cbed_kolvo
                    )
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <!-- Статус -->
                <td class="center">{{ cbed.assemble_kolvo }}</td>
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
                    getOneWorks(cbed.assemble)?.kolvo_shipments - me_kolvo < -1
                  "
                  :class="
                    returnStatus(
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
                    returnStatus(getOneWorks(cbed.assemble)?.status) +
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
                  @click="showZagParam = !showZagParam"
                >
                  <p v-if="showZagParam">Параметры Заготовки</p>
                  <p v-else class="showZagParam tooltip">
                    <span class="tooltiptext"
                      >Показать параметры Заготовки</span
                    >
                  </p>
                </th>
                <th rowspan="2">Материал</th>

                <th rowspan="2">Потребность</th>
                <th rowspan="2">Общая потребность на склад</th>
                <th colspan="5">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. деталей)</th>
                <th colspan="4">Металлообработка</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>Дефицит</th>
                <th>В наборах</th>
                <th>Место</th>
                <th>Заказано</th>
                <th>Операции</th>
                <th>Готовность в %</th>
                <th>Заказы</th>
              </tr>
              <tr v-for="(det, inx) of detal" :key="det" class="td-row">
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
                  {{ det.articl }}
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
                <td class="center" v-if="showZagParam">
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
                <td class="center">{{ det.kolForIzd * me_kolvo }}</td>
                <!-- Потребность -->
                <td
                  class="center"
                  @click="openNeedsShipmentsToSclad(det, 'detal')"
                >
                  <a class="href">{{ det.deficit_by_sclad }}</a>
                </td>
                <!-- Общая потребность на склад -->
                <td class="center">
                  {{ moreMinusNum(det.detal_kolvo - det.in_kit) }}
                </td>
                <!-- Свободное кол-во -->
                <td class="center">{{ det.detal_kolvo }}</td>
                <td class="center">
                  {{ returnDeficit(det.kolForIzd * me_kolvo, det.detal_kolvo) }}
                </td>
                <!-- Дефицит = Кол-во - потребность -->
                <td class="center">{{ det.in_kit }}</td>
                <!-- В наборах -->
                <td class="center">{{ '-' }}</td>
                <!-- Место -->
                <td
                  :class="
                    getStatus(
                      det.metalloworking_kolvo,
                      det.deficit_by_sclad,
                      det.detal_kolvo
                    )
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    getStatus(
                      det.metalloworking_kolvo,
                      det.deficit_by_sclad,
                      det.detal_kolvo
                    )
                      ? trueStatus()
                      : falseStatus()
                  }}
                </td>
                <!-- Статус со склада -->
                <td class="center">{{ det.metalloworking_kolvo }}</td>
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
                    getOneWorks(det.metaloworking)?.kolvo_shipments - me_kolvo <
                      -1
                  "
                  :class="
                    returnStatus(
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
                    returnStatus(getOneWorks(det.metaloworking)?.status) +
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
                    @click="returnShipmentsDateModal(det, 'detal')"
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
                <th rowspan="2">Общая потребность на склад</th>
                <th colspan="3">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="3">Заказано у поставщиков</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Кол-во</th>
                <th>Дефицит</th>
                <th>Место</th>
                <th>Заказано кол-во</th>
                <th>Дата планируемого прихода</th>
                <th>Заказы поставщика</th>
              </tr>
              <tr v-for="(mat, inx) of materialPok" :key="mat">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center" npo-copy npo-copy-content>{{ mat.name }}</td>
                <td class="center">{{ mat.kolForIzd }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ mat.kolForIzd * me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">{{ mat.shipments_kolvo }}</td>
                <!-- Общая  потребность на склад -->
                <td class="center">{{ mat.quantity }}</td>
                <!-- Кол-во -->
                <td class="center">
                  {{ returnDeficit(mat.kolForIzd * me_kolvo, mat.quantity) }}
                </td>
                <!-- Дефицит -->
                <td class="center">{{ '-' }}</td>
                <td
                  :class="
                    mat.deliveries_kolvo &&
                    morePlusNums(mat.quantity - mat.kolForIzd * me_kolvo) > 0
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    mat.deliveries_kolvo &&
                    morePlusNums(mat.quantity - mat.kolForIzd * me_kolvo) > 0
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
                <th rowspan="2">Общая потребность на склад</th>
                <th colspan="3">На складе</th>
                <th rowspan="2">Статус <br />(со склада, деф. сборок)</th>
                <th colspan="3">Заказано у поставщиков</th>
                <th rowspan="2">Документы</th>
                <th rowspan="2">Примечание</th>
              </tr>
              <tr>
                <th>Кол-во</th>
                <th>Дефицит</th>
                <th>Место</th>
                <th>Заказано кол-во</th>
                <th>Дата планируемого прихода</th>
                <th>Заказы поставщика</th>
              </tr>
              <tr v-for="(mat, inx) of material" :key="mat">
                <td class="center">{{ inx + 1 }}</td>
                <td class="center" npo-copy npo-copy-content>{{ mat.name }}</td>
                <td class="center">{{ mat.kolForIzd }}</td>
                <!-- Кол-во на ед. -->
                <td class="center">{{ mat.kolForIzd * me_kolvo }}</td>
                <!-- Потребность -->
                <td class="center">{{ mat.shipments_kolvo }}</td>
                <!-- Общая потребность на склад -->
                <td class="center">{{ mat.quantity }}</td>
                <!-- Кол-во -->
                <td class="center">
                  {{ morePlusNums(mat.quantity - mat.shipments_kolvo) }}
                </td>
                <!-- Дефицит -->
                <td class="center">{{ '-' }}</td>
                <td
                  :class="
                    mat.deliveries_kolvo &&
                    morePlusNums(mat.quantity - mat.kolForIzd * me_kolvo) > 0
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                >
                  {{
                    mat.deliveries_kolvo &&
                    morePlusNums(mat.quantity - mat.kolForIzd * me_kolvo) > 0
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
            v-if="type_open != 'see'"
          >
            <button class="btn-status" @click="destroyModalF">Отменить</button>
            <button class="btn-status btn-black" @click="printInit()">
              Вывести на печать
            </button>
            <button
              v-if="hasAcess"
              class="btn-status btn-black"
              @click="createWaybill"
            >
              Создать приход
            </button>
            <div v-if="hasAcess">
              <button
                class="btn-status btn-black"
                @click="createComplectKit()"
                v-if="is_can_completations"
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
    <Loader v-if="loader" />
    <OperationPathMetall
      :metaloworking="metal_props"
      v-if="metal_props"
      :key="keyOperationPathMetall"
    />

    <OperationPathAssembly
      :assemble="assembly_props"
      v-if="assembly_props"
      :key="keyOperationPathAssembly"
    />

    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles.length"
      :key="keyWhenModalGenerateFileOpen"
    />
    <DescriptionModal
      v-if="description"
      :key="descriptionKey"
      :parametrs="description"
    />

    <DetalModal
      v-if="parametrs_detal"
      :key="detalModalKey"
      :id="parametrs_detal"
    />
    <CbedModalInfo
      v-if="parametrs_cbed"
      :id="parametrs_cbed"
      :key="cbedModalKey"
    />
    <ShipmentsOpen
      :key="key_modal_shipments"
      v-if="shipments_id"
      :id_shipments="shipments_id"
    />
    <WorkerModal
      :select_worker_id="select_worker_id"
      v-if="select_worker_id"
      :key="key_worker"
    />
    <AddWaybill
      v-if="selected_assembly?.id"
      :key="keyAddWaybill"
      :type_open="type_open"
      :assemblyId="selected_assembly?.id"
    />
    <ComingModal
      :key="key_coming"
      v-if="key_coming"
      :parametrs="parametrs"
      @unmount="unmount_waybill"
      :serch_in_array_detals="detal"
      :serch_in_array_cbeds="cbed"
      :serch_in_array_materials="material"
    />
    <ModalNeedShipmentsToSclad
      :id="select_izd?.id"
      :key="modal_need_ship_key"
      :type="type_select_izd"
      v-if="modal_need_ship_key && select_izd"
    />
  </div>
</template>

<script>
import print from 'print-js';
import { dataFormat } from '@/js/';
import { showMessage } from '@/js/';
import { isArray, random } from 'lodash';
import MixModal from '@/mixins/mixmodal';
import { returnEzName } from '@/js/edizm';
import { lessPlusNum } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { mapActions, mapGetters } from 'vuex';
import DescriptionModal from '@/UI/DescriptionModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import WorkerModal from '@/components/Sclad/WorkerModal';
import MixShimentsForIzd from '@/mixins/shipments_for_izd';
import DetalModal from '@/components/BaseDetal/DetalModal';
import TableZag from '@/components/Metalloworking/TableZag';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import { returnShipmentsDate, returnStatus } from '@/js/operation';
import ShipmentsOpen from '@/components/IssueShipment/ShipmentsModal';
import ComingModal from '@/components/Sclad/ComingToSclad/ComingModal';
import OperationPathAssembly from '@/components/Assembly/OperationPathModal';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import OperationPathMetall from '@/components/Metalloworking/OperationPathMetaloworking';
import AddWaybill from './AddWaybill';

export default {
  props: {
    assemblyId: {
      type: Number
    },
    type_open: {
      type: String,
      default: 'see' // "see", "add"
    }
  },
  data() {
    return {
      ass: null,
      izdels: null,

      detal: [],
      cbed: [],
      materialPok: [],
      material: [],
      loader: true,

      metal_props: null,
      assembly_props: null,
      keyOperationPathMetall: random(1, 999),
      keyOperationPathAssembly: random(1, 999),

      izdForSchipment: null,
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

      has_shipments_ids: [],
      tr_shipments: null,
      shipments_arr: [],

      setToScladKits: false,

      showZagParam: false
    };
  },
  mixins: [MixModal, MixShimentsForIzd],
  watch: {
    me_kolvo: function (num) {
      if (num > this.ass.kolvo_shipments - this.kit_collection) {
        if (this.me_kolvo > 0) this.me_kolvo--;
        return showMessage(
          '',
          'Скомплектованных наборов не может быть больше заказанных',
          'w'
        );
      }
      this.is_all_kompillet = true;

      setTimeout(() => {
        this.miniLoader = true;
        this.watchCountsForComplit();
        setTimeout(() => (this.miniLoader = false), 1000);
      }, 1000);
    }
  },
  components: {
    OperationPathMetall,
    OperationPathAssembly,
    ShipmentsModal,
    OpensFile,
    DescriptionModal,
    CbedModalInfo,
    DetalModal,
    ShipmentsOpen,
    WorkerModal,
    ComingModal,
    ModalNeedShipmentsToSclad,
    TableZag
  },
  beforeCreate() {
    this.$options.components.AddWaybill = AddWaybill;
  },
  computed: {
    ...mapGetters(['allBuyer', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'sclad',
        'changeEverything',
        'completeSets',
        true
      );
    }
  },
  methods: {
    ...mapActions([
      'fetchComplitAssembly',
      'fetchAllWorkings',
      'fetchProductAva',
      'fetchCbedAva',
      'fetchDetalAva',
      'fetchAllBuyers',
      'fetchCreateAssembleKit',
      'fetchAssembleKitByAssId',
      'fetchWorkingByObject',
      'getOneCbEdField',
      'fetchIncludesProduct',
      'fetchAssembleById'
    ]),
    moreMinusNum(num) {
      return moreMinusNum(num);
    },
    openNeedsShipmentsToSclad(izd, type) {
      this.select_izd = izd;
      if (!this.select_izd?.id)
        return showMessage('', 'Деталь не выбрана', 'w');

      this.modal_need_ship_key = random(1, 999);
      this.type_select_izd = type;
    },
    getStatus(workings, deficit_by_sclad, kolvo) {
      return workings + kolvo >= deficit_by_sclad;
    },
    dataReturn() {
      return dataFormat();
    },
    returnDeficit(needs, kolvo) {
      return -moreMinusNum(needs - kolvo);
    },
    returnEzName(ez) {
      return returnEzName(ez);
    },
    returnFirstDate(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    getOneWorks(working) {
      const work = working && working.length ? working[0] : null;
      return work;
    },
    falseStatus() {
      this.is_all_kompillet = false;
      return 'Не заказано';
    },
    trueStatus() {
      return 'Заказано';
    },
    openOperationPathAssembly(cbed) {
      const ass = this.getOneWorks(cbed.assemble);
      if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
      if (ass?.cbed?.techProcesses) ass.tech_process = ass.cbed.techProcesses;

      if (!ass?.tech_process?.operations)
        return showMessage('', 'Нет операций в технологическом процессе!', 'w');

      this.assembly_props = ass;
      this.keyOperationPathAssembly = random(1, 999);
    },
    openOperationPathMetall(detal) {
      const metal = this.getOneWorks(detal.metaloworking);
      if (!metal) return showMessage('', 'Деталь не отправлена на сборку', 'i');

      if (metal?.detal?.techProcesses)
        metal.tech_process = metal.detal.techProcesses;

      if (!metal?.tech_process?.operations)
        return showMessage('', 'Нет операций в технологическом процессе!', 'w');

      this.metal_props = metal;
      this.keyOperationPathMetall = random(1, 999);
    },
    notNullWork(working) {
      const work = this.getOneWorks(working);
      if (!work) return false;
      return true;
    },
    returnCreaterWork(working) {
      const work = this.getOneWorks(working);
      if (!work) return '0 | 0 | 0 | 0 | 0';

      return `${work.kolvo_shipments} |
        ${work.kolComplitOperation} |
        ${moreMinusNum(work.kolvo_shipments - (work.kolComplitOperation || 0))} |
        ${work.kolvo_create}  |
        ${moreMinusNum(work.kolvo_shipments - work?.kolvo_create)}
        `;
    },
    morePlusNums(nums) {
      return lessPlusNum(nums);
    },
    precentWorks(work) {
      if (!work) return 0 + '%';
      return work.precentCreated + '%';
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    returnShipmentsDateModal(izd, type = 'cbed') {
      this.izdForSchipment = { izd, type };
      this.shipmentKey = random(1, 999);
    },
    openDocuments(work) {
      if (!work) return showMessage('', 'Документов нет', 'w');

      if (work.documents && work.documents.length) {
        this.keyWhenModalGenerateFileOpen = random(1, 999);
        this.itemFiles = work.documents;
      } else showMessage('', 'Документов нет', 'w');
    },
    openDescription(desc = 'нет описания') {
      this.description = desc ? desc : 'Нет описания';
      this.descriptionKey = random(1, 999);
    },
    printInit() {
      const id_table = 'tablebody' + this.ass?.id;
      print({
        printable: id_table,
        style: 'td { color: red; }',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Комплектация сборки',
        font_size: '10pt',
        maxWidth: '100%',
        ignoreElements: ['btnelement']
      });
    },
    async createComplectKit() {
      if (!this.has_shipments_ids.length && !this.setToScladKits)
        return showMessage('', 'Выберите заказ', 'w');

      this.loader = true;
      const res = await this.fetchCreateAssembleKit({
        kolvo_collected: this.me_kolvo,
        assemble_id: this.ass.id,
        shipments_ids: this.has_shipments_ids
      });
      this.loader = false;

      if (res) showMessage('', 'Собрано!', 's');
      else showMessage('', 'Произошла ошибка', 'e');

      return this.destroyModalF();
    },
    openDetal(det) {
      if (!det?.id) return false;

      this.parametrs_detal = det.id;
      this.detalModalKey = random(1, 999);
    },
    /**
     *  type_open = 'information' | 'waybill'
     */
    openCbed(cbed, type_open = 'information') {
      if (!cbed?.id) return false;

      if (type_open == 'information') {
        this.parametrs_cbed = cbed.id;
        this.cbedModalKey = random(1, 999);
      } else if (cbed?.assemble.length) {
        this.selected_assembly = cbed.assemble[0];
        this.selected_assembly.cbed = cbed;
        this.selected_assembly.type_izd = 'cbed';

        this.keyAddWaybill = random(1, 999);
      } else return showMessage('', 'Сборка не отправлена в производство', 'w');
    },
    slicePathName(str) {
      if (!str) return '';
      return PATH_TO_FILE_CDN + str;
    },
    getBuyer(buyerId) {
      for (const item of this.allBuyer) {
        if (item.id === buyerId) return item?.name;
      }
    },
    openShipments(_id) {
      this.key_modal_shipments = random(1, 999);
      this.shipments_id = _id;
    },
    openScladShipments(work) {
      if (work?.id) return false;
      this.select_worker_id = work.id;
      this.key_worker = random(1, 999);
    },
    watchCountsForComplit() {
      this.is_can_completations = true;

      for (const item of this.detal.concat(this.cbed)) {
        if (!item) continue;

        const { in_kit, kolForIzd } = item;
        const kolvo = item?.detal_kolvo
          ? item.detal_kolvo
          : item?.cbed_kolvo || 0;
        const needs = kolForIzd * this.me_kolvo;

        if (needs > kolvo - in_kit) this.is_can_completations = false;
      }

      for (const item of this.material.concat(this.materialPok)) {
        if (!item) continue;
        // Берем кол-во на складе вычитаем в наборах и получаем кол-во которого не хватает

        const { kolForIzd, material_kolvo, in_kit } = item;
        const needs = kolForIzd * this.me_kolvo;

        // Если по потребности больше чем кол-ва = значит скомплектовать не можем.
        if (needs > material_kolvo - in_kit) this.is_can_completations = false;
      }
    },
    createWaybill() {
      this.key_coming = random(1, 999);
    },
    unmount_waybill(data) {
      if (!data) return;
      const { selected_works, selected_products, type_coming } = data;
      if (!selected_works || !selected_products || !type_coming) return;
      // type_coming = 'Постащики' | 'Сборка' | 'Металлообработка'
      if (type_coming == 'Сборка' || type_coming == 'Металлообработка') {
        for (const item of selected_works) {
          const { kol, art, id } = item;
          for (const obj of [...this.cbed, ...this.detal]) {
            if (obj.articl != art && obj.id != id) continue;

            if (type_coming == 'Сборка') {
              obj.cbed_kolvo += Number(kol);
              this.getOneWorks(obj.assemble).kolvo_create += Number(kol);
            }
            if (type_coming == 'Металлообработка') {
              obj.detal_kolvo += Number(kol);
              this.getOneWorks(obj.metaloworking).kolvo_create += Number(kol);
            }

            obj.deficit = lessPlusNum(obj.deficit + Number(kol));
          }
        }
      }
    },
    addShipments(item, e) {
      e.classList.toggle('checkbox_block_select');

      if (item === null) {
        this.setToScladKits = true;
        this.has_shipments_ids = [];
        const checkboxedHTML = document.querySelectorAll(
          '.checkbox_block_shipments'
        );
        checkboxedHTML.forEach(el =>
          el.classList.remove('checkbox_block_select')
        );
        return;
      }

      this.setToScladKits = false;

      if (this.has_shipments_ids.includes(item?.id)) {
        this.has_shipments_ids = this.has_shipments_ids.filter(
          el => el != item.id
        );

        return;
      }
      this.has_shipments_ids.push(item.id);
    },
    hasShipments(item) {
      const { assembly_kits } = this.ass;
      if (!assembly_kits) return false;

      for (const ak of assembly_kits) {
        const { shipments } = ak;
        if (!shipments) continue;
        for (const sh of shipments) {
          if (sh.id == item.id) return false;
        }
      }

      return true;
    }
  },
  async mounted() {
    if (!this.type_open || !this.assemblyId) {
      showMessage('', 'Произошла проблема при передачи данных', 'i');
      return this.destroyModalF();
    }

    this.loader = true;
    const assembly = await this.fetchAssembleById(this.assemblyId);
    this.loader = false;

    if (!assembly) {
      showMessage('', 'Не удалось получить сборку', 'i');
      return this.destroyModalF();
    }

    this.ass = assembly;

    this.loader = true;
    const ass = await this.fetchComplitAssembly({
      id: this.ass.cbed.id,
      type_izd: this.ass.type_izd
    });
    this.loader = false;
    if (!ass) {
      showMessage('', 'Сборка не запущена на производство', 'i');
      return this.destroyModalF();
    }
    this.loader = true;
    const { shipments } =
      this.ass.type_izd === 'cbed'
        ? await this.getOneCbEdField({
            fields: 'shipments',
            id: this.ass.cbed.id
          })
        : await this.fetchIncludesProduct({
            includes: ['shipments'],
            id: this.ass.cbed.id
          });
    this.loader = false;

    this.ass.shipments;
    if (shipments) {
      try {
        for (const item of shipments) {
          if (this.ass.type_izd === 'cbed')
            item.kol = this.returnCountIzd(
              item,
              this.ass.cbed,
              'cbed',
              this.ass.type_izd
            );

          this.shipments_arr.push(item);
        }
      } catch (err) {
        console.error(err);
      }
    }

    this.cbed = [];
    this.detal = [];
    for (const item of ass.cbed) {
      const ava = await this.fetchCbedAva(item.id);
      if (ava) item.ava_path = this.slicePathName(ava?.path);
      this.cbed.push(item);
    }
    for (const item of ass.detal) {
      const ava = await this.fetchDetalAva(item.id);
      if (ava) item.ava_path = this.slicePathName(ava?.path);
      item.material = item?.metaloworking[0]?.detal?.mat_za_obj?.name || null;
      this.detal.push(item);
    }

    this.materialPok = ass.materialPok;
    this.material = ass.material;

    this.loader = true;
    await this.fetchAllWorkings();

    const ava =
      this.ass.type_izd == 'cbed'
        ? await this.fetchCbedAva(this.ass.cbed.id)
        : await this.fetchProductAva(this.ass.cbed.id);
    this.loader = false;

    if (ava) this.ava_path = this.slicePathName(ava?.path);

    // Нужно получить все сборки которые только есть у объекта.
    this.loader = true;
    const wokring = await this.fetchWorkingByObject({
      id_object: this.ass.cbed_id,
      type_object: this.ass.type_izd
    });
    this.loader = false;

    const izd = { izd: this.ass.cbed, type: this.ass.type_izd };
    this.counAllKolvoIzd(izd);
    this.sortedShipmentsAndWorkings(izd, wokring);

    await this.fetchAllBuyers(true);

    this.loader = true;
    const complitKits = await this.fetchAssembleKitByAssId(this.ass.id);
    this.loader = false;

    this.me_kolvo = moreMinusNum(
      this.ass.kolvo_shipments - this.ass.kolvo_create
    );
    if (complitKits && isArray(complitKits)) {
      for (const item of complitKits) {
        if (item.ban) continue;
        this.kit_collection += item.kolvo_collected;
      }

      this.me_kolvo = moreMinusNum(this.me_kolvo - this.kit_collection);
    }

    this.watchCountsForComplit();
  }
};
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
