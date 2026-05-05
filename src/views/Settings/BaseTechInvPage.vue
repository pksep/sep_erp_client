<template>
  <BasePage class="base-tech-inv-page" data-testid="BaseTechInvPage">
    <template #title>База непроизводственной техники и инвентаря</template>
    <template #default>
      <div
        class="base-tech-inv-page__content"
        data-testid="BaseTechInvPage-Content"
      >
        <div
          class="base-tech-inv-page__row"
          data-testid="BaseTechInvPage-Content-Row"
        >
          <div
            class="base-tech-inv-page__column"
            data-testid="BaseTechInvPage-Content-Row-Column-1"
          >
            <PaginationTableNew
              ref="typeInventarRef"
              class="base-tech-inv-page__table"
              data-testid="BaseTechInvPage-Content-Row-Column-1-Table"
              title="Тип"
              isTypeTable
              :count="state.getTypeInventaryCount"
              :items="state.getTypeInventary"
              :search-string="state.typeSearchString"
              :subTypeId="state.subTypeId"
              :type="PaginationTableTypes.type"
              :typeId="state.typeId"
              @change="clickItem"
              @pagination-function="fetchInventaryTypePagination"
              @unmount-clear-items="clearInventaryType"
            />
          </div>

          <div
            class="base-tech-inv-page__column"
            data-testid="BaseTechInvPage-Content-Row-Column-2"
          >
            <PaginationTableNew
              ref="subtypeInventaryRef"
              class="base-tech-inv-page__table"
              data-testid="BaseTechInvPage-Content-Row-Column-2-Table"
              title="Подтип"
              :count="state.getSubtypeInventaryCount"
              :items="state.getSubtypeInventary"
              :search-string="state.subtypeSearchString"
              :subTypeId="state.subTypeId"
              :type="PaginationTableTypes.subtype"
              :typeId="state.typeId"
              @change="clickItem"
              @pagination-function="debounceSubtypeFetch"
              @unmount-clear-items="clearInventarySubtype"
            />
          </div>
        </div>

        <div
          v-if="state.hasAcess"
          class="base-tech-inv-page__buttons"
          data-testid="BaseTechInvPage-Content-Buttons"
        >
          <YButton
            class="base-tech-inv-page__button"
            data-testid="BaseTechInvPage-Content-Buttons-Button-1"
            size="small"
            @click="create(TypeSubTypeEntities.type)"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseTechInvPage-Content-Buttons-Button-1-Icon"
                name="plus16"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            data-testid="BaseTechInvPage-Content-Buttons-Tooltip"
            hint="Сначала выберите Тип"
            position="top-center"
            :is-can-show="!state.typeId"
          >
            <YButton
              class="base-tech-inv-page__button"
              data-testid="BaseTechInvPage-Content-Buttons-Button-2"
              size="small"
              :disabled="!state.typeId"
              @click="create(TypeSubTypeEntities.subtype)"
            >
              <template #left-icon>
                <YIcon
                  data-testid="BaseTechInvPage-Content-Buttons-Button-2-Icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="base-tech-inv-page__button"
            data-testid="BaseTechInvPage-Content-Buttons-Button-3"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="edit()"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseTechInvPage-Content-Buttons-Button-3-Icon"
                name="editing"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="base-tech-inv-page__button"
            data-testid="BaseTechInvPage-Content-Buttons-Button-4"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="showConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseTechInvPage-Content-Buttons-Button-4-Icon"
                name="archive"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalAddEdit
        :data-testid="`BaseTechInvPage-ModalAddEdit${state.keyModalInventary}`"
        :open="state.showModalInventary"
        :parametrs="state.parametrs"
        @unmount-action="unmount"
        @unmount-close="unmountsModal"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountsModal"
        @unmount-confirm="remove"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.choosenItemLabel
          }}”?
        </template>
      </ModalConfirm>

      <Loader v-if="state.loader" data-testid="BaseTechInvPage-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { debounce, random } from 'lodash';
