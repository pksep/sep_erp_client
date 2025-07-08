<template>
  <div class="main" :data-testid="props.dataTestid">
    <div
      @scroll="callPagination"
      class="scroll-table"
      data-testid="TableOperation-ScrollTable"
    >
      <table id="tablebody" data-testid="TableOperation-TableBody">
        <thead
          :class="state.css.tbody_header"
          data-testid="TableOperation-Tbody-Header"
        >
          <tr data-testid="TableOperation-Header-TableRow">
            <th
              id="th1"
              width="30px"
              data-testid="TableOperation-Header-Number"
            >
              №
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-NumberInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th1')"
                @change="thToggleShow('th1')"
              />
            </th>
            <th
              id="th2"
              data-testid="TableOperation-Header-Image"
              width="130px"
            >
              Изображение
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-ImageInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />
            </th>
            <th
              id="th3"
              data-testid="TableOperation-Header-DetalDesignation"
              width="130px"
            >
              Обозначение
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DetalDesignationInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />
            </th>
            <th
              id="th4"
              data-testid="TableOperation-Header-DetalName"
              width="130px"
            >
              Наименование
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-DetalNameInput"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />
            </th>
            <th
              id="th5"
              data-testid="TableOperation-Header-Quantity"
              width="30px"
            >
              Кол-во, шт
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-QuantityInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />
            </th>
            <th
              id="th28"
              data-testid="TableOperation-Header-DateByUrgency"
              width="40px"
            >
              Дата по срочности
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DateByUrgencyInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th28')"
                @change="thToggleShow('th28')"
              />
            </th>
            <th
              id="th6"
              data-testid="TableOperation-Header-DateShippingPlane"
              width="100px"
            >
              Дата план. отгрузки
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DateShippingPlaneInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />
            </th>
            <th id="th7" width="75px" data-testid="TableOperation-Header-Order">
              Заказ
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-OrderInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th17')"
              />
            </th>
            <th
              id="th8"
              data-testid="TableOperation-Header-Accessory"
              width="60px"
            >
              Принадлежность
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-AccessoryInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />
            </th>
            <th
              id="th9"
              class="th_showZagParam"
              @click="changeShowParametrs"
              data-testid="TableOperation-Header-Empty"
            >
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-EmptyInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
              />

              <p
                v-if="state.showZagParam"
                data-testid="TableOperation-Header-Param"
              >
                Парам. Заготовки
              </p>
              <p
                v-else
                class="showZagParam tooltip"
                data-testid="TableOperation-Header-ParamTooltip"
              >
                <span
                  class="tooltiptext"
                  data-testid="TableOperation-Header-ParamTooltipText"
                  >Показать Норма времени</span
                >
              </p>
            </th>
            <th
              id="th10"
              data-testid="TableOperation-Header-Harvesting"
              width="60px"
            >
              Заготовка
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-HarvestingInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />
            </th>
            <th id="th11" data-testid="TableOperation-Header-Operation">
              Операции
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-OperationInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />
            </th>
            <th
              id="th12"
              class="work_operation"
              data-testid="TableOperation-Header-BeforeOperation"
              width="70px"
            >
              Предыдущая операция
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-BeforeOperationInput"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />
            </th>
            <th
              id="th13"
              data-testid="TableOperation-Header-Status"
              width="50px"
            >
              Статус
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-StatusInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />
            </th>
            <th id="th14" data-testid="TableOperation-Header-Made" width="40px">
              Сделано, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-MadeInput"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
              />
            </th>
            <th id="th15" data-testid="TableOperation-Header-Made" width="10px">
              Осталось, шт
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-MadeInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
              />
            </th>
            <th
              id="th16"
              class="th_showZagParam"
              data-testid="TableOperation-Header-showNormTime"
              v-if="!state.showNormTime"
              @click="changeShowNormTime"
              width="30px"
            >
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-showNormTimeInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th16')"
                @change="thToggleShow('th16')"
              />

              <p
                class="showZagParam tooltip"
                data-testid="TableOperation-Header-showNormTimeParagraph"
              >
                <span
                  class="tooltiptext"
                  data-testid="TableOperation-Header-showNormTimeText"
                  >Показать Норма времени
                </span>
              </p>
            </th>
            <th
              id="th17"
              v-if="state.showNormTime"
              @click="changeShowNormTime"
              data-testid="TableOperation-Header-showNormTimePreparatoryText"
              width="20px"
            >
              Норма времени (подготовительное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-showNormTimePreparatoryTextInput"
                :checked="showOrHiddenTh('th17')"
                @change="thToggleShow('th17')"
              />
            </th>
            <th
              id="th18"
              v-if="state.showNormTime"
              @click="changeShowNormTime"
              data-testid="TableOperation-Header-showNormTimeAux"
            >
              Норма времени (вспомогательное), шт
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-showNormTimeAuxInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th18')"
                @change="thToggleShow('th18')"
              />
            </th>
            <th
              id="th19"
              v-if="state.showNormTime"
              @click="changeShowNormTime"
              data-testid="TableOperation-Header-showNormTimeMain"
              width="20px"
            >
              Норма времени (основное), шт

              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-showNormTimeMainInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th19')"
                @change="thToggleShow('th19')"
              />
            </th>
            <th
              id="th20"
              data-testid="TableOperation-Header-showNormTimeMainPart"
              width="50px"
            >
              Норма времени
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-showNormTimeMainPartInput"
                :checked="showOrHiddenTh('th20')"
                @change="thToggleShow('th20')"
              />
            </th>
            <th
              id="th21"
              data-testid="TableOperation-Header-DateRunning"
              width="40px"
            >
              Дата исполнения
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DateRunningInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th21')"
                @change="thToggleShow('th21')"
              />
            </th>
            <th
              id="th22"
              data-testid="TableOperation-Header-DateExecutor"
              width="40px"
            >
              Исполнитель
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DateExecutorInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th22')"
                @change="thToggleShow('th22')"
              />
            </th>
            <th
              id="th23"
              data-testid="TableOperation-Header-Worked"
              class="table-operation__header_worked"
            >
              Отработано, н. ч.
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th23')"
                @change="thToggleShow('th23')"
                data-testid="TableOperation-Header-WorkedInput"
              />
            </th>
            <th
              id="th24"
              class="success_operation"
              data-testid="TableOperation-Header-NextOperation"
              width="100px"
            >
              Следующая операция
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-NextOperationInput"
                :checked="showOrHiddenTh('th24')"
                @change="thToggleShow('th24')"
              />
            </th>
            <th
              id="th25"
              data-testid="TableOperation-Header-Documents"
              width="20px"
            >
              Документы
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-DocumentsInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th25')"
                @change="thToggleShow('th25')"
              />
            </th>
            <th
              id="th26"
              data-testid="TableOperation-Header-Notes"
              width="40px"
            >
              Примечание
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                data-testid="TableOperation-Header-NotesInput"
                :checked="showOrHiddenTh('th26')"
                @change="thToggleShow('th26')"
              />
            </th>
            <th id="th27" data-testid="TableOperation-Header-Mark" width="30px">
              Отметка
              <input
                type="checkbox"
                id="checbox_th"
                data-testid="TableOperation-Header-MarkInput"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th27')"
                @change="thToggleShow('th27')"
              />
            </th>
          </tr>
          <tr id="search_th" data-testid="TableOperation-Header-SearchRow">
            <th colspan="7" data-testid="TableOperation-Header-Search">
              <Search
                data-testid="TableOperation-Header-SearchInput"
                :placeholder="'Поиск по Обозначению, Наименованию и Заготовки'"
                @unmount="keySearch"
              />
            </th>
            <th colspan="20"></th>
          </tr>
        </thead>
        <tbody
          v-if="state.getMetaloworkings.length"
          data-testid="TableOperation-TableBody"
        >
          <tr
            v-for="(metal, inx) of state.getMetaloworkings"
            :key="metal"
            :class="metal.entity.ban === true ? 'delete_operation' : ''"
            @click="setMetalloworking(metal)"
            :data-testid="`TableOperation-TableBody${metal.id}`"
          >
            <td
              class="center"
              id="th1"
              :data-testid="`TableOperation-TableCell-Number${metal.id}`"
            >
              {{ inx + 1 }}
            </td>
            <!--  Изображение  -->
            <td class="center" id="th2">
              <img
                v-if="metal?.entity?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + metal?.entity?.ava_path"
                alt=""
                :data-testid="`TableOperation-TableCell-Image${metal.id}`"
              />
              <img
                v-else
                width="100"
                height="100"
                src="@/assets/img/not_fount_img.jpg"
                alt=""
              />
            </td>
            <!--  Обозначение Детали  -->
            <td
              id="th3"
              npo-copy
              npo-copy-content
              :data-testid="`TableOperation-TableCell-DescriptionDetal${metal.id}`"
            >
              {{ metal.entity ? metal.entity.designation : 'Нет детали' }}
            </td>
            <!--  Наименование Детали  -->
            <td
              id="th4"
              class="td-row"
              @click="openDetal(metal.entity)"
              :data-testid="`TableOperation-TableCell-NameDetal${metal.id}`"
            >
              {{ metal.entity ? metal.entity.name : 'Нет детали' }}
              <AlertTriangle
                v-if="metal?.entity?.attention"
                :text="metal?.entity?.description"
              />
              <DiscontinuedIcon v-if="metal?.entity?.discontinued" />
            </td>
            <!--  Кол-во, шт  -->
            <td
              id="th5"
              class="center"
              :data-testid="`TableOperation-TableCell-NameDetal${metal.id}`"
            >
              {{ moreMinusNum(metal.kolvo_shipments - metal.kolvo_create) }}
            </td>
            <!--  Дата по срочности  -->
            <td
              id="th28"
              class="center"
              :data-testid="`TableOperation-TableCell-DateByUrgency${metal.id}`"
            >
              {{ returnDateByUrgency(metal) }}
            </td>
            <!--  Дата план. отгрузки  -->
            <td
              id="th6"
              class="center"
              :data-testid="`TableOperation-TableCell-DateShipments${metal.id}`"
            >
              {{ returnDateShipments(metal) }}
            </td>
            <!-- Актуальная дата -->
            <td
              id="th7"
              class="center"
              :data-testid="`TableOperation-TableCell-ActualDate${metal.id}`"
            >
              <img
                src="@/assets/img/link.jpg"
                v-if="metal.entity"
                @click="returnShipmentsDateModal(metal)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказ -->
            <td
              class="center"
              id="th8"
              :data-testid="`TableOperation-TableCell-Order${metal.id}`"
            >
              <img
                src="@/assets/img/link.jpg"
                v-if="metal.entity"
                @click="showParents(metal.entity)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Принадлежность -->
            <td
              id="th9"
              class="params_td"
              v-if="state.showZagParam"
              :data-testid="`TableOperation-TableCell-Accessory${metal.id}`"
            >
              <TableZag
                :data-testid="`TableOperation-TableCell-Order${metal.id}`"
                :characteristics="metal?.entity?.workpiece_characterization"
              />
            </td>
            <!-- Заготовка -->
            <td
              id="th9"
              :data-testid="`TableOperation-TableCell-Accessory${metal.id}`"
              v-else
            ></td>
            <td id="th10">
              {{ metal?.entity?.mat_za_obj?.name || 'Нет заготовки' }}
            </td>
            <!-- Операции -->

            <td
              class="center"
              id="th11"
              :data-testid="`TableOperation-TableCell-Operation${metal.id}`"
            >
              <p :data-testid="`TableOperation-TableCell-Paragraph${metal.id}`">
                {{ showOperationLength(metal) }}
              </p>
              <img
                src="@/assets/img/link.jpg"
                @click="openOperationPath(metal)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!--  Предыдущая операция  -->
            <td
              id="th12"
              :data-testid="`TableOperation-TableCell-Paragraph${metal.id}`"
              :class="
                metal.before?.createCount >= metal.kolvo_shipments
                  ? 'center hover success_operation'
                  : 'center hover work_operation'
              "
            >
              <p
                class="last_column"
                @click="openOperation(metal, 'before')"
                :data-testid="`TableOperation-TableCell-ParagraphText${metal.id}`"
              >
                <span
                  :data-testid="`TableOperation-TableCell-ParagraphTextOperation${metal.id}`"
                  >{{ showOperation(metal, 'before') }}</span
                >
                <span
                  v-if="showOperation(metal, 'before') != 'Нет'"
                  :data-testid="`TableOperation-TableCell-ParagraphTextOperationComplete${metal.id}`"
                  >Готово: {{ beforeOperationCount(metal) || 0 }}</span
                >
              </p>
            </td>
            <td
              id="th13"
              v-if="
                metal.kolvo_shipments -
                  metal.kolvo_create -
                  metal.current.createCount <=
                0
              "
              class="success_operation center"
              :data-testid="`TableOperation-TableCell-StatusSuccess${metal.id}`"
            >
              {{ returnStatus(metal) }}
            </td>
            <td
              id="th13"
              v-else-if="metal.current.createCount > 0"
              class="process_operation center"
              :data-testid="`TableOperation-TableCell-Status${metal.id}`"
            >
              {{ returnStatus(metal) }}
            </td>
            <td
              id="th13"
              v-else
              class="work_operation center"
              :data-testid="`TableOperation-TableCell-StatusWork${metal.id}`"
            >
              {{ returnStatus(metal) }}
            </td>
            <!-- Статус -->
            <td
              id="th14"
              class="center"
              :data-testid="`TableOperation-TableCell-createCount${metal.id}`"
            >
              {{ metal.current.createCount }}
            </td>
            <!-- Сделано шт. -->
            <td
              id="th15"
              class="center"
              :data-testid="`TableOperation-TableCell-TodoMarks${metal.id}`"
            >
              {{ leftToDoByMarks(metal.current, metal) }}
            </td>
            <!-- Осталось шт. -->
            <td
              id="th16"
              v-if="!state.showNormTime"
              :data-testid="`TableOperation-TableCell-TodoMarks${metal.id}`"
            ></td>
            <!-- Норма времени (подготовительное), шт -->
            <td
              id="th17"
              class="center"
              v-if="state.showNormTime"
              :data-testid="`TableOperation-TableCell-NormTime${metal.id}`"
            >
              {{ Number(metal.current?.preTime) || 0 }}
            </td>
            <td
              id="th18"
              class="center"
              v-if="state.showNormTime"
              :data-testid="`TableOperation-TableCell-helperTime${metal.id}`"
            >
              {{ Number(metal.current?.helperTime) || 0 }}
            </td>
            <td
              id="th19"
              class="center"
              v-if="state.showNormTime"
              :data-testid="`TableOperation-TableCell-mainTime${metal.id}`"
            >
              {{ Number(metal.current?.mainTime) || 0 }}
            </td>
            <!-- Норма времени (общее на парт.), ч -->
            <td
              id="th20"
              class="center"
              :data-testid="`TableOperation-TableCell-izdTime${metal.id}`"
            >
              {{ manyIzdTime(metal.current, metal.kolvo_shipments) || 0 }}
            </td>
            <td
              id="th21"
              class="center"
              :data-testid="`TableOperation-TableCell-DateExist${metal.id}`"
            >
              {{ returnDateExist(metal) }}
            </td>
            <!-- Дата исполнения -->
            <td
              id="th22"
              class="center"
              :data-testid="`TableOperation-TableCell-DateResponsible${metal.id}`"
            >
              {{ responsible(metal) }}
            </td>
            <!-- Исполнитель -->
            <td
              id="th23"
              class="center"
              :data-testid="`TableOperation-TableCell-Exucotor${metal.id}`"
            >
              {{ workingForMarksHandle(metal, metal.marks) }}
            </td>
            <!-- Отработано, н. ч. -->
            <td
              id="th24"
              class="center hover success_operation"
              @click="openOperation(metal, 'after')"
              :data-testid="`TableOperation-TableCell-AfterOperation${metal.id}`"
            >
              {{ showOperation(metal, 'after') }}
            </td>
            <td
              class="center"
              id="th25"
              :data-testid="`TableOperation-TableCell-OpenDocuments${metal.id}`"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="openDocuments(metal.id)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- документы -->
            <td
              class="center"
              id="th26"
              :data-testid="`TableOperation-TableCell-OpenDescription${metal.id}`"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="openDescription(metal.description)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <td
              class="center hover"
              @click="addMark(metal)"
              id="th27"
              :data-testid="`TableOperation-TableCell-Mark${metal.id}`"
            >
              <unicon name="pen" fill="black" width="20" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalOpenFile
      v-if="state.itemFiles.length"
      :parametrs="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`TableOperation-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      :open="state.openDescription"
      @unmount-close="state.openDescription = false"
      :parametrs="state.description"
      :data-testid="`TableOperation-ModalDescription`"
    />
    <ModalMark
      v-if="state.metalId"
      :id="state.metalId"
      :operation-id="state.operationId"
      :t-operation-id="state.metalTOperationId"
      :key="state.markKey"
      :type-izd="ProductionOperationType.metalworking"
      :data-testid="`TableOperation-Mark${state.metalTOperationId}`"
      @unmount="unmountMarks"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`TableOperation-shipmentsToIzed${state.idForSchipment}`"
    />
    <ModalProductList
      v-if="state.selectDetal"
      :key="state.keyParentsModal"
      :cbeds="state.selectDetal.cbed"
      :products="state.selectDetal.products"
      :typeInSpetifications="'det'"
      :childId="state.selectDetal.id"
      :data-testid="`TableOperation-Products${state.keyParentsModal}`"
    />
    <ModalDetal
      v-if="state.parametrs_detal"
      @unmount="state.parametrs_detal = null"
      :id="state.parametrs_detal"
      :data-testid="`TableOperation-Detal${state.parametrs_detal}`"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMetal"
      :metaloworkingId="state.metaloworkingProps.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
      :data-testid="`TableOperation-OperationPathMetal${state.metaloworkingProps.id}`"
    />
    <Loader v-if="state.loader" data-testid="TableOperation-Loader" />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complectmetall
 * [DiscoveryConditions]:
 *
 */
import { random } from 'lodash';
import TableZag from '@/components/Metalloworking/TableZag';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  dateToFormat,
  moreMinusNum,
  OperationTime,
  workingForMarks
} from '@sep-erp-server/zod-shared';
import ModalMark from '@/components/Sclad/ModalMark';
import { handleScroll } from '@/utils/pagination';
import {
  EntityTypes,
  MetalloworkingStatus,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import { showMessage } from '@/utils/';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProductList from '@/components/BaseProduct/ModalProductList.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { useRouter } from 'vue-router';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import { usePrintTable } from '@/extensions/use-print-table';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useDetalStore } from '@/stores/detal';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import {
  ModuleInclude,
  compareShipmentWorkingDate,
  leftToDoByMarks
} from '@sep-erp-server/zod-shared';
import { ITableOperationProps } from '@/components/Metalloworking/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const detalStore = useDetalStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();

