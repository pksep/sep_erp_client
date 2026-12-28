<template>
  <component
    :is="props.embedded ? ModalRight : BasePage"
    v-if="Boolean(state.entity)"
    class="editor"
    data-testid="CreatorMaterial"
    :class="{ editor_embedded: props.embedded }"
    v-bind="editorModalProps"
  >
    <template #title>{{ props.title }}</template>
    <template #default>
      <div class="editor__layout" data-testid="CreatorMaterial-Layout">
        <div class="editor__left" data-testid="CreatorMaterial-Layout-Left">
          <section
            class="editor__information"
            data-testid="CreatorMaterial-Layout-Left-Information"
          >
            <div
              class="editor__information-top"
              data-testid="CreatorMaterial-Layout-Left-Information-Top"
            >
              <div
                class="editor__information-inputs"
                data-testid="CreatorMaterial-Layout-Left-Information-Top-Inputs"
              >
                <span
                  class="editor__information-title"
                  data-testid="CreatorMaterial-Layout-Left-Information-Top-Inputs-Name"
                  >Наименование по умолчанию:
                </span>

                <YInput
                  v-model="state.entity.name"
                  class="secondary editor__information-input"
                  data-testid="CreatorMaterial-Layout-Left-Information-Top-Inputs-InputName"
                  data-tour-id="CreatorMaterial-Field-VyberiteNaimenovanieVNaimenovaniyaAliasy-1"
                  placeholder="Выберите наименование в “Наименования / Алиасы”"
                  disabled
                />
              </div>

              <YButton
                data-testid="CreatorMaterial-Layout-Left-Information-Top-ButtonBelonging"
                data-tour-id="CreatorMaterial-Button-Prinadlezhnost-1"
                type="outline"
                :disabled="props.action !== ActionsEnum.update"
                @click="state.modals.accessoryModal = true"
              >
                Принадлежность
              </YButton>

              <YButton
                data-testid="CreatorMaterial-Layout-Left-Information-Top-ButtonHistory"
                data-tour-id="CreatorMaterial-Button-IstoriyaIzmenenii-2"
                type="outline"
                :disabled="props.action !== ActionsEnum.update"
                @click="state.modals.historyModal = true"
              >
                История изменений
              </YButton>

              <div
                class="editor__information-attention"
                data-testid="CreatorMaterial-Layout-Left-Information-Top-Attention"
                data-tour-id="CreatorMaterial-Attention"
              >
                <label
                  class="editor__information-attention__label"
                  data-testid="CreatorMaterial-Layout-Left-Information-Top-Attention-Label"
                  for="attention"
                >
                  Выделить в поиске
                </label>

                <YCheckbox
                  id="attention"
                  v-model="state.entity.attention"
                  data-testid="CreatorMaterial-Layout-Left-Information-Top-Attention-Checkbox"
                  size="big"
                />
              </div>
            </div>
          </section>

          <section
            class="editor__specification"
            data-testid="CreatorMaterial-Layout-Left-Specification"
          >
            <div
              class="editor__specification__header"
              data-testid="CreatorMaterial-Layout-Left-Specification-Header"
            >
              <h3
                class="editor__headings"
                data-testid="CreatorMaterial-Layout-Left-Specification-Header-Title"
              >
                Выбор типа и подтипа
              </h3>

              <YButton
                data-testid="CreatorMaterial-Layout-Left-Specification-Header-Button"
                data-tour-id="CreatorMaterial-Button-Izmenit-3"
                size="small"
                type="secondary"
                :disabled="
                  !state.subtypeMaterial && props.action === ActionsEnum.create
                "
                @click="handleChangeParent"
              >
                {{ !state.editedParent ? 'Изменить' : 'Сбросить' }}
              </YButton>
            </div>

            <div
              data-testid="CreatorMaterial-Layout-Left-Specification-TableWrapper"
            >
              <SelectMaterialTypeTable
                class="creator-material__material-table"
                data-testid="CreatorMaterial-Layout-Left-Specification-TableWrapper-TableType"
                title="Тип (Тип профиля заготовки)"
                tour-id-prefix="CreatorMaterial-Type"
                :default-selected="
                  state.subtypeMaterial
                    ? state.typeMaterial
                    : !state.editedParent && props.action !== ActionsEnum.create
                      ? state.getOneMaterial?.typeMaterial
                      : null
                "
                :parent-id="state.entity.parentId"
                :root-parent-id="state.entity.rootParentId"
                :type="PaginationTableTypes.type"
                @change="clickMaterialType"
              />

              <SelectMaterialTypeTable
                class="creator-material__material-table"
                data-testid="CreatorMaterial-Layout-Left-Specification-TableWrapper-TableSubtype"
                title="Подтип (Материал заготовки)"
                tour-id-prefix="CreatorMaterial-Subtype"
                :default-selected="
                  state.subtypeMaterial ||
                  (!state.editedParent && props.action !== ActionsEnum.create
                    ? state.getOneMaterial?.subtypeMaterial
                    : null)
                "
                :parent-id="state.entity.parentId"
                :root-parent-id="state.entity.rootParentId"
                :type="PaginationTableTypes.subtype"
                @change="clickMaterialSubtype"
              />
            </div>
          </section>

          <section
            class="editor__additional"
            data-testid="CreatorMaterial-Layout-Left-Additional"
          >
            <div
              v-if="state.showCharacteristics"
              class="editor__characteristic"
              data-testid="CreatorMaterial-Layout-Left-Additional-Characteristics"
            >
              <h3
                class="editor__headings"
                data-testid="CreatorMaterial-Layout-Left-Additional-Characteristics-Title"
              >
                Характеристики
              </h3>

              <CharacteristicsMaterial
                v-model="state.characteristics"
                data-testid="CreatorMaterial-Layout-Left-Additional-Characteristics-Characteristics"
                :always-show-density="props.action === ActionsEnum.update"
              />
            </div>

            <div
              class="editor__parameters"
              data-testid="CreatorMaterial-Layout-Left-Parameters"
              data-tour-id="CreatorMaterial-Parameters"
            >
              <h3
                class="editor__headings"
                data-testid="CreatorMaterial-Layout-Left-Parameters-Title"
              >
                Параметры
              </h3>

              <div
                class="editor__units"
                data-testid="CreatorMaterial-Layout-Left-Parameters-Units"
                data-tour-id="CreatorMaterial-DefaultUnit"
              >
                <div
                  class="editor__label-wrapper"
                  data-testid="CreatorMaterial-Layout-Left-Parameters-Units-LabelWrapper"
                >
                  <span
                    class="editor__label"
                    data-testid="CreatorMaterial-Layout-Left-Parameters-Units-LabelWrapper-Label"
                    >Базовая ЕИ:</span
                  >

                  <YDropdown
                    class="editor__edizm-dropdown minor"
                    data-testid="CreatorMaterial-Layout-Left-Parameters-Units-LabelWrapper-EdizmDropdown"
                    :default-option="state.selectedUnitName"
                    :options="edizmOptions"
                    @change="handleChangeUnit"
                  />
                </div>
              </div>

              <YTable
                class="table-yui-kit editor__parameters-table"
                data-testid="CreatorMaterial-Layout-Left-Parameters-Table"
              >
                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Thead-Tr"
                  >
                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Thead-Tr-ThName"
                      data-tour-id="CreatorMaterial-Column-Naimenovanie-1"
                      width="32%"
                    >
                      Наименование
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Thead-Tr-ThMeasure"
                      data-tour-id="CreatorMaterial-Column-Ei-2"
                      width="32%"
                    >
                      ЕИ
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Thead-Tr-ThValue"
                      data-tour-id="CreatorMaterial-Column-Znachenie-3"
                      width="30%"
                    >
                      Значение
                    </YTableTh>
                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Thead-Tr-ThDelete"
                      data-tour-id="CreatorMaterial-Column-Stolbec4-4"
                      width="9%"
                    />
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    class="table-yui-kit__tr"
                    data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-Tr"
                  >
                    <YTableTd
                      class="table-yui-kit__td"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdName"
                    >
                      Срок поставки
                    </YTableTd>

                    <YTableTd
                      class="table-yui-kit__td center"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdMeasure"
                    >
                      дн (дни)
                    </YTableTd>

                    <YTableTd
                      class="table-yui-kit__td"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdValue"
                    >
                      <YInputNumber
                        v-model="state.entity.deliveryTime"
                        class="editor__parameters__input minor"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdValue-Input"
                        min="0"
                        size="small"
                        is-integer
                      />
                    </YTableTd>

                    <YTableTd
                      class="table-yui-kit__td small"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdDelete"
                    >
                      <div
                        class="creator-material__wrapper"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdDelete-Wrapper"
                      >
                        <IconButton
                          data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrDeliveryTime-TdDelete-Wrapper-Button"
                          disabled
                        />
                      </div>
                    </YTableTd>
                  </YTableRow>

                  <template v-if="state.units?.length">
                    <YTableRow
                      v-for="unit in state.units"
                      :key="unit.id"
                      class="table-yui-kit__tr"
                      :data-testid="`CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit`"
                    >
                      <YTableTd
                        class="table-yui-kit__td"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdName"
                      >
                        {{ unit.name }}
                      </YTableTd>

                      <YTableTd
                        class="table-yui-kit__td"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdMeasure"
                      >
                        <div class="creator-material__wrapper">
                          <YDropdown
                            class="editor__units-dropdown minor"
                            data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdMeasure-Dropdown"
                            :default-option="unit.shortName"
                            :disabled="disbledUnitIds.includes(unit.id)"
                            :options="unitOptions"
                            @change="value => unmountChangeUnit(unit, value)"
                          />
                        </div>
                      </YTableTd>

                      <YTableTd
                        class="table-yui-kit__td"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdValue"
                      >
                        <YTooltip
                          class="editor__tooltip"
                          data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdValue-Tooltip"
                          position="top-center"
                          :hint="`Значение=1шт`"
                        >
                          <YInputNumber
                            v-model="unit.convertRate"
                            class="editor__parameters__input minor"
                            data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdValue-Input"
                            size="small"
                            :min="unit.id === 3 ? 0.001 : 0"
                          />
                        </YTooltip>
                      </YTableTd>

                      <YTableTd
                        class="table-yui-kit__td small"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdDelete"
                      >
                        <div
                          class="creator-material__wrapper"
                          data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdDelete-Wrapper"
                        >
                          <IconButton
                            data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrUnit-TdDelete-Wrapper-Button"
                            :disabled="disbledUnitIds.includes(unit.id)"
                            @click="handleDeleteUnit(unit)"
                          />
                        </div>
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <template v-if="state.units.length < edizmLength">
                    <YTableRow
                      class="table-yui-kit__tr"
                      data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrEmpty"
                    >
                      <YTableTd
                        class="table-yui-kit__td"
                        colspan="4"
                        data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrEmpty-Td"
                      >
                        <div
                          class="creator-material__wrapper"
                          data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrEmpty-Td-Wrapper"
                        >
                          <YButton
                            class="editor__button editor__button_add"
                            data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrEmpty-Td-Wrapper-Button"
                            data-tour-id="CreatorMaterial-Button-Dobavit-4"
                            size="small"
                            type="ghost"
                            @click="handleAddUnit"
                          >
                            <template #left-icon>
                              <YIcon
                                class="editor__icon"
                                data-testid="CreatorMaterial-Layout-Left-Parameters-Table-Tbody-TrEmpty-Td-Wrapper-Button-Icon"
                                height="16"
                                name="plus"
                                width="16"
                              />
                            </template>

                            <template #default> Добавить </template>
                          </YButton>
                        </div>
                      </YTableTd>
                    </YTableRow>
                  </template>
                </template>
              </YTable>

              <div
                class="editor__label-wrapper editor__cost-price-row"
                role="group"
                :aria-labelledby="costPriceLabelId"
              >
                <span
                  :id="costPriceLabelId"
                  class="editor__label"
                  data-testid="CreatorMaterial-CostPriceLabel"
                  >Себестоимость, ₽/шт.</span
                >

                <YInputNumber
                  v-if="canEditPrices"
                  class="editor__cost-price secondary"
                  data-testid="CreatorMaterial-CostPrice"
                  size="small"
                  :max="maxUnitPrice"
                  :model-value="state.entity.costPrice"
                  @update:model-value="state.entity.costPrice = Number($event)"
                />
                <span v-else>{{ state.entity.costPrice }}</span>
              </div>
            </div>

            <div
              class="editor__providers"
              data-testid="CreatorMaterial-Layout-Left-Providers"
            >
              <h3
                class="editor__headings"
                data-testid="CreatorMaterial-Layout-Left-Providers-Title"
              >
                Поставщики
              </h3>

              <YTable
                v-if="providers.length > 0"
                class="table-yui-kit"
                data-testid="CreatorMaterial-Layout-Left-Providers-Table"
              >
                <template #head>
                  <YHeadTableRow
                    class="table-yui-kit__tr"
                    data-testid="CreatorMaterial-Layout-Left-Providers-Table-Thead-Tr"
                  >
                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Thead-Tr-ThInn"
                      data-tour-id="CreatorMaterial-Column-Inn-5"
                      width="22%"
                    >
                      ИНН
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Thead-Tr-ThName"
                      data-tour-id="CreatorMaterial-Column-Naimenovanie-6"
                    >
                      Наименование
                    </YTableTh>

                    <YTableTh class="table-yui-kit__th" width="29%">
                      Цена за шт.
                    </YTableTh>

                    <YTableTh
                      class="table-yui-kit__th"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Thead-Tr-ThDelete"
                      data-tour-id="CreatorMaterial-Column-Stolbec7-7"
                      width="8.5%"
                    />
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="provider of providers"
                    :key="provider.id"
                    class="table-yui-kit__tr"
                    :data-testid="`CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-${provider.id}`"
                  >
                    <YTableTd
                      class="table-yui-kit__td"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-TrInn"
                    >
                      {{ provider.inn }}
                    </YTableTd>

                    <YTableTd
                      class="table-yui-kit__td"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-TrName"
                    >
                      {{ provider.name }}
                    </YTableTd>

                    <YTableTd class="table-yui-kit__td">
                      <div v-if="canEditPrices" class="editor__provider-price">
                        <YInputNumber
                          size="small"
                          :data-testid="`CreatorMaterial-ProviderPrice-${provider.id}`"
                          :max="maxUnitPrice"
                          :model-value="
                            provider.unitPrice ?? state.entity.costPrice
                          "
                          :title="`Цена за штуку у поставщика ${provider.name}`"
                          @update:model-value="
                            updateCompanyPrice(provider, $event)
                          "
                        />
                        <IconButton
                          v-if="provider.unitPrice != null"
                          aria-label="Использовать себестоимость"
                          name="reset"
                          title="Использовать себестоимость"
                          type="button"
                          :height="16"
                          :width="16"
                          @click="provider.unitPrice = null"
                        />
                      </div>
                      <span v-else>{{
                        provider.unitPrice ?? state.entity.costPrice
                      }}</span>
                    </YTableTd>

                    <YTableTd
                      class="table-yui-kit__td small"
                      data-testid="CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-TrDelete"
                    >
                      <div
                        class="creator-material__wrapper"
                        data-testid="CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-TrDelete-Wrapper"
                      >
                        <IconButton
                          data-testid="CreatorMaterial-Layout-Left-Providers-Table-Tbody-Tr-TrDelete-Wrapper-Button"
                          @click="removeProvider(provider.id)"
                        />
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <div
                class="creator-material__wrapper"
                data-testid="CreatorMaterial-Layout-Left-Providers-Add"
                :class="{ 'justify-end': state.entity.providers.length > 0 }"
              >
                <YButton
                  v-permission-disabled="materialSavePermission"
                  data-testid="CreatorMaterial-Layout-Left-Providers-Add-Button"
                  data-tour-id="CreatorMaterial-Button-DobavitIzBazy-5"
                  size="small"
                  @click="addProvider"
                >
                  <template v-slot:left-icon>
                    <YIcon
                      data-testid="CreatorMaterial-Layout-Left-Providers-Add-Button-Icon"
                      height="16"
                      name="plus"
                      width="16"
                    />
                  </template>
                  Добавить из базы
                </YButton>
              </div>
            </div>
          </section>
        </div>

        <div class="editor__right" data-testid="CreatorMaterial-Layout-Right">
          <MaterialAliasesTable
            v-model:aliases="state.materialAliases"
            :material-id="state.entity.id || null"
          />
          <section
            class="editor__description"
            data-testid="CreatorMaterial-Layout-Right-Description"
          >
            <h3
              class="editor__description-headings"
              data-testid="CreatorMaterial-Layout-Right-Description-Title"
            >
              Описание / Примечание
            </h3>
            <YTextarea
              v-model.trim="state.entity.description"
              class="initial editor__description-textarea"
              data-testid="CreatorMaterial-Layout-Right-Description-Textarea"
              data-tour-id="CreatorMaterial-Field-VvediteOpisaniePrimechanie-2"
              maxlength="250"
              placeholder="Введите описание / примечание"
            />
          </section>

          <section
            class="editor__media"
            data-testid="CreatorMaterial-Layout-Right-Media"
            data-tour-id="CreatorMaterial-Media"
          >
            <h3
              class="editor__description-headings"
              data-testid="CreatorMaterial-Layout-Right-Media-Title"
            >
              Медиа файлы
            </h3>
            <AttachFileComponent
              v-model="state.entity.documents"
              data-testid="CreatorMaterial-Layout-Right-Media-Attach"
              permission-resource="files.attachments.material"
              editable
              @delete-documents="deleteDocuments"
            />
          </section>
        </div>
      </div>

      <ButtonSaveAndCancel
        v-if="!props.embedded"
        data-testid="CreatorMaterial-Layout-ButtonSaveAndCancel"
        exit-path="basematerial"
        route-name="material-edit"
        :action="props.action"
        :name="state.entity.name"
        :type="props.is"
        @save="save"
      />
      <ModalBaseFiles
        v-if="state.modals.fileModal"
        data-testid="CreatorMaterial-Layout-ModalBaseFiles"
        permission-resource="files.attachments.material"
        :fileArrModal="state.entity.documents"
        :search="state.entity.designation"
        @close="unmountCloseModal"
        @unmount="unmountFileModal"
      />

      <ModalListProvider
        v-if="state.modals.showProvider"
        data-testid="CreatorMaterial-Layout-ModalListProvider"
        :default-providers="state.entity.providers"
        @change="unmountProviderModal"
        @unmount="state.modals.showProvider = false"
      />

      <ModalHistoryAction
        data-testid="CreatorMaterial-Layout-ModalHistoryAction"
        :entity-id="state.entity.id"
        :name="state.historyActionName"
        :open="state.modals.historyModal"
        :type="props.is"
        @unmount-close="state.modals.historyModal = false"
      />

      <YModal
        v-if="state.modals.accessoryModal"
        class="editor__information-accessory"
        data-testid="CreatorMaterial-Layout-ModalAccessory"
        height="649px"
        width="655px"
        :open="state.modals.accessoryModal"
        @close="state.modals.accessoryModal = false"
      >
        <NodeTable
          data-testid="CreatorMaterial-Layout-ModalAccessory-NodeTable"
          :file="state.entity.accessory"
        />
      </YModal>

      <ModalConfirm
        cancel-label="Отменить"
        confirm-label="Изменить"
        data-testid="CreatorMaterial-Layout-ModalConfirmChangeUnit"
        :open="state.modals.confirmChangeUnitModal"
        @unmount-close="unmountCloseConfirmChangeUnitModal"
        @unmount-confirm="state.changeEdizmFunction"
      >
        <template #title>Предупреждение</template>

        <template #default>
          Изменение Базовой ЕИ повлечет за собой необратимое изменение во всех
          спецификациях, в которых этот материал был занесен
        </template>
      </ModalConfirm>
    </template>
    <template v-if="props.embedded" #bottom>
      <div class="editor__modal-actions">
        <YButton type="outline" :disabled="props.saving" @click="cancel">
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="materialSavePermission"
          data-testid="CreatorMaterial-InlineSave"
          data-tour-id="CreatorMaterial-InlineSave"
          :disabled="props.saving"
          @click="save"
          @keydown.enter.prevent
        >
          Создать
        </YButton>
      </div>
    </template>
  </component>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  ref,
  useId,
  watch
} from 'vue';
import { showMessage } from '@/utils';
import { getFileReadUrl } from '@/utils/file-source';
import { sha256 } from 'js-sha256';
import { useMaterialStore } from '@/stores/material';
import { usePermissionsStore } from '@/stores/permissions';
import useMaterials from '@/api/materials';