import ModalAddEdit from '@/components/Inventary/ModalAddEdit.vue';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useInventaryStore } from '@/stores/inventary';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import { IModalInventoryActionDto } from '@/components/Inventary/interfaces/interfaces';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryNumber,
  getQueryString,
  setQueryNumber,
  setQueryString
} from '@/extensions/filters/query-filter-utils';

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  settingsInventaryTypeId?: QueryProp;
  settingsInventarySubtypeId?: QueryProp;
  settingsInventaryTypeQ?: QueryProp;
  settingsInventarySubtypeQ?: QueryProp;
}>();

const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const route = useRoute();
const { setQueries } = useFilters();
const state = reactive({
  keyModalInventary: null,
  showModalInventary: false,
  inventaryType: null,
  inventarySubtype: null,
  parametrs: null,
  loader: false,
  typeId: getQueryNumber(route.query.settingsInventaryTypeId, null),
  subTypeId: getQueryNumber(route.query.settingsInventarySubtypeId, null),
  typeSearchString: getQueryString(route.query.settingsInventaryTypeQ),
  subtypeSearchString: getQueryString(route.query.settingsInventarySubtypeQ),
  isShowConfirm: false,
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  ),
  choosenItemLabel: computed(
    () => state.inventarySubtype?.name || state.inventaryType?.name || ''
  )
});
const subtypeInventaryRef = ref(null);
const typeInventarRef = ref(null);

/**
 * Загружает типы инвентаря и сохраняет строку поиска в query.
 * @param data Параметры пагинации таблицы типов.
 */
const fetchInventaryTypePagination = async (data: any): Promise<void> => {
  // Поиск живет внутри таблицы, поэтому забираем его из параметров загрузки.
  state.typeSearchString = data.searchString || '';

  // Пустая строка очищает query.
  setQueries({
    settingsInventaryTypeQ: setQueryString(state.typeSearchString)
  });

  await inventaryStore.fetchInventaryTypePagination(data);
};

/**
 * Загружает подтипы инвентаря и сохраняет строку поиска в query.
 * @param data Параметры пагинации таблицы подтипов.
 */
const fetchInventarySubtypePagination = async (data: any): Promise<void> => {
  // Поиск живет внутри таблицы, поэтому забираем его из параметров загрузки.
  state.subtypeSearchString = data.searchString || '';

  // Пустая строка очищает query.
  setQueries({
    settingsInventarySubtypeQ: setQueryString(state.subtypeSearchString)
  });

  await inventaryStore.fetchInventarySubypePagination(data);
};

// Нужна задержка из-за дублирования запроса при обновлении typeId.
// Дублирование происходит при срабатывании watch внутри PaginationTableNew.
const debounceSubtypeFetch = debounce(fetchInventarySubtypePagination, 200);

const unmount = async (res: IModalInventoryActionDto): Promise<void> => {
  if (res.type === TypeSubTypeEntities.type) {
    if (res.action === ActionsEnum.update)
      await inventaryStore.updateNewTInventary({
        id: state.typeId,
        name: res.name
      });
    if (res.action === ActionsEnum.create)
      await inventaryStore.addNewTInventary({
        name: res.name
      });
  }
  if (res.type === TypeSubTypeEntities.subtype) {
    if (res.action === ActionsEnum.create) {
      await inventaryStore.addNewPTInventary({
        name: res.name,
        inventary_type_id: state.typeId
      });
    }
    if (res.action === ActionsEnum.update) {
      await inventaryStore.fetchUpdatePTInventary({
        id: state.subTypeId,
        name: res.name
      });

      state.inventarySubtype = await inventaryStore.getOneInventarySubType(
        state.subTypeId
      );
    }
  }
};

const unmountsModal = (): void => {
  state.showModalInventary = null;
  state.showModalInventary = false;
  state.isShowConfirm = false;
};

const showConfirmRemove = (): void => {
  state.isShowConfirm = true;
};