const props = withDefaults(defineProps<ITableOperationProps>(), {
  selectStatusOperation: MetalloworkingStatus.all,
  filterByIds: () => []
});

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th7',
  'th8',
  'th11',
  'th25',
  'th26',
  'th27'
]);

const state = reactive({
  loader: false,
  operationId: null,
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  openDescription: false,
  description: '',

  markKey: random(1, 999),
  shipmentKey: null,
  keyParentsModal: random(1, 999),

  detalModalKey: random(1, 999),
  parametrs_detal: null,

  showZagParam: false,
  showNormTime: false,
  idForSchipment: null,
  typeForShipment: null,

  selectStatusOperationFromProps: null,
  metallowokingSet: null,
  selectDetal: null,

  keyOperationPathModal: null,
  metaloworkingProps: null,

  isScrolling: false,
  currentPage: 0,
  parentDataFromProps: {
    parentType: null,
    parentId: null
  },
  shipmentId: null,
  detalIds: [],
  searchString: '',

  css: {
    tbody_header: 'fixed_table_85'
  },
  hasAcess: computed(() =>
    authStore.hasRoleAccess('metalloworking', 'changeEverything')
  ),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  getUsers: computed(() => usersStore.getUsers),
  pathCDN: computed(() => PATH_TO_FILE_CDN),

  metalId: null,
  metalTOperationId: null
});