import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider.vue';
import SelectMaterialTypeTable from '@/views/Materials/SelectMaterialTypeTable.vue';
import CharacteristicsMaterial from '@/views/Materials/CharacteristicsMaterial.vue';
import MaterialAliasesTable from '@/views/Materials/MaterialAliasesTable.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

import { ActionsEnum } from '@/layouts/enums/enums';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import type {
  ModelTypeMaterial,
  ModelEdizm,
  IUnitsMeasurement
} from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import type { TMaterialSubtypeWithCounts } from '@/extensions/interface/material-table';
import ModalRight from '@/UI/ModalRight.vue';
import { IOption } from '@/components/interface';
import { useEdizmStore } from '@/stores/edizm';
import useTransate from '@/extensions/use-translate';
import type {
  IMaterialEditorProvider,
  IMaterialCreatorProps,
  IUnitParametr
} from '@/views/Materials/interfaces/interfaces';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IMaterialAlias } from '@/api/interface/interface';
import IconButton from '@/UI/Button/IconButton.vue';

const edizmStore = useEdizmStore();
const { $tt } = useTransate();

const props = defineProps<IMaterialCreatorProps>();
const materialStore = useMaterialStore();
const permissionsStore = usePermissionsStore();
const maxUnitPrice = 9_999_999_999.99;
const costPriceLabelId = useId();
const draftAliases = ref<IMaterialAlias[]>([]);
const editorModalProps = computed(() =>
  props.embedded
    ? {
        open: true,
        width: 'min(1800px, 100vw)',
        position: 'right' as const,
        displayCloseBtn: !props.saving,
        noClose: props.saving,
        onUnmountClose: cancel
      }
    : {}
);
const {
  fetchActiveDeliveriesInfo,
  fetchMeasurementCoefficientRestrictionsInfo
} = useMaterials();