const clickItem = async (parametrs: { id: number; type: string }) => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.inventaryType = null;
    } else {
      state.typeId = parametrs.id;
      state.inventaryType = await inventaryStore.getOneInventaryType(
        state.typeId
      );
    }
    subtypeInventaryRef.value.clearFilters();
    state.subTypeId = null;
    state.inventarySubtype = null;

    // Выбор типа влияет на список подтипов, поэтому сохраненный подтип очищается.
    setQueries({
      settingsInventaryTypeId: setQueryNumber(state.typeId),
      settingsInventarySubtypeId: undefined
    });
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.inventarySubtype = null;
    } else {
      state.subTypeId = parametrs.id;
      state.inventarySubtype = await inventaryStore.getOneInventarySubType(
        state.subTypeId
      );
    }

    // Сохраняем выбранный подтип отдельно от выбранного типа.
    setQueries({
      settingsInventarySubtypeId: setQueryNumber(state.subTypeId)
    });
  }
};

const create = (inventary: TypeSubTypeEntities): void => {
  const type = ActionsEnum.create;
  if (inventary === TypeSubTypeEntities.subtype) {
    if (!state.inventaryType) return;
    state.parametrs = { inventary, type, parent: state.inventaryType };
  }
  if (inventary === TypeSubTypeEntities.type)
    state.parametrs = { inventary, type };

  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};

const edit = (): void => {
  let inventary: TypeSubTypeEntities = TypeSubTypeEntities.type;
  if (state.subTypeId) inventary = TypeSubTypeEntities.subtype;
  const type = ActionsEnum.update;

  if (inventary === TypeSubTypeEntities.type) {
    if (!state.inventaryType) return;
    state.parametrs = {
      inventary,
      type,
      data: { name: state.inventaryType.name, id: state.inventaryType.id }
    };
  }

  if (inventary === TypeSubTypeEntities.subtype) {
    if (!state.inventarySubtype) return;
    state.parametrs = {
      inventary,
      type,
      parent: state.inventaryType || state.inventarySubtype.parent,
      data: { name: state.inventarySubtype.name, id: state.inventarySubtype.id }
    };
  }
  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};
const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};

/**
 * Восстанавливает выбранные тип и подтип из query.
 */
const initSelectedFilters = async (): Promise<void> => {
  // В query хранится только id, поэтому для действий страницы нужен объект типа.
  if (state.typeId) {
    state.inventaryType = await inventaryStore.getOneInventaryType(
      state.typeId
    );
  }

  // Подтип восстанавливается отдельно от типа.
  if (state.subTypeId) {
    state.inventarySubtype = await inventaryStore.getOneInventarySubType(
      state.subTypeId
    );
  }
};

const remove = async (): Promise<void> => {
  state.loader = true;

  const type = state.subTypeId
    ? TypeSubTypeEntities.subtype
    : TypeSubTypeEntities.type;

  if (type === TypeSubTypeEntities.type && state.typeId) {
    const res = await inventaryStore.removeTInventary(state.typeId);
    if (res) {
      state.typeId = null;
      state.inventaryType = null;

      // После архивации выбранный тип и зависящий от него подтип очищаются из URL.
      setQueries({
        settingsInventaryTypeId: undefined,
        settingsInventarySubtypeId: undefined
      });
    }
  }
  if (type === TypeSubTypeEntities.subtype && state.subTypeId) {
    const res = await inventaryStore.removePTInventary(state.subTypeId);
    if (res) {
      state.subTypeId = null;
      state.inventarySubtype = null;

      // После архивации выбранный подтип очищается из URL.
      setQueries({
        settingsInventarySubtypeId: undefined
      });
    }
  }
  state.loader = false;
};

onMounted(async () => {
  // После монтирования восстанавливаем объекты выбранных строк из сохраненных ids.
  await initSelectedFilters();
});
</script>

<style scoped>
.base-tech-inv-page__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-tech-inv-page__row {
  display: flex;
  gap: 10px;
}

.base-tech-inv-page__column {
  flex: 1 1 0;
  width: 28.385416667vw;

  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-tech-inv-page__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 15px 5px 15px 15px;
}

:deep(.base-tech-inv-page__table .table__body) {
  min-height: 300px;
}

.base-tech-inv-page__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  height: 40px;
}

.base-tech-inv-page .base-tech-inv-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.base-tech-inv-page .base-tech-inv-page__button:first-child .icon-yui-kit {
  display: flex;
}
</style>