watch(
  () => props.selectStatusOperation,
  async newVal => {
    state.selectStatusOperationFromProps = newVal;
    metalWorkingStore.clearMetallworking();
    state.currentPage = 0;
    state.searchString = '';
    await fetchMetallworking();
  }
);

watch(
  () => props.parentData,
  async newVal => {
    state.loader = true;
    clearPaginationData();
    metalWorkingStore.clearMetallworking();
    state.parentDataFromProps = newVal;
    await fetchMetallworking();
    state.loader = false;
  }
);
const unmountOperationPathMetal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const unmountMarks = res => {
  if (res == 'closed') return false;
  if (!res)
    return showMessage('', 'Произошла ошибка при обработки запроса', 'e');
  if (res?.metaloworking_id)
    metalWorkingStore.updateMetalloWorkingMark({
      mark: res
    });
  showMessage('', 'Отметка о выполнении успешно создана', 's');
};

const changeShowZag = parametr => {
  state.showZagParam = parametr;
};
const changeNormTime = parametr => {
  state.showNormTime = parametr;
};

const changeCss = parametr => {
  state.css.tbody_header = parametr;
};

const returnHidesTh = () => {
  return [...hide_ths_print.value];
};
const clearAllMetallworking = async (data?: {
  detalIds?: number[];
  shipmentId?: number;
}) => {
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.shipmentId = data?.shipmentId ? data.shipmentId : null;
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
};