const createDefaultMaterialCharacteristics = () => ({
  density: {
    used: true,
    edizmId: 9,
    znach: 0,
    shortName: 'kg/m3'
  },
  length: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  width: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  height: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  wallThickness: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  outsideDiameter: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  thickness: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  areaCrossSectional: {
    used: false,
    edizmId: 8,
    znach: 0,
    shortName: 'm2'
  },
  acrossFlats: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  massPerMeter: {
    used: false,
    edizmId: 0,
    znach: 0,
    shortName: 'kg/m'
  }
});

const state = reactive({
  formData: null,
  entity: null,
  deletedDocumentIds: [] as number[],
  characteristics: createDefaultMaterialCharacteristics(),
  showCharacteristics: false,
  hashObjet: {},
  idWithThisName: -1,
  modals: {
    fileModal: false,
    showProvider: false,
    historyModal: false,
    accessoryModal: false,
    confirmChangeUnitModal: false
  },
  editedParent: false,
  materialAliases: computed<IMaterialAlias[]>({
    get: () =>
      props.embedded ? draftAliases.value : materialStore.getMaterialAliases,
    set: aliases => {
      if (props.embedded) draftAliases.value = aliases;
      else materialStore.setMaterialAliases(aliases);
    }
  }),
  getOneMaterial: computed(() => materialStore.getOneMaterial),
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Материал'
    }
  ]),
  typeMaterial: null,
  subtypeMaterial: null,
  selectedUnitName: $tt('unitDefignation.pcs'),
  selectedUnitId: 1,
  savedSelectedUnitId: 1,
  units: [] as IUnitParametr[],
  edizmUnits: [] as ModelEdizm[],
  changeEdizmFunction: null
});

