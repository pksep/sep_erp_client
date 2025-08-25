<template>
  <BasePage class="instr-osnast-page">
    <template #title>База инструмента и оснастки</template>

    <template #default>
      <div class="instr-osnast-page__content">
        <div class="instr-osnast-page__row">
          <div class="instr-osnast-page__column">
            <PaginationTableNew
              ref="typeInstrumentRef"
              title="Тип (Инструмента или оснастки)"
              is-type-table
              :items="state.allTypeInstrument"
              :count="state.allTypeInstrumentCount"
              :sub-type-id="state.subTypeId"
              :type-id="state.typeId"
              :type="PaginationTableTypes.type"
              class="instr-osnast-page__table"
              @pagination-function="
                instrumentStore.fetchAllTypeInstrumentPagination
              "
              @unmount-clear-items="unmountsClearTypeInstrument"
              @change="clickItem"
            />
          </div>

          <div class="instr-osnast-page__column">
            <PaginationTableNew
              ref="subtypeInstrumentRef"
              :items="state.allSubtypeInstrument"
              :count="state.allSubtypeInstrumentCount"
              :sub-type-id="state.subTypeId"
              :type-id="state.typeId"
              title="Подтип"
              :type="PaginationTableTypes.subtype"
              class="instr-osnast-page__table"
              @pagination-function="unmountsDebounceSubtypeFetch"
              @unmount-clear-items="unmountsClearSubtypeInstrument"
              @change="clickItem"
            />
          </div>
        </div>

        <div
          class="instr-osnast-page__buttons"
          data-testid="InstOsnastPage-Content-Buttons"
          v-if="state.hasAcess"
        >
          <YButton
            class="instr-osnast-page__button"
            size="small"
            data-testid="InstOsnastPage-Content-Buttons-Button-1"
            @click="create(TypeSubTypeEntities.type)"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="plus16"
                data-testid="InstOsnastPage-Content-Buttons-Button-1-Icon"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            :is-can-show="!state.typeId"
            position="top-center"
            data-testid="InstOsnastPage-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
          >
            <YButton
              class="instr-osnast-page__button"
              size="small"
              :disabled="!state.typeId"
              @click="create(TypeSubTypeEntities.subtype)"
              data-testid="InstOsnastPage-Content-Buttons-Button-2"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="plus16"
                  data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="instr-osnast-page__button"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            data-testid="InstOsnastPage-Content-Buttons-Button-3"
            @click="edit()"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="editing"
                data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="instr-osnast-page__button"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            data-testid="InstOsnastPage-Content-Buttons-Button-4"
            @click="unmountsShowConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="archive"
                data-testid="InstOsnastPage-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalAddEditInstrument
        :parametrs="state.parametrs"
        :open="state.showIs"
        @unmount-close="unmountsModal"
        @unmount-action="unmount"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-confirm="remove"
        @unmount-close="unmountsModal"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.choosenItemLabel
          }}”?
        </template>
      </ModalConfirm>

      <Loader v-if="state.loader" data-testid="InstrOsnastPage-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { debounce, random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useInstrumentStore } from '@/stores/instrument';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IModalInstrumentActionDto } from '@/components/Instrument/interfaces/interfaces';
import ModalAddEditInstrument from '@/components/Instrument/ModalAddEditInstrument.vue';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  instrumentType: null,
  instrumentSubtype: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  isShowConfirm: false,
  choosenItemLabel: computed(
    () => state.instrumentSubtype?.name || state.instrumentType?.name || ''
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'toolsAndAccessories',
      true
    )
  )
});

const subtypeInstrumentRef = ref(null);
const typeInstrumentRef = ref(null);

//Нужна задержка из-за дублирования запроса при обновление typeId
// дублирование происходит при срабатывание watch внутри PaginationTableNew
const unmountsDebounceSubtypeFetch = debounce(
  instrumentStore.fetchAllSubtypeInstrumentPagination,
  200
);