const clearPaginationData = () => {
  state.selectStatusOperationFromProps = MetalloworkingStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};

const setMetalloworking = metall => {
  state.metallowokingSet = metall;
};

const keySearch = async (str: string) => {
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.shipmentId = null;
  state.detalIds = [];
  clearPaginationData();
  state.searchString = str;
  await fetchMetallworking();
  state.loader = false;
};

const changeShowNormTime = () => {
  if (!props.starting_print) state.showNormTime = !state.showNormTime;
};

const changeShowParametrs = () => {
  if (!props.starting_print) state.showZagParam = !state.showZagParam;
};

const returnDateShipments = metall => {
  return compareShipmentWorkingDate(metall);
};

const returnDateByUrgency = (metall): string =>
  dateToFormat(metall.shipment?.date_by_urgency);

const openDetal = detal => {
  if (!detal?.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const showOperation = (metal, type) => {
  return metal[type]?.full_name || 'Нет';
};

const openOperation = (metal, type) => {
  if (!type) return false;
  const operation = metal[type];
  if (!operation) return showMessage('', 'Нет операций', 'w');

  window.open(
    `${window.location.origin}/metalloworking/operation-metall/${operation.tOperationId}/${operation.full_name}`
  );
};

const openDocuments = id => {
  if (!id) return false;
  operationStore.fetchOneOperationById(id).then(res => {
    if (res.documents && res.documents.length) {
      state.keyWhenModalGenerateFileOpen = random(1, 999);
      state.itemFiles = res.documents;
    } else showMessage('', 'Документов нет', 'w');
  });
};

const openDescription = (description: string) => {
  state.openDescription = true;
  state.description = description;
};

const manyIzdTime = (operation, kol_create_detal) => {
  if (!operation) return;

  const ot = new OperationTime(operation, kol_create_detal);
  return ot.count;
};

const returnStatus = metal => {
  const countShipment = metal.kolvo_shipments - metal.kolvo_create;

  const countCreate = metal.current.createCount;

  if (countShipment - countCreate <= 0) return 'Готово';
  else if (countCreate) return 'Выполняется';
  else return 'В работе';
};

const workingForMarksHandle = (operation, marks) => {
  if (!operation) return showMessage('', 'Нет операций', 'w');
  return workingForMarks(operation, marks);
};

const showParents = async ({ id }) => {
  if (!id) return showMessage('', 'Произошла ошибка', 'w');

  state.selectDetal = await detalStore.getOneDetal({
    id: id,
    modelsInclude: [ModuleInclude.cbed, ModuleInclude.product]
  });
  state.keyParentsModal = random(1, 999);
};

const returnShipmentsDateModal = async metal => {
  if (!metal?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = metal.entity.id;
};

const findMarks = (operation_id, marks) => {
  let find = null;
  for (const mark of marks) {
    if (operation_id == mark.oper_id) find = mark;
  }
  return find;
};

const returnDateExist = metal => {
  if (!metal.marks || !metal.marks.length) return '-';
  const mark = findMarks(metal.operation_id, metal.marks);
  if (!mark) return '-';

  return dateToFormat(mark.date_build);
};

const responsible = metal => {
  if (!metal.marks || !metal.marks.length) return '-';
  const mark = findMarks(metal.operation_id, metal.marks);
  if (!mark) return '-';

  const user_id = mark.user_id;
  for (const user of state.getUsers) {
    if (user.id == user_id) return user.login;
  }
  return '-';
};

const addMark = metal => {
  state.markKey = random(1, 999);
  state.metalId = metal.id;
  state.operationId = metal.current.id;
  state.metalTOperationId = metal.current.tOperationId;
};

/**
 * @return { "1 из 13" }
 * */
const beforeOperationCount = (productionOperation): number | string => {
  if (!productionOperation.before?.createCount) return 0;
  const { before, kolvo_shipments, kolvo_create } = productionOperation;
  return `${before.createCount} из ${moreMinusNum(kolvo_shipments - kolvo_create)}`;
};

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const openOperationPath = metalowork => {
  if (!metalowork.tech_process || !metalowork.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworkingProps = metalowork;
  state.keyOperationPathModal = random(1, 999);
};

const fetchMetallworking = async () => {
  state.loader = true;

  await metalWorkingStore.fetchAllMetalloworkingOperationPagination({
    page: state.currentPage,
    parentData: state.parentDataFromProps,
    detalIds: state.detalIds,
    shipmentId: state.shipmentId,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperationFromProps
  });

  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await fetchMetallworking();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getMetaloworkingsCount,
    itemsLength: state.getMetaloworkings.length,
    state: state,
    scrollElement: '.scroll-table'
  });
};

onMounted(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
});

onUnmounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });
  metalWorkingStore.clearMetallworking();
  state.loader = false;
});