const materialSavePermission = computed(() =>
  props.action === ActionsEnum.update
    ? CATALOG_MATERIALS_PERMISSIONS.update
    : CATALOG_MATERIALS_PERMISSIONS.create
);

const canEditPrices = computed(() =>
  permissionsStore.canRequirement(materialSavePermission.value)
);

const providers = computed<IMaterialEditorProvider[]>(
  () => state.entity?.providers ?? []
);

// Допустимое кол-во единиц измерений (максимум 3)
const edizmLength = computed<number>(() =>
  Math.min(state.edizmUnits.filter(edizm => edizm.id !== 1).length, 3)
);

// Список опций для выбора базовой единицы измерения
const edizmOptions = computed<IOption<number>[]>(() =>
  state.edizmUnits
    .filter(el => {
      if (
        state.savedSelectedUnitId === 1 ||
        props.action === ActionsEnum.create ||
        props.action === ActionsEnum.copy
      )
        return true;

      if (el.id === 1) return false;

      return true;
    })
    .map(el => ({
      key: el.id,
      value: $tt(`unitDefignation`, el.short_name)
    }))
);

// Список опций для выбора единиц измерения, исключая уже выбранные
const unitOptions = computed<IOption<number | null>[]>(() => {
  const options: IOption<number | null>[] = [...edizmOptions.value];

  return options
    .filter(option => !state.units.find(unit => unit.id === option.key))
    .filter(option => option.key !== 1);
});

// id единиц измерений, которые нельзя удалять.
// 3 - id кг
const disbledUnitIds = computed(() => [state.selectedUnitId, 3]);

watch(
  () => state.materialAliases,
  materialAliases => {
    if (!state.entity) return;

    const defaultMaterialAlias = materialAliases.find(
      materialAlias => materialAlias.default
    );

    if (!defaultMaterialAlias) return;

    state.entity.name = defaultMaterialAlias.alias;
  },
  {
    deep: true,
    immediate: true
  }
);

const emits = defineEmits<{
  cancel: [];
  save: [formData: FormData, confirmCompanyPrices: () => void];
}>();

const entity = defineModel<any>();

/** Закрывает вложенную карточку, если сохранение завершено. */
function cancel(): void {
  if (!props.saving) emits('cancel');
}

/**
 * Проверяет ограничения на изменение коэффициентов ЕИ
 */
const checkMeasurementCoefficientRestrictions = async (): Promise<boolean> => {
  if (props.action !== ActionsEnum.update || !state.entity?.id) {
    return true;
  }

  try {
    await fetchMeasurementCoefficientRestrictionsInfo(state.entity.id);

    return true;
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось проверить ограничения на изменение коэффициентов ЕИ',
      'e'
    );

    return false;
  }
};

/**
 * Возвращает нормализованный состав ЕИ для сравнения
 * @param units
 */
const getComparableUnitsMeasurement = (units: IUnitsMeasurement[]): string => {
  return JSON.stringify(
    units
      .map(unit => ({
        unitTypeId: Number(unit.unitTypeId),
        convertRate: Number(unit.convertRate),
        isBase: Boolean(unit.isBase)
      }))
      .sort(
        (firstUnit, secondUnit) => firstUnit.unitTypeId - secondUnit.unitTypeId
      )
  );
};

/**
 * Проверяет, менялись ли единицы измерения в форме
 * @param units
 */