const unmount = async (res: IModalInstrumentActionDto): Promise<void> => {
  if (res.type === TypeSubTypeEntities.type) {
    if (res.action == ActionsEnum.update) {
      await instrumentStore.updateTInstrument({
        id: state.typeId,
        name: res.name,
        instance_type: res.instance_type
      });

      state.instrumentType = await instrumentStore.getOneInstrumentType(
        state.typeId
      );
    }

    if (res.action == ActionsEnum.create)
      await instrumentStore.addNewTInstrument({
        name: res.name,
        instanceType: res.instance_type
      });
  }

  if (res.type === TypeSubTypeEntities.subtype) {
    if (res.action == ActionsEnum.create)
      await instrumentStore.addNewPTInstrument({
        name: res.name,
        parentId: state.typeId
      });

    if (res.action == ActionsEnum.update) {
      await instrumentStore.updatePTInstryment({
        id: state.subTypeId,
        name: res.name
      });

      state.instrumentSubtype = await instrumentStore.getOneInstrumentSubType(
        state.subTypeId
      );
    }
  }
};

const unmountsModal = (): void => {
  state.showIs = false;
  state.isShowConfirm = false;
};

const unmountsShowConfirmRemove = (): void => {
  state.isShowConfirm = true;
};
const unmountsClearSubtypeInstrument = (): void => {
  instrumentStore.clearSubtypeInstrument();
};
const unmountsClearTypeInstrument = (): void => {
  instrumentStore.clearTypeInstrument();
};

const clickItem = async (parametrs: {
  id: number;
  type: string;
}): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.instrumentType = null;
    } else {
      state.typeId = parametrs.id;
      state.instrumentType = await instrumentStore.getOneInstrumentType(
        parametrs.id
      );
    }
    subtypeInstrumentRef.value.clearFilters();
    state.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.instrumentSubtype = null;
    } else {
      state.subTypeId = parametrs.id;
      state.instrumentSubtype = await instrumentStore.getOneInstrumentSubType(
        state.subTypeId
      );
    }
  }
};

const create = (instrument): void => {
  const type = ActionsEnum.create;
  if (instrument === TypeSubTypeEntities.subtype) {
    if (!state.instrumentType) return;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType
    };
  }
  if (instrument === TypeSubTypeEntities.type)
    state.parametrs = { instrument, type };

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const edit = (): void => {
  let instrument: TypeSubTypeEntities = TypeSubTypeEntities.type;
  if (state.subTypeId) instrument = TypeSubTypeEntities.subtype;

  const type = ActionsEnum.update;
  if (instrument === TypeSubTypeEntities.type) {
    if (!state.instrumentType) return;
    state.parametrs = {
      instrument,
      type,
      data: {
        name: state.instrumentType.name,
        id: state.typeId,
        instance_type: state.instrumentType.instance_type
      }
    };
  }

  if (instrument === TypeSubTypeEntities.subtype) {
    if (!state.instrumentSubtype) return;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType || state.instrumentSubtype.instruments[0],
      data: { name: state.instrumentSubtype.name, id: state.subTypeId }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async (): Promise<void> => {
  const type = state.subTypeId
    ? TypeSubTypeEntities.subtype
    : TypeSubTypeEntities.type;

  if (type === TypeSubTypeEntities.type && state.typeId) {
    const res = await instrumentStore.banTInstrumen(state.typeId);

    if (res) {
      state.typeId = null;
      state.instrumentType = null;
    }
  }
  if (type === TypeSubTypeEntities.subtype && state.subTypeId) {
    const res = await instrumentStore.banPTInstrumen(state.subTypeId);

    if (res) {
      state.subTypeId = null;
      state.instrumentSubtype = null;
    }
  }
};

onMounted(async () => {
  state.loader = true;
  await instrumentStore.fetchAllTypeInstrumentPagination({});
  await instrumentStore.fetchAllSubtypeInstrumentPagination({});
  state.loader = false;
});
</script>

<style scoped>
.instr-osnast-page__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.instr-osnast-page__row {
  display: flex;
  gap: 10px;
}

.instr-osnast-page__column {
  flex: 1 1 0;
  width: 28.385416667vw;

  display: flex;
  flex-direction: column;
  gap: 10px;
}

.instr-osnast-page__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 15px 5px 15px 15px;
}

:deep(.instr-osnast-page__table .table__body) {
  min-height: 300px;
}

.instr-osnast-page__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  height: 40px;
}

.instr-osnast-page .instr-osnast-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.instr-osnast-page .instr-osnast-page__button:first-child .icon-yui-kit {
  display: flex;
}
</style>