defineExpose({
  clearAllMetallworking,
  changeShowZag,
  changeNormTime,
  changeCss,
  returnHidesTh
});
</script>

<style scoped>
.main {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

#tooltiptext {
  width: 100px;
}

#tablebody {
  height: fit-content;
  width: 120%;
  overflow: scroll;
}

.scroll-table {
  display: flex;
  user-select: none;
  height: calc(100vh - 350px);
  min-width: calc(100vw - 280px);
  overflow: scroll;
}

th {
  word-break: break-all;
}

.params_td {
  padding: 0px;
}

.header_block > p {
  margin: 5px;
}

.header_block label {
  margin: 0px;
  cursor: pointer;
  user-select: none;
}

.last_column {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}

.last_column > span:last-child {
  font-size: 12px;
  margin-top: 5px;
}

.last_column > span:first-child {
  font-size: 14px;
  font-weight: bold;
}

.p_select_header {
  display: flex;
  width: 400px;
  align-items: center;
}

.p_select_header > select {
  width: 100px;
}

.body_container {
  display: flex;
}

.select-responsible {
  width: 200px;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
  z-index: 1;
}

.table-operation__header_worked {
  max-width: 40px;
}

.th_showZagParam {
}

.params_td {
  max-width: 200px;
  padding: 10px;
}
</style>