const isUnitsMeasurementChanged = (units: IUnitsMeasurement[]): boolean => {
  return (
    getComparableUnitsMeasurement(state.entity.unitsMeasurement || []) !==
    getComparableUnitsMeasurement(units)
  );
};

const unmountCloseModal = (): void => {
  state.modals.confirmChangeUnitModal = false;
  state.modals.fileModal = false;
};

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: getFileReadUrl(file.path)
    }));

  unmountCloseModal();
};

/**
 * Обрабатывает изменения типа единицы измерения
 * @param unit
 * @param id
 */
const unmountChangeUnit = (unit: IUnitParametr, id: number): void => {
  // Ищем единицу измерения
  const edizm = state.edizmUnits.find(edizm => edizm.id === id);

  if (!edizm) return;
  // устанавливаем значения единицы измерения
  unit.id = edizm.id;
  unit.shortName = $tt('unitDefignation', edizm.short_name);
  unit.name = $tt('unitDefignation', edizm.name);
};

/**
 * Обрабатывает изменения базовой единицы измерения
 * @param id
 */
const unmountChangeBaseUnit = (id: number): void => {
  if (
    state.savedSelectedUnitId !== 1 &&
    id === 1 &&
    props.action === ActionsEnum.update
  ) {
    showMessage(
      '',
      `Нельзя выбрать 'шт' как базовую ЕИ после выбора другой ЕИ `,
      'w'
    );
    return;
  }
  const edizm = state.edizmUnits.find(edizm => edizm.id === id);

  if (!edizm) return;

  setBaseUnit(id);

  // Ищем единицу измерения в текущем массиве
  const findUnit = state.units.find(unit => unit.id === id);

  // Если нет, то добавляем новую единицу измерения
  if (!findUnit && id !== 1) {
    if (state.units.length < edizmLength.value) {
      addUnit({
        id: edizm.id,
        convertRate: 1,
        name: $tt('unitDefignation', edizm.name),
        shortName: $tt('unitDefignation', edizm.short_name)
      });
    } else {
      // если кол-во единиц измерений превышает допустимое, то выводим сообщение
      showMessage('', 'Укажите базовую единицу измерения', 'w');
    }
  }
};

/** Сохраняет введённые цены для поставщиков, оставшихся в списке. */
const unmountProviderModal = (selected: IMaterialEditorProvider[]): void => {
  const previous = new Map(
    providers.value.map(provider => [provider.id, provider])
  );

  // Справочник возвращает данные компании без цены конкретного материала.
  state.entity.providers = selected.map(
    provider => previous.get(provider.id) ?? { ...provider, unitPrice: null }
  );
};

/** Изменяет цену поставщика или возвращает её к текущей себестоимости. */
const updateCompanyPrice = (
  provider: IMaterialEditorProvider,
  value: number | string
): void => {
  const price = Number(value);
  const costPrice = state.entity.costPrice;

  // Числовое поле повторяет текущее значение при потере фокуса.
  if (price === (provider.unitPrice ?? costPrice)) return;

  provider.unitPrice = price === costPrice ? null : price;
};

/** Проверяет, что цену можно сохранить с точностью до двух знаков. */
const isValidUnitPrice = (price: number): boolean => {
  return (
    price >= 0 &&
    price <= maxUnitPrice &&
    Math.round(price * 100) / 100 === price
  );
};

/**
 * Обрабатывает отмену изменения базовой единицы измерения
 */
const unmountCloseConfirmChangeUnitModal = (): void => {
  // Закрываем модальное окно
  unmountCloseModal();
  // Меняем базовую единицу измерения, чтобы изменилось отображение в default-option в dropdown
  state.selectedUnitName = '.';

  // В следущем кадре вовзращаем старое значение отображения
  nextTick(() => {
    setBaseUnit(state.selectedUnitId);
  });
};

const handleChangeUnit = (id: number): void => {
  if (props.action === ActionsEnum.update) {
    state.changeEdizmFunction = async () => {
      try {
        if (state.entity?.id) {
          const result = await fetchActiveDeliveriesInfo(state.entity.id);

          if (result?.hasActiveDeliveries) {
            unmountCloseConfirmChangeUnitModal();
            return showMessage(
              '',
              'Нельзя удалять или менять базовую ЕИ материала и ее коэффициент, пока есть активные поставки',
              'e'
            );
          }
        }

        unmountChangeBaseUnit(id);
        unmountCloseModal();
      } catch (error) {
        unmountCloseConfirmChangeUnitModal();
        showMessage(
          '',
          error instanceof Error
            ? error.message
            : 'Не удалось проверить активные поставки материала',
          'e'
        );
      }
    };

    state.modals.confirmChangeUnitModal = true;
  } else {
    unmountChangeBaseUnit(id);
  }
};

/**
 * Обрабатывает клик по кнопке "Добваить" в таблице параметров
 *
 * Добавляет поле единицы измерения
 */
const handleAddUnit = async (): Promise<void> => {
  if (!(await checkMeasurementCoefficientRestrictions())) return;

  addUnit();
};

/**
 * Обрабатывает нажатие кнопки "Удалить" в таблице параметров у единиц измерений
 *
 * Удаляет единицу измерения из массива
 * @param id
 */
const handleDeleteUnit = (currentUnit: IUnitsMeasurement): void => {
  state.units = state.units.filter(unit => unit !== currentUnit);
};

/**
 * Устанавливает базовую единицу измерения
 * @param id
 */
const setBaseUnit = (id: number): void => {
  const edizm = state.edizmUnits.find(edizm => edizm.id === id);

  if (!edizm) return;

  state.selectedUnitName = $tt('unitDefignation', edizm.short_name);
  state.selectedUnitId = edizm.id;
};

const removeProvider = (providerId: number): void => {
  state.entity.providers = state.entity.providers.filter(
    provider => provider.id !== providerId
  );
};

const clickMaterialType = (type: ModelTypeMaterial): void => {
  if (!state.editedParent && props.action !== ActionsEnum.create) return;

  if (state.entity.rootParentId === type.id) {
    state.typeMaterial = null;
    state.subtypeMaterial = null;
  } else {
    state.typeMaterial = type;
  }
  if (!state.editedParent && props.action !== ActionsEnum.create) return;

  state.entity.rootParentId =
    state.entity.rootParentId === type.id ? 0 : type.id;
  state.entity.parentId = 0;

  syncMaterialCharacteristicsByType(type.characteristics);
};

/** Выбирает подтип и восстанавливает его родительский тип из ответа каталога. */
const clickMaterialSubtype = async (
  subtype: TMaterialSubtypeWithCounts
): Promise<void> => {
  if (!state.editedParent && props.action !== ActionsEnum.create) return;

  const typeId = subtype.typeMaterials?.[0]?.id;
  if (!typeId) {
    showMessage('', 'Для подтипа не указан тип материала', 'w');
    return;
  }

  state.showCharacteristics = subtype.instance_type === 1;
  state.subtypeMaterial = subtype;
  state.entity.parentId = subtype.id;
  state.entity.rootParentId = typeId;
  state.characteristics.density.znach = Number(subtype.density) || 0;

  if (state.typeMaterial?.id === typeId) return;

  // При выборе подтипа без типа загружаем его имя для таблицы.
  state.typeMaterial = null;
  const type = await materialStore.getOneTypeMaterial(typeId);
  if (
    state.entity.parentId === subtype.id &&
    state.entity.rootParentId === typeId
  )
    state.typeMaterial = type;
};

const handleChangeParent = () => {
  state.entity.parentId = !state.editedParent
    ? 0
    : state.getOneMaterial.subtypeMaterial.id;

  state.entity.rootParentId = !state.editedParent
    ? 0
    : state.getOneMaterial.typeMaterial.id;

  if (state.editedParent) {
    state.entity.name = state.getOneMaterial.name;
    setDefaultCharacteristics();
  }

  state.typeMaterial = null;
  state.subtypeMaterial = null;
  if (props.action === ActionsEnum.create) {
    state.editedParent = !state.editedParent;
  }

  state.editedParent = !state.editedParent;
  state.showCharacteristics = state.entity.typeMaterial?.instance_type === 1;
};

const syncMaterialCharacteristicsByType = (
  typeCharacteristics?: Record<string, { znach?: string | null }>
) => {
  Object.entries(state.characteristics).forEach(([key]) => {
    if (key === 'density') return;

    const isPermanent = typeCharacteristics?.[key]?.znach === 'permanent';

    state.characteristics[key].used = isPermanent;

    if (!isPermanent) {
      state.characteristics[key].znach = 0;
    }
  });
};

const checkNameUniq = async () => {
  const hash = sha256(state.entity.name);
  if (
    state.hashObjet[hash] &&
    Object.prototype.hasOwnProperty.call(state.hashObjet, hash)
  ) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await materialStore.checkNameUniq(state.entity.name);
    state.idWithThisName = Number(result);
    state.hashObjet[hash] = Number(result);
  }
};

const isCharactersticsFilled = (): boolean => {
  for (const characteristicKey of Object.keys(state.characteristics)) {
    if (
      state.showCharacteristics &&
      state.characteristics[characteristicKey].used &&
      state.characteristics[characteristicKey].znach <= 0
    ) {
      showMessage(
        '',
        'Перед сохранением материала необходимо заполнить значения характеристик.',
        'w'
      );
      return false;
    }
  }
  return true;
};

const isUnitCheck = (): boolean => {
  let isBaseExist = !state.units.length;
  // Проходимся по всем единицам измерения

  for (const unit of state.units) {
    // Если какая-либо единица измерения не выбрана, то возвращаем false
    if (unit.id === null) {
      showMessage('', 'Необходимо выбрать единицу измерения.', 'w');
      return false;
    }

    // Если в списке есть базовая единица измерения, то устанавливаем флаг на true
    if (unit.id === state.selectedUnitId || state.selectedUnitId === 1) {
      isBaseExist = true;
    }
  }

  // Если базовая единица измерения не выбрана, то возвращаем false
  if (!isBaseExist) {
    showMessage('', 'Необходимо указать базовую единицу измерения.', 'w');
    return false;
  }
  return true;
};

const isMaterialAliasesValid = (): boolean => {
  if (!state.materialAliases.length) {
    showMessage('', 'Необходимо добавить хотя бы одно наименование.', 'w');
    return false;
  }

  const defaultMaterialAlias = state.materialAliases.find(
    materialAlias => materialAlias.default
  );

  if (!defaultMaterialAlias) {
    showMessage('', 'Необходимо выбрать наименование по умолчанию.', 'w');
    return false;
  }

  const emptyMaterialAlias = state.materialAliases.find(
    materialAlias => !materialAlias.alias?.trim()
  );

  if (emptyMaterialAlias) {
    showMessage('', 'Наименование алиаса не может быть пустым.', 'w');
    return false;
  }

  return true;
};

/** Проверяет форму и отправляет материал вместе с ценами поставщиков. */
const save = async (): Promise<void> => {
  if (props.embedded && (props.saving || !canEditPrices.value)) return;
  if (!state.entity.parentId) return showMessage('', 'Выберите Подтип', 'w');

  if (state.entity.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  await checkNameUniq();
  if (
    state.idWithThisName &&
    (state.entity.id !== state.idWithThisName ||
      props.action !== ActionsEnum.update)
  )
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');

  if (!isCharactersticsFilled()) return;
  if (!isMaterialAliasesValid()) return;

  // Наследуемые цены проверяются вместе с себестоимостью.
  if (
    !isValidUnitPrice(state.entity.costPrice) ||
    providers.value.some(
      provider =>
        provider.unitPrice != null && !isValidUnitPrice(provider.unitPrice)
    )
  ) {
    return showMessage(
      '',
      'Укажите цены с точностью до двух знаков после запятой',
      'w'
    );
  }

  state.formData = new FormData();

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', state.entity.id);
  }

  state.formData.append('name', state.entity.name);
  state.formData.append('deliveryTime', state.entity.deliveryTime);
  state.formData.append('costPrice', String(state.entity.costPrice));
  state.formData.append('mountUsed', state.entity.mountUsed);
  state.formData.append('min_remaining', state.entity.min_remaining);
  state.formData.append('description', state.entity.description);
  state.formData.append('attention', state.entity.attention);
  state.formData.append('subtypeMaterialId', state.entity.parentId);
  state.formData.append('rootParentId', state.entity.rootParentId);
  const normalizedCharacteristics = {
    ...createDefaultMaterialCharacteristics(),
    ...state.characteristics
  };

  state.formData.append(
    'characteristics',
    JSON.stringify(normalizedCharacteristics)
  );

  const units = getUnitsForRequest();

  if (!isUnitCheck()) return;
  if (
    props.action === ActionsEnum.update &&
    isUnitsMeasurementChanged(units) &&
    !(await checkMeasurementCoefficientRestrictions())
  )
    return;

  state.formData.append('units_measurement', JSON.stringify(units));
  state.formData.append(
    'companyIds',
    JSON.stringify(providers.value.map(provider => provider.id))
  );
  // Отправляем изменённые цены, чтобы обновление себестоимости не затирало чужие правки.
  const companyPrices = providers.value
    .filter(provider =>
      props.action === ActionsEnum.update
        ? provider.unitPrice !== provider.savedUnitPrice
        : provider.unitPrice != null
    )
    .map(provider => ({
      provider,
      companyId: provider.id,
      unitPrice: provider.unitPrice ?? null
    }));

  state.formData.append(
    'companyPrices',
    JSON.stringify(
      companyPrices.map(({ companyId, unitPrice }) => ({
        companyId,
        unitPrice
      }))
    )
  );
  state.formData.append(
    'material_aliases',
    JSON.stringify(
      state.materialAliases.map(materialAlias => ({
        ...(materialAlias.id > 0 ? { id: materialAlias.id } : {}),
        alias: materialAlias.alias.trim(),
        default: materialAlias.default
      }))
    )
  );

  const files = state.entity.documents.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));
  const deletedDocumentIds = state.deletedDocumentIds.filter(
    id => !files.includes(id)
  );
  if (deletedDocumentIds.length)
    state.formData.append(
      'deletedDocumentIds',
      JSON.stringify(deletedDocumentIds)
    );

  emits('save', state.formData, () => {
    // Запоминаем только значения, подтверждённые сервером для этого запроса.
    for (const { provider, unitPrice } of companyPrices) {
      provider.savedUnitPrice = unitPrice;
    }
  });
  state.entity.unitsMeasurement = units;

  state.formData = null;
};

const deleteDocuments = (ids: number[]): void => {
  state.deletedDocumentIds = [
    ...new Set([...state.deletedDocumentIds, ...ids])
  ];
};

const addProvider = () => {
  state.modals.showProvider = true;
};

/**
 * Добавляет поле единицы измерения
 * @param unit
 */
const addUnit = (
  unit: IUnitParametr = {
    id: null,
    convertRate: 1,
    name: 'Используемая ЕИ',
    shortName: 'Не выбрано'
  }
): void => {
  // Если единица измерения уже есть, то обновляем
  const unitItem = state.units.find(unitItem => unitItem.id === unit.id);

  if (unitItem) {
    Object.assign(unitItem, unit);
  }

  // Если кол-во элементов в массиве меньше кол-ва единиц измерения, то добавляем новый элемент
  if (state.units.length < edizmLength.value) {
    state.units.push(unit);
    // Если кол-во элементов в массиве больше или равно кол-ву единиц измерений, то обновляем
    // первый попавшийся не определенный элемент
  } else {
    for (const unitItem of state.units) {
      if (unitItem.id === null) {
        Object.assign(unitItem, unit);
        break;
      }
    }
  }
};

/**
 * Форматирует единицы измерений для запроса на сервер
 */
const getUnitsForRequest = (): IUnitsMeasurement[] => {
  const requestUnits: IUnitsMeasurement[] = [];

  // Ищем "Шт", т.к. из ui он исключен
  const pscUnit = state.entity.unitsMeasurement.find(unit => unit.id === 1);

  // Добавляем его из тела ответа с сервера
  if (pscUnit) {
    requestUnits.push({
      unitTypeId: pscUnit.unitTypeId,
      convertRate: Number(pscUnit.convertRate),
      isBase: pscUnit.id === state.selectedUnitId
    });
    // если нет, то добавляем в ручную
  } else {
    requestUnits.push({
      convertRate: 1,
      unitTypeId: 1,
      isBase: state.selectedUnitId === 1
    });
  }

  // Добавляем остальные заполненые единицы измерения
  requestUnits.push(
    ...state.units.map(unit => {
      return {
        unitTypeId: unit.id,
        convertRate: Number(unit.convertRate),
        isBase: state.selectedUnitId === unit.id
      };
    })
  );

  return requestUnits;
};

const setDefaultCharacteristics = () => {
  if (entity.value['characteristics']) {
    state.characteristics = {
      ...createDefaultMaterialCharacteristics(),
      ...state.characteristics,
      ...entity.value['characteristics']
    };
  }
  if (state.entity.typeMaterial?.characteristics) {
    syncMaterialCharacteristicsByType(
      state.entity.typeMaterial.characteristics
    );

    if (state.entity.typeMaterial?.instance_type === 1) {
      state.showCharacteristics = true;
    }
  }
};

/**
 * Устанавливает базовую единицу измерения
 */
const setDefaultUnitsMeasurement = (): void => {
  // Если нет единиц измерения, то выходим
  if (!state.entity.unitsMeasurement.length) return;

  // Получаем базовую единицу измерения
  const baseUnit = state.entity.unitsMeasurement.find(unit => unit.isBase);

  // если нет базовой единицы измерения, то выходим
  if (!baseUnit) return;

  // Получаем полный объект единицы измерения для получения  short_name
  const baseEdizm = state.edizmUnits.find(
    edizm => edizm.id === baseUnit.unitTypeId
  );

  // устанавилваем базовую единицу
  state.selectedUnitName = $tt('unitDefignation', baseEdizm.short_name);
  state.selectedUnitId = baseEdizm.id;
  state.savedSelectedUnitId = baseEdizm.id;
};

/**
 * Устанавливает полученные единицы измерения в массив
 */
const setUnitsMeasurement = (): void => {
  // если нет единиц измерения, то выходим
  if (!state.entity.unitsMeasurement.length) return;

  const units: IUnitParametr[] = state.entity.unitsMeasurement
    // Фильтруем только те, которые указаны в бд
    .filter(unit =>
      state.edizmUnits.find(edizm => edizm.id === unit.unitTypeId)
    )
    // Убираем из выборки "Шт"
    .filter(unit => unit.unitTypeId !== 1)
    // получаем данные для таблицы
    .map(unit => {
      const edizm = state.edizmUnits.find(
        edizm => edizm.id === unit.unitTypeId
      );

      return {
        id: edizm.id,
        name: $tt('unitDefignation', edizm.name),
        shortName: $tt('unitDefignation', edizm.short_name),
        convertRate: Number(unit.convertRate),
        isBase: unit.isBase
      };
    });

  // Устанавливаем значение
  state.units = units;

  // Ищем "кг" в списке
  const kilogramUnit = state.units.find(unit => unit.id === 3);
  // если нет, то добавляем в список

  if (!kilogramUnit) {
    const kilogramEdizm = state.edizmUnits.find(edizm => edizm.id === 3);
    addUnit({
      id: 3,
      convertRate: 1,
      name: $tt('unitDefignation', kilogramEdizm.name),
      shortName: $tt('unitDefignation', kilogramEdizm.short_name)
    });
  }
};

const init = (): void => {
  // Устанавилваем базовую еденицу измерения
  setDefaultUnitsMeasurement();

  // Заполняем табличку полученными единицами измерения
  setUnitsMeasurement();

  // устанавливаем характеристики по умолчанию
  setDefaultCharacteristics();
};

const prepareMaterialAliasesForCopy = (
  materialAliases: IMaterialAlias[]
): IMaterialAlias[] => {
  const copyAliasId = Date.now();

  return materialAliases.map((materialAlias, index) => ({
    ...materialAlias,
    id: -(copyAliasId + index + 1),
    material_id: 0
  }));
};

onMounted(async () => {
  // Получаем все единицы измерения
  const allType = await edizmStore.getAllTypeEdizm();

  const quantitiesType = allType.find(
    type => type.name === 'Quantitative units'
  );

  state.edizmUnits = quantitiesType.edizm;
  state.entity = Object.assign(entity.value, {});

  if (state.entity?.id) {
    const materialAliases = await materialStore.fetchMaterialAliases(
      state.entity.id
    );

    if (props.action === ActionsEnum.copy) {
      materialStore.setMaterialAliases(
        prepareMaterialAliasesForCopy(materialAliases || [])
      );
    }
  } else if (props.embedded) {
    state.materialAliases = [
      { id: -1, material_id: 0, alias: state.entity.name, default: true }
    ];
  } else {
    materialStore.setMaterialAliases([]);
  }

  init();
});

defineExpose({
  setDefaultUnitsMeasurement,
  init
});
</script>

<style scoped>
:global(.container:has(.base-page[data-testid='CreatorMaterial'])) {
  margin-bottom: 0;
  padding-right: 0;
  margin-right: 24px;
}

.editor__modal-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.editor {
  display: grid;
  align-content: start;
  gap: 20px;
}

.editor__additional {
  background: var(--surface-overlay);
  padding: 15px;
  min-height: calc(100vh - 409px);

  @media (max-width: 1700px) {
    grid-column: 1 / span 2;
  }

  & h3 {
    margin: 0;
  }

  & .editor__parameters {
    display: grid;
    align-content: start;
    gap: 15px;

    & .editor__parameters__input {
      width: 100%;
    }

    & label span {
      font-size: 16px;
      font-weight: 400;
      line-height: 19.36px;
    }
  }

  & .editor__characteristic {
    display: grid;
    gap: 15px;
    margin-bottom: 20px;
  }

  & .editor__providers {
    display: grid;
    gap: 10px;
    padding-top: 20px;

    & > div {
      display: flex;
    }
  }
}

.editor__cost-price {
  width: min(100%, 210px);
}

.editor__cost-price-row {
  flex-wrap: wrap;
}

.editor__provider-price {
  display: grid;
  grid-template-columns: minmax(88px, 1fr) 20px;
  gap: 4px;
  align-items: center;

  & fieldset {
    min-width: 0;
    width: 100%;
  }

  & .icon-button {
    color: var(--color-text-secondary, currentColor);
  }
}

.justify-end {
  justify-content: end;
}

.editor__table-document {
  margin-block: 5px;
}

:deep(.editor__parameters .checkbox-yui-kit) {
  margin: 0;
}

.editor__specification {
  @media (max-width: 1700px) {
    grid-column: 1 / span 2;
  }
  & .editor__specification__header {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }

  h3 {
    margin: 0;
  }

  background: var(--surface-overlay);
  padding: 15px;
  min-height: calc(100vh - 460px);

  & > div {
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
}

:deep(.editor__specification__header button.button-yui-kit) {
  min-height: 30px;
  padding: 6.5px 13px;
  line-height: 16.94px;
}

.editor__description-headings {
  margin: 0;
  font-size: 18px;
}

.editor__media__btn {
  justify-self: end;
}

.editor__media__dnd {
  height: 64px;
  border-radius: 5px;
}

.editor__layout {
  display: grid;
  align-items: start;
  grid-template-columns: 2fr 0.9fr;
  gap: 20px;
  margin-bottom: 100px;

  & .editor__left {
    display: grid;
    gap: 20px;
    grid-template-columns: 1fr 1fr;

    & .editor__information-inputs {
      display: grid;
      gap: 15px;
      margin-right: 5px;

      & span {
        height: 18px;
      }
    }
  }

  & .editor__right {
    gap: 20px;
    display: grid;

    .editor__description {
      .editor__description-textarea {
        margin-top: 10px;
        & :deep(.input-yui-kit__input) {
          border: inherit;
          border-radius: 0;
        }
      }
    }

    .editor__media {
      display: grid;
      align-content: start;
      padding: 15px;
      gap: 10px;
      background: var(--surface-overlay);
    }
  }
}

.editor__information {
  grid-column: 1 / span 2;
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--surface-overlay);
}

.editor__information-top {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 15px;

  & button {
    min-height: 40px;
  }
}

.editor__information-attention {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  align-self: center;
  gap: 10px;
  height: 40px;
  margin: auto 5px 2px;
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-primary);
  margin: 0;
  font-weight: normal;
}

:deep(.specification-dialog__card) {
  width: 220px;
  margin-right: 0;
}

.editor__information-input {
  margin: 0;
  width: 520px;
}

.editor__headings {
  margin: 10px 0 0 0;
  font-size: 18px;
}

.editor__information-accessory {
  --background: var(--surface-overlay);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}

.editor__label-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.editor__label {
  font-size: 16px;
  font-weight: 700;
  line-height: 19.36px;
  color: var(--text-brand);
}

.editor__edizm-dropdown {
  --width: 100px;
  width: var(--width);
}

.editor__units-dropdown {
  --width: 126px;
  width: var(--width);
}
button.editor__button_delete {
  padding: 0;
  min-height: auto;
  color: var(--status-errorDark);
}

button.editor__button_delete:disabled {
  background: transparent;
  --color: var(--text-light-color);
}

button.editor__button_add {
  padding: 0 75px;
  --color: var(--tooltip-background-color);
}

.editor .editor__tooltip {
  width: 100%;
}
.table-yui-kit__td,
.table-yui-kit__th {
  height: 40px;
}

:deep(.editor__units-dropdown .dropdown-yui-kit__text) {
  padding: 9px 0;
}

:deep(.editor__information-top button.button-yui-kit) {
  height: 40px;
  padding: 11.5px 13px;
  text-align: center;
  justify-content: center;
  letter-spacing: 0.08px;
  margin-bottom: 2px;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:deep(.modal-yui-kit.editor__information-accessory) {
  margin-right: auto;
  min-height: auto;
  border-radius: 10px;
}

@media (width <= 1898px) {
  .editor__information-attention {
    padding-top: 0;
  }
}

.creator-material__wrapper {
  display: flex;
  justify-content: center;
}

.creator-material__material-table :deep(.table-yui-kit) {
  height: calc(100vh - 466px);
}

.editor_embedded {
  --modal-right-horizontal-padding: clamp(12px, 2.5vw, 30px);

  min-width: 0;
  max-width: 100%;

  & :deep(.modal-yui-kit__modal-content) {
    max-width: 100%;
  }

  & .editor__layout {
    width: 100%;
    min-width: 0;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    margin-bottom: 0;

    @media (max-width: 1000px) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  & .editor__left {
    min-width: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  & .editor__right {
    min-width: 0;
  }

  & .editor__information-inputs {
    flex: 0 1 520px;
    min-width: 0;
  }

  & .editor__information-input {
    width: 100%;
  }

  & .editor__units-dropdown {
    --width: 100%;

    width: min(100%, 126px);
    min-width: 0;
  }

  & .editor__parameters__input {
    min-width: 0;
  }

  @media (max-width: 480px) {
    & .editor__parameters-table .table-yui-kit__th,
    & .editor__parameters-table .table-yui-kit__td {
      overflow-wrap: anywhere;
      white-space: normal;
    }

    & .editor__parameters-table .editor__button_add {
      padding-inline: 13px;
    }
  }
}
</style>
